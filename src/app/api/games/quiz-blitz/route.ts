import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth/session';
import { connectToDatabase } from '@/lib/mongodb';
import { generateQuizQuestions, quizDifficultySchema } from '@/lib/quiz-blitz';
import type { QuizQuestionData } from '@/lib/quiz-blitz';
import GameXpAward from '@/models/GameXpAward';
import QuizBlitzSession from '@/models/QuizBlitzSession';
import TeacherAssignment from '@/models/TeacherAssignment';
import TeacherClass from '@/models/TeacherClass';
import User from '@/models/User';

export const runtime = 'nodejs';

const soloStartSchema = z
  .object({
    action: z.literal('start'),
    class: z.number().int().min(6).max(12),
    subject: z.string().trim().min(2).max(80),
    topic: z.string().trim().min(2).max(120),
    difficulty: quizDifficultySchema,
  })
  .strict();

const assignmentStartSchema = z
  .object({
    action: z.literal('start'),
    assignmentId: z.string().regex(/^[a-f\d]{24}$/i),
  })
  .strict();

const answerSchema = z
  .object({
    action: z.literal('answer'),
    sessionId: z.string().regex(/^[a-f\d]{24}$/i),
    questionIndex: z.number().int().min(0).max(7),
    answerIndex: z.number().int().min(0).max(3).nullable(),
  })
  .strict();

const requestSchema = z.union([assignmentStartSchema, soloStartSchema, answerSchema]);

function getPublicQuestion(question: { text: string; options: string[] }, number: number) {
  return { number, text: question.text, options: question.options };
}

function isDuplicateKeyError(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Please sign in to play.' }, { status: 401 });

  let userId: string | null;
  try {
    userId = verifySessionToken(token);
  } catch (error: unknown) {
    console.error('Failed to verify game session:', error);
    return NextResponse.json({ error: 'Unable to verify your session.' }, { status: 500 });
  }
  if (!userId) return NextResponse.json({ error: 'Your session is invalid or expired.' }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Please provide valid game settings.' }, { status: 400 });
  }
  const parsedRequest = requestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return NextResponse.json({ error: 'Please provide valid game settings or answer.' }, { status: 400 });
  }

  if (parsedRequest.data.action === 'start') {
    if ('assignmentId' in parsedRequest.data) {
      try {
        await connectToDatabase();
        const student = await User.findById(userId).select('role').lean();
        if (!student || student.role !== 'student') {
          return NextResponse.json({ error: 'Only students can take class assignments.' }, { status: 403 });
        }

        const assignment = await TeacherAssignment.findOne({
          _id: parsedRequest.data.assignmentId,
          status: 'published',
        }).lean();
        if (!assignment) return NextResponse.json({ error: 'Assignment not found.' }, { status: 404 });

        const classroom = await TeacherClass.findOne({
          _id: assignment.classId,
          studentIds: userId,
        }).lean();
        if (!classroom) {
          return NextResponse.json({ error: 'You are not enrolled in this assignment’s class.' }, { status: 403 });
        }
        if (await GameXpAward.exists({ userId, assignmentId: assignment._id })) {
          return NextResponse.json({ error: 'You have already completed this assignment.' }, { status: 409 });
        }

        const questions: QuizQuestionData[] = assignment.questions.map((question: QuizQuestionData) => ({
          text: question.text,
          options: question.options,
          answerIndex: question.answerIndex,
          explanation: question.explanation,
        }));
        const session = await QuizBlitzSession.create({
          userId,
          assignmentId: assignment._id,
          classId: classroom._id,
          class: classroom.grade,
          subject: assignment.subject,
          topic: assignment.topic,
          difficulty: assignment.difficulty,
          questions,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });

        return NextResponse.json({
          sessionId: session._id.toString(),
          question: getPublicQuestion(questions[0], 1),
          questionNumber: 1,
          totalQuestions: questions.length,
        });
      } catch (error: unknown) {
        console.error('Failed to start assigned Quiz Blitz:', error);
        return NextResponse.json({ error: 'Could not start the assignment. Please try again.' }, { status: 500 });
      }
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return NextResponse.json({ error: 'AI games are not configured. Set OPENROUTER_API_KEY.' }, { status: 503 });
    }

    const { class: studentClass, subject, topic, difficulty } = parsedRequest.data;
    let questions: QuizQuestionData[];
    try {
      questions = await generateQuizQuestions({
        studentClass,
        subject,
        topic,
        difficulty,
      });
    } catch (error: unknown) {
      console.error('Quiz Blitz question generation failed:', error);
      return NextResponse.json(
        { error: 'Could not create a reliable quiz right now. Please try again.' },
        { status: 502 },
      );
    }

    try {
      await connectToDatabase();
      const session = await QuizBlitzSession.create({
        userId,
        class: studentClass,
        subject,
        topic,
        difficulty,
        questions,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      });

      return NextResponse.json({
        sessionId: session._id.toString(),
        question: getPublicQuestion(questions[0], 1),
        questionNumber: 1,
        totalQuestions: questions.length,
      });
    } catch (error: unknown) {
      console.error('Failed to save Quiz Blitz session:', error);
      return NextResponse.json({ error: 'Could not start the game. Please try again.' }, { status: 500 });
    }
  }

  const { sessionId, questionIndex, answerIndex } = parsedRequest.data;
  try {
    await connectToDatabase();
    const session = await QuizBlitzSession.findOne({ _id: sessionId, userId, status: 'active' });
    if (!session) {
      return NextResponse.json({ error: 'This game session is no longer active.' }, { status: 404 });
    }
    if (session.currentQuestionIndex !== questionIndex) {
      return NextResponse.json({ error: 'This question has already been answered.' }, { status: 409 });
    }

    const question = session.questions[questionIndex];
    const correct = answerIndex === question.answerIndex;
    const previousStreak = session.streak;
    session.streak = correct ? session.streak + 1 : 0;
    if (correct) session.correctAnswers += 1;
    session.bestStreak = Math.max(session.bestStreak, session.streak);
    if (correct) session.score += 100 * (previousStreak >= 3 ? 2 : 1);
    session.currentQuestionIndex += 1;
    const completed = session.currentQuestionIndex === session.questions.length;
    if (completed) session.status = 'completed';
    await session.save();

    const xpEarned = completed ? Math.floor(session.score / 20) : 0;
    if (completed) {
      try {
        await GameXpAward.findOneAndUpdate(
          { sessionId: session._id },
          {
            $setOnInsert: {
              userId,
              sessionId: session._id,
              ...(session.assignmentId && session.classId
                ? { assignmentId: session.assignmentId, classId: session.classId }
                : {}),
              xp: xpEarned,
              score: session.score,
              correctAnswers: session.correctAnswers,
              totalQuestions: session.questions.length,
              bestStreak: session.bestStreak,
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        );
      } catch (error: unknown) {
        if (!isDuplicateKeyError(error)) throw error;
        const existingAward = await GameXpAward.exists({ sessionId: session._id });
        if (!existingAward) throw error;
      }
    }

    return NextResponse.json({
      correct,
      correctAnswerIndex: question.answerIndex,
      explanation: question.explanation,
      score: session.score,
      streak: session.streak,
      answeredCount: session.currentQuestionIndex,
      completed,
      xpEarned,
      nextQuestion: completed
        ? null
        : getPublicQuestion(
            session.questions[session.currentQuestionIndex],
            session.currentQuestionIndex + 1,
          ),
    });
  } catch (error: unknown) {
    console.error('Failed to record Quiz Blitz answer:', error);
    return NextResponse.json({ error: 'Could not record your answer. Please try again.' }, { status: 500 });
  }
}

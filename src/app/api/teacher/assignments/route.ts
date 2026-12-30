import { NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { z } from 'zod';
import { authenticateRequest } from '@/lib/auth/api-user';
import { generateQuizQuestions, quizDifficultySchema } from '@/lib/quiz-blitz';
import GameXpAward from '@/models/GameXpAward';
import TeacherAssignment from '@/models/TeacherAssignment';
import TeacherClass from '@/models/TeacherClass';

const generateSchema = z
  .object({
    action: z.literal('generate'),
    classId: z.string().regex(/^[a-f\d]{24}$/i),
    title: z.string().trim().min(2).max(100).optional(),
    subject: z.string().trim().min(2).max(80),
    topic: z.string().trim().min(2).max(120),
    difficulty: quizDifficultySchema,
  })
  .strict();

const publishSchema = z
  .object({
    action: z.literal('publish'),
    assignmentId: z.string().regex(/^[a-f\d]{24}$/i),
  })
  .strict();

const requestSchema = z.discriminatedUnion('action', [generateSchema, publishSchema]);

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if ('response' in auth) return auth.response;

  try {
    if (auth.user.role === 'teacher') {
      const assignments = await TeacherAssignment.find({ teacherId: auth.user.id })
        .sort({ createdAt: -1 })
        .lean();
      const classIds = assignments
        .map((assignment) => assignment.classId.toString())
        .filter((classId, index, allClassIds) => allClassIds.indexOf(classId) === index);
      const [classrooms, reports] = await Promise.all([
        TeacherClass.find({ _id: { $in: classIds } }).select('name').lean(),
        GameXpAward.aggregate([
          {
            $match: {
              assignmentId: { $in: assignments.map((assignment) => assignment._id) },
            },
          },
          {
            $group: {
              _id: '$assignmentId',
              completions: { $sum: 1 },
              averageScore: { $avg: '$score' },
            },
          },
        ]),
      ]);
      const classNames = new Map(classrooms.map((classroom) => [classroom._id.toString(), classroom.name]));
      const reportByAssignment = new Map(reports.map((report) => [report._id.toString(), report]));

      return NextResponse.json({
        assignments: assignments.map((assignment) => {
          const report = reportByAssignment.get(assignment._id.toString());
          return {
            id: assignment._id.toString(),
            classId: assignment.classId.toString(),
            className: classNames.get(assignment.classId.toString()) ?? 'Class',
            title: assignment.title,
            subject: assignment.subject,
            topic: assignment.topic,
            difficulty: assignment.difficulty,
            status: assignment.status,
            questionCount: assignment.questions.length,
            completions: report?.completions ?? 0,
            averageScore: Math.round(report?.averageScore ?? 0),
            questions: assignment.questions,
            createdAt: assignment.createdAt,
          };
        }),
      });
    }

    const classrooms = await TeacherClass.find({ studentIds: auth.user.id }).select('_id').lean();
    const assignments = await TeacherAssignment.find({
      classId: { $in: classrooms.map((classroom) => classroom._id) },
      status: 'published',
    })
      .sort({ createdAt: -1 })
      .lean();
    const [teachers, awards] = await Promise.all([
      TeacherClass.find({ _id: { $in: assignments.map((assignment) => assignment.classId) } })
        .populate('teacherId', 'username')
        .select('name teacherId')
        .lean(),
      GameXpAward.find({
        userId: auth.user.id,
        assignmentId: { $in: assignments.map((assignment) => assignment._id) },
      })
        .select('assignmentId')
        .lean(),
    ]);
    const classInfo = new Map(
      teachers.map((classroom) => [
        classroom._id.toString(),
        {
          name: classroom.name,
          teacherName:
            typeof classroom.teacherId === 'object' &&
            classroom.teacherId !== null &&
            'username' in classroom.teacherId
              ? classroom.teacherId.username
              : 'Teacher',
        },
      ]),
    );
    const completedAssignments = new Set(awards.map((award) => award.assignmentId.toString()));

    return NextResponse.json({
      assignments: assignments.map((assignment) => ({
        id: assignment._id.toString(),
        classId: assignment.classId.toString(),
        className: classInfo.get(assignment.classId.toString())?.name ?? 'Class',
        teacherName: classInfo.get(assignment.classId.toString())?.teacherName ?? 'Teacher',
        title: assignment.title,
        subject: assignment.subject,
        topic: assignment.topic,
        difficulty: assignment.difficulty,
        completed: completedAssignments.has(assignment._id.toString()),
      })),
    });
  } catch (error: unknown) {
    console.error('Failed to load assignments:', error);
    return NextResponse.json({ error: 'Unable to load assignments right now.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if ('response' in auth) return auth.response;
  if (auth.user.role !== 'teacher') {
    return NextResponse.json({ error: 'Only teachers can manage assignments.' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Enter valid assignment details.' }, { status: 400 });
  }
  const parsedRequest = requestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return NextResponse.json({ error: 'Enter valid assignment details.' }, { status: 400 });
  }

  if (parsedRequest.data.action === 'generate') {
    const { classId, title, subject, topic, difficulty } = parsedRequest.data;
    try {
      const classroom = await TeacherClass.findOne({ _id: classId, teacherId: auth.user.id }).lean();
      if (!classroom) return NextResponse.json({ error: 'Class not found.' }, { status: 404 });

      const questions = await generateQuizQuestions({
        studentClass: classroom.grade,
        subject,
        topic,
        difficulty,
      });
      const assignment = await TeacherAssignment.create({
        classId: classroom._id,
        teacherId: auth.user.id,
        title: title || `${subject}: ${topic}`,
        subject,
        topic,
        difficulty,
        questions,
        status: 'draft',
      });

      return NextResponse.json(
        {
          assignment: {
            id: assignment._id.toString(),
            classId: assignment.classId.toString(),
            className: classroom.name,
            title: assignment.title,
            subject: assignment.subject,
            topic: assignment.topic,
            difficulty: assignment.difficulty,
            status: assignment.status,
            questionCount: assignment.questions.length,
            completions: 0,
            averageScore: 0,
            questions: assignment.questions,
            createdAt: assignment.createdAt,
          },
        },
        { status: 201 },
      );
    } catch (error: unknown) {
      console.error('Failed to generate teacher assignment:', error);
      const isMissingApiKey =
        error instanceof Error && error.message === 'OPENROUTER_API_KEY is not configured.';
      return NextResponse.json(
        {
          error: isMissingApiKey
            ? 'AI quiz generation is not configured. Set OPENROUTER_API_KEY.'
            : 'Could not generate the assignment. Please try again.',
        },
        { status: isMissingApiKey ? 503 : 502 },
      );
    }
  }

  try {
    if (!Types.ObjectId.isValid(parsedRequest.data.assignmentId)) {
      return NextResponse.json({ error: 'Assignment not found.' }, { status: 404 });
    }
    const assignment = await TeacherAssignment.findOneAndUpdate(
      { _id: parsedRequest.data.assignmentId, teacherId: auth.user.id },
      { $set: { status: 'published' } },
      { new: true },
    ).select('_id title status');
    if (!assignment) return NextResponse.json({ error: 'Assignment not found.' }, { status: 404 });
    return NextResponse.json({
      assignment: {
        id: assignment._id.toString(),
        title: assignment.title,
        status: assignment.status,
      },
    });
  } catch (error: unknown) {
    console.error('Failed to publish teacher assignment:', error);
    return NextResponse.json({ error: 'Unable to publish the assignment right now.' }, { status: 500 });
  }
}

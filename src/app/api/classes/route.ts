import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { z } from 'zod';
import { authenticateRequest } from '@/lib/auth/api-user';
import GameXpAward from '@/models/GameXpAward';
import TeacherClass from '@/models/TeacherClass';
import TeacherAssignment from '@/models/TeacherAssignment';
import User from '@/models/User';

const createClassSchema = z
  .object({
    action: z.literal('create'),
    name: z.string().trim().min(2).max(80),
    grade: z.number().int().min(6).max(12),
  })
  .strict();

const joinClassSchema = z
  .object({
    action: z.literal('join'),
    joinCode: z.string().trim().length(12).regex(/^[a-f\d]{12}$/i),
  })
  .strict();

const requestSchema = z.discriminatedUnion('action', [createClassSchema, joinClassSchema]);

function isDuplicateKeyError(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if ('response' in auth) return auth.response;

  try {
    if (auth.user.role === 'teacher') {
      const classId = request.nextUrl.searchParams.get('classId');
      if (classId) {
        if (!Types.ObjectId.isValid(classId)) {
          return NextResponse.json({ error: 'Class not found.' }, { status: 404 });
        }
        const classroom = await TeacherClass.findOne({ _id: classId, teacherId: auth.user.id }).lean();
        if (!classroom) return NextResponse.json({ error: 'Class not found.' }, { status: 404 });

        const [students, assignments, studentReports, assignmentReports] = await Promise.all([
          User.find({ _id: { $in: classroom.studentIds }, role: 'student' })
            .select('username email')
            .sort({ username: 1 })
            .lean(),
          TeacherAssignment.find({ classId: classroom._id })
            .select('title subject topic status createdAt')
            .sort({ createdAt: -1 })
            .lean(),
          GameXpAward.aggregate([
            { $match: { classId: classroom._id } },
            {
              $group: {
                _id: '$userId',
                xp: { $sum: '$xp' },
                completedAssignments: { $sum: 1 },
                correctAnswers: { $sum: '$correctAnswers' },
                totalQuestions: { $sum: '$totalQuestions' },
              },
            },
          ]),
          GameXpAward.aggregate([
            { $match: { classId: classroom._id, assignmentId: { $exists: true } } },
            {
              $group: {
                _id: '$assignmentId',
                completions: { $sum: 1 },
                averageScore: { $avg: '$score' },
              },
            },
          ]),
        ]);

        const studentReportsById = new Map(
          studentReports.map((report) => [report._id.toString(), report]),
        );
        const assignmentReportsById = new Map(
          assignmentReports.map((report) => [report._id.toString(), report]),
        );

        return NextResponse.json({
          classroom: {
            id: classroom._id.toString(),
            name: classroom.name,
            grade: classroom.grade,
            joinCode: classroom.joinCode,
            studentCount: classroom.studentIds.length,
            students: students.map((student) => {
              const report = studentReportsById.get(student._id.toString());
              return {
                id: student._id.toString(),
                name: student.username,
                email: student.email,
                xp: report?.xp ?? 0,
                completedAssignments: report?.completedAssignments ?? 0,
                accuracy: report?.totalQuestions
                  ? Math.round((report.correctAnswers / report.totalQuestions) * 100)
                  : 0,
              };
            }),
            assignments: assignments.map((assignment) => {
              const report = assignmentReportsById.get(assignment._id.toString());
              return {
                id: assignment._id.toString(),
                title: assignment.title,
                subject: assignment.subject,
                topic: assignment.topic,
                status: assignment.status,
                completions: report?.completions ?? 0,
                averageScore: Math.round(report?.averageScore ?? 0),
              };
            }),
          },
        });
      }

      const classrooms = await TeacherClass.find({ teacherId: auth.user.id })
        .sort({ createdAt: -1 })
        .lean();
      const classIds = classrooms.map((classroom) => classroom._id);
      const [assignments, reports] = await Promise.all([
        TeacherAssignment.find({ classId: { $in: classIds } }).select('classId').lean(),
        User.countDocuments({
          role: 'student',
          _id: { $in: classrooms.flatMap((classroom) => classroom.studentIds) },
        }),
      ]);
      const assignmentCounts = new Map<string, number>();
      for (const assignment of assignments) {
        const id = assignment.classId.toString();
        assignmentCounts.set(id, (assignmentCounts.get(id) ?? 0) + 1);
      }

      return NextResponse.json({
        classes: classrooms.map((classroom) => ({
          id: classroom._id.toString(),
          name: classroom.name,
          grade: classroom.grade,
          joinCode: classroom.joinCode,
          studentCount: classroom.studentIds.length,
          assignmentCount: assignmentCounts.get(classroom._id.toString()) ?? 0,
        })),
        totalStudents: reports,
      });
    }

    const classrooms = await TeacherClass.find({ studentIds: auth.user.id })
      .sort({ createdAt: -1 })
      .lean();
    const teachers = await User.find({ _id: { $in: classrooms.map((classroom) => classroom.teacherId) } })
      .select('username')
      .lean();
    const teacherNames = new Map(teachers.map((teacher) => [teacher._id.toString(), teacher.username]));

    return NextResponse.json({
      classes: classrooms.map((classroom) => ({
        id: classroom._id.toString(),
        name: classroom.name,
        grade: classroom.grade,
        teacherName: teacherNames.get(classroom.teacherId.toString()) ?? 'Teacher',
      })),
    });
  } catch (error: unknown) {
    console.error('Failed to load classes:', error);
    return NextResponse.json({ error: 'Unable to load classes right now.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request);
  if ('response' in auth) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Enter valid class details.' }, { status: 400 });
  }
  const parsedRequest = requestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return NextResponse.json({ error: 'Enter valid class details or a valid join code.' }, { status: 400 });
  }

  if (parsedRequest.data.action === 'create') {
    if (auth.user.role !== 'teacher') {
      return NextResponse.json({ error: 'Only teachers can create classes.' }, { status: 403 });
    }

    try {
      const classroom = await TeacherClass.create({
        teacherId: auth.user.id,
        name: parsedRequest.data.name,
        grade: parsedRequest.data.grade,
        joinCode: randomBytes(6).toString('hex').toUpperCase(),
      });
      return NextResponse.json(
        {
          classroom: {
            id: classroom._id.toString(),
            name: classroom.name,
            grade: classroom.grade,
            joinCode: classroom.joinCode,
            studentCount: 0,
            assignmentCount: 0,
          },
        },
        { status: 201 },
      );
    } catch (error: unknown) {
      if (isDuplicateKeyError(error)) {
        return NextResponse.json({ error: 'Could not create a unique class code. Please try again.' }, { status: 409 });
      }
      console.error('Failed to create class:', error);
      return NextResponse.json({ error: 'Unable to create the class right now.' }, { status: 500 });
    }
  }

  if (auth.user.role !== 'student') {
    return NextResponse.json({ error: 'Only students can join a class.' }, { status: 403 });
  }

  try {
    const classroom = await TeacherClass.findOneAndUpdate(
      { joinCode: parsedRequest.data.joinCode.toUpperCase() },
      { $addToSet: { studentIds: auth.user.id } },
      { new: true },
    ).select('_id name grade');
    if (!classroom) return NextResponse.json({ error: 'That class code was not found.' }, { status: 404 });
    return NextResponse.json({
      classroom: {
        id: classroom._id.toString(),
        name: classroom.name,
        grade: classroom.grade,
      },
    });
  } catch (error: unknown) {
    console.error('Failed to join class:', error);
    return NextResponse.json({ error: 'Unable to join the class right now.' }, { status: 500 });
  }
}

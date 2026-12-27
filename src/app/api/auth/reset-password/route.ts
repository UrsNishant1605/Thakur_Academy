import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth/password';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Reset token and new password are required.' }, { status: 400 });
  }
  if (!isRecord(body) || typeof body.token !== 'string' || typeof body.password !== 'string') {
    return NextResponse.json({ error: 'Reset token and new password are required.' }, { status: 400 });
  }
  if (!/^[a-f\d]{64}$/i.test(body.token)) {
    return NextResponse.json({ error: 'This reset link is invalid or expired.' }, { status: 400 });
  }
  if (body.password.length < 8 || body.password.length > 128) {
    return NextResponse.json({ error: 'Password must be between 8 and 128 characters.' }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const tokenHash = createHash('sha256').update(body.token).digest('hex');
    const result = await User.updateOne(
      {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { $gt: new Date() },
      },
      {
        $set: { passwordHash: await hashPassword(body.password) },
        $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 },
      },
    );
    if (result.modifiedCount !== 1) {
      return NextResponse.json({ error: 'This reset link is invalid or expired.' }, { status: 400 });
    }
    return NextResponse.json({ message: 'Password reset successfully. You can now sign in.' });
  } catch (error: unknown) {
    console.error('Failed to reset password:', error);
    return NextResponse.json({ error: 'Unable to reset your password right now.' }, { status: 500 });
  }
}

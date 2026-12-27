import { NextRequest, NextResponse } from 'next/server';
import { verifyPassword } from '@/lib/auth/password';
import { createSessionToken, SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from '@/lib/auth/session';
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
    return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400 });
  }
  if (!isRecord(body) || typeof body.email !== 'string' || typeof body.password !== 'string') {
    return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400 });
  }
  const email = body.email.trim().toLowerCase();
  if (!email || email.length > 254 || !body.password || body.password.length > 128) {
    return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const response = NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.username,
        email: user.email,
        role: user.role,
      },
    });
    response.cookies.set(
      SESSION_COOKIE_NAME,
      createSessionToken(user._id.toString()),
      SESSION_COOKIE_OPTIONS,
    );
    return response;
  } catch (error: unknown) {
    console.error('Failed to sign in:', error);
    return NextResponse.json({ error: 'Unable to sign in right now.' }, { status: 500 });
  }
}

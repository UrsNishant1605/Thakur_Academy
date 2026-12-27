import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth/password';
import {
  assertSessionSecret,
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
} from '@/lib/auth/session';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDuplicateEmail(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Enter a valid username, email, and password.' }, { status: 400 });
  }

  if (!isRecord(body)) {
    return NextResponse.json({ error: 'Enter a valid username, email, and password.' }, { status: 400 });
  }

  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (username.length < 2 || username.length > 50) {
    return NextResponse.json({ error: 'Username must be between 2 and 50 characters.' }, { status: 400 });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json({ error: 'Password must be between 8 and 128 characters.' }, { status: 400 });
  }

  try {
    assertSessionSecret();
    await connectToDatabase();
    const user = await User.create({
      username,
      email,
      passwordHash: await hashPassword(password),
    });
    const response = NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          name: user.username,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 },
    );
    response.cookies.set(
      SESSION_COOKIE_NAME,
      createSessionToken(user._id.toString()),
      SESSION_COOKIE_OPTIONS,
    );
    return response;
  } catch (error: unknown) {
    if (isDuplicateEmail(error)) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }
    console.error('Failed to register account:', error);
    return NextResponse.json({ error: 'Unable to create your account right now.' }, { status: 500 });
  }
}

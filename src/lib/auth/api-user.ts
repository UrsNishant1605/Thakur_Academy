import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth/session';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';

export interface AuthenticatedUser {
  id: string;
  name: string;
  role: 'student' | 'teacher';
}

export async function authenticateRequest(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return { response: NextResponse.json({ error: 'Please sign in.' }, { status: 401 }) };
  }

  let userId: string | null;
  try {
    userId = verifySessionToken(token);
  } catch (error: unknown) {
    console.error('Failed to verify request session:', error);
    return { response: NextResponse.json({ error: 'Unable to verify your session.' }, { status: 500 }) };
  }
  if (!userId) {
    return { response: NextResponse.json({ error: 'Your session is invalid or expired.' }, { status: 401 }) };
  }

  try {
    await connectToDatabase();
    const user = await User.findById(userId).select('username role').lean();
    if (!user) {
      return { response: NextResponse.json({ error: 'Account was not found.' }, { status: 401 }) };
    }

    return {
      user: {
        id: user._id.toString(),
        name: user.username,
        role: user.role,
      } satisfies AuthenticatedUser,
    };
  } catch (error: unknown) {
    console.error('Failed to load request account:', error);
    return { response: NextResponse.json({ error: 'Unable to load your account.' }, { status: 500 }) };
  }
}

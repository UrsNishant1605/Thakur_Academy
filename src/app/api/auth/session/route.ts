import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth/session';
import { connectToDatabase } from '@/lib/mongodb';
import GameXpAward from '@/models/GameXpAward';
import User from '@/models/User';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  let userId: string | null;
  try {
    userId = verifySessionToken(token);
  } catch (error: unknown) {
    console.error('Failed to verify session:', error);
    return NextResponse.json({ error: 'Unable to verify session.' }, { status: 500 });
  }
  if (!userId) return NextResponse.json({ error: 'Session is invalid or expired.' }, { status: 401 });

  try {
    await connectToDatabase();
    const user = await User.findById(userId).lean();
    if (!user) return NextResponse.json({ error: 'Account was not found.' }, { status: 401 });
    const [xpSummary] = await GameXpAward.aggregate<{ totalXp: number }>([
      { $match: { userId: user._id } },
      { $group: { _id: null, totalXp: { $sum: '$xp' } } },
    ]);
    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.username,
        email: user.email,
        role: user.role,
        xp: xpSummary?.totalXp ?? 0,
      },
    });
  } catch (error: unknown) {
    console.error('Failed to load account session:', error);
    return NextResponse.json({ error: 'Unable to load your account.' }, { status: 500 });
  }
}

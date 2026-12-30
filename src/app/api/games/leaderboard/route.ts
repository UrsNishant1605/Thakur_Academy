import { NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth/session';
import { connectToDatabase } from '@/lib/mongodb';
import GameXpAward from '@/models/GameXpAward';
import User from '@/models/User';

interface LeaderboardEntry {
  userId: string;
  name: string;
  xp: number;
  gamesPlayed: number;
  correctAnswers: number;
  totalQuestions: number;
  bestStreak: number;
}

interface PlayerStats {
  xp: number;
  gamesPlayed: number;
  correctAnswers: number;
  totalQuestions: number;
  bestStreak: number;
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: 'Please sign in to view the leaderboard.' }, { status: 401 });

  let userId: string | null;
  try {
    userId = verifySessionToken(token);
  } catch (error: unknown) {
    console.error('Failed to verify leaderboard session:', error);
    return NextResponse.json({ error: 'Unable to verify your session.' }, { status: 500 });
  }
  if (!userId) return NextResponse.json({ error: 'Your session is invalid or expired.' }, { status: 401 });

  try {
    await connectToDatabase();
    const leaderboard = await GameXpAward.aggregate<LeaderboardEntry>([
      {
        $group: {
          _id: '$userId',
          xp: { $sum: '$xp' },
          gamesPlayed: { $sum: 1 },
          correctAnswers: { $sum: '$correctAnswers' },
          totalQuestions: { $sum: '$totalQuestions' },
          bestStreak: { $max: '$bestStreak' },
        },
      },
      { $sort: { xp: -1, _id: 1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: User.collection.name,
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $project: {
          _id: 0,
          userId: { $toString: '$_id' },
          name: '$user.username',
          xp: 1,
          gamesPlayed: 1,
          correctAnswers: 1,
          totalQuestions: 1,
          bestStreak: 1,
        },
      },
    ]);

    const [stats] = await GameXpAward.aggregate<PlayerStats>([
      { $match: { userId: new Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          xp: { $sum: '$xp' },
          gamesPlayed: { $sum: 1 },
          correctAnswers: { $sum: '$correctAnswers' },
          totalQuestions: { $sum: '$totalQuestions' },
          bestStreak: { $max: '$bestStreak' },
        },
      },
    ]);

    let rank: number | null = null;
    if (stats) {
      const [playersAhead] = await GameXpAward.aggregate<{ count: number }>([
        { $group: { _id: '$userId', xp: { $sum: '$xp' } } },
        { $match: { xp: { $gt: stats.xp } } },
        { $count: 'count' },
      ]);
      rank = (playersAhead?.count ?? 0) + 1;
    }

    return NextResponse.json({
      leaderboard: leaderboard.map((player, index) => ({ ...player, rank: index + 1 })),
      stats: {
        xp: stats?.xp ?? 0,
        rank,
        gamesPlayed: stats?.gamesPlayed ?? 0,
        accuracy: stats?.totalQuestions
          ? Math.round((stats.correctAnswers / stats.totalQuestions) * 100)
          : 0,
        bestStreak: stats?.bestStreak ?? 0,
      },
    });
  } catch (error: unknown) {
    console.error('Failed to load XP leaderboard:', error);
    return NextResponse.json({ error: 'Unable to load the leaderboard right now.' }, { status: 500 });
  }
}

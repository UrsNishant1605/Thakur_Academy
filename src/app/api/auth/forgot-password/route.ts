import { createHash, randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const GENERIC_MESSAGE = 'If an account exists with that email, a password reset link will be sent.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }
  if (!isRecord(body) || typeof body.email !== 'string') {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }
  const email = body.email.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  const appUrl = process.env.APP_URL;
  if (!apiKey || !from || !appUrl) {
    return NextResponse.json(
      { error: 'Password reset email is not configured. Set RESEND_API_KEY, MAIL_FROM, and APP_URL.' },
      { status: 503 },
    );
  }

  let resetUrl: URL;
  try {
    resetUrl = new URL('/reset-password', appUrl);
    if (!['http:', 'https:'].includes(resetUrl.protocol)) throw new Error('Invalid URL protocol.');
  } catch {
    return NextResponse.json({ error: 'APP_URL must be a valid HTTP or HTTPS URL.' }, { status: 500 });
  }

  try {
    await connectToDatabase();
    const user = await User.findOne({ email }).select('_id email').lean();
    if (!user) return NextResponse.json({ message: GENERIC_MESSAGE });

    const token = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          passwordResetTokenHash: tokenHash,
          passwordResetExpiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
        },
      },
    );
    resetUrl.searchParams.set('token', token);

    let emailResponse: Response;
    try {
      emailResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [user.email],
          subject: 'Reset your Thakur Academy password',
          text: `Reset your password using the link below. It expires in one hour:\n\n${resetUrl.toString()}\n\nIf you did not request this, ignore this email.`,
        }),
      });
    } catch (error: unknown) {
      await User.updateOne(
        { _id: user._id, passwordResetTokenHash: tokenHash },
        { $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 } },
      );
      console.error('Unable to contact password-reset email provider:', error);
      return NextResponse.json({ error: 'Unable to send a reset email right now.' }, { status: 502 });
    }

    if (!emailResponse.ok) {
      await User.updateOne(
        { _id: user._id, passwordResetTokenHash: tokenHash },
        { $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 } },
      );
      console.error('Password-reset email provider returned status:', emailResponse.status);
      return NextResponse.json({ error: 'Unable to send a reset email right now.' }, { status: 502 });
    }

    return NextResponse.json({ message: GENERIC_MESSAGE });
  } catch (error: unknown) {
    console.error('Failed to request password reset:', error);
    return NextResponse.json({ error: 'Unable to request a password reset right now.' }, { status: 500 });
  }
}

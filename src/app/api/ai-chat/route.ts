import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { AI_SERVICE_UNAVAILABLE_MESSAGE } from '@/lib/ai-chat';

export async function POST(req: NextRequest) {
  try {
    const { message, class: studentClass, board, subject, history } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || typeof message !== 'string' || !message.trim()) {
      throw new Error('AI chat is not configured or the request is invalid');
    }

    const systemPrompt = `You are an expert academic tutor for Indian school students (Class ${studentClass}, ${board || 'CBSE'} board). Answer doubts step-by-step with examples. Use simple language. Always end with a follow-up question to check understanding.

Current subject: ${subject || 'General'}

Guidelines:
- Be encouraging and patient
- Use Indian curriculum context (NCERT/CBSE)
- Provide real-world examples relevant to Indian students
- For math, show step-by-step solutions
- For science, include diagrams described in text when helpful
- Keep language clear and accessible`;

    const conversationHistory = Array.isArray(history)
      ? history.filter(
          (item): item is { role: 'user' | 'assistant'; content: string } =>
            item &&
            (item.role === 'user' || item.role === 'assistant') &&
            typeof item.content === 'string'
        )
      : [];

    const ai = new GoogleGenAI({ apiKey });
    const prompt = [
      systemPrompt,
      ...conversationHistory.map(
        (item) => `${item.role === 'user' ? 'Student' : 'Tutor'}: ${item.content}`
      ),
      `Student: ${message}`,
      'Tutor:',
    ].join('\n\n');
    const interaction = await ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      input: prompt,
      store: false,
    });
    const reply = interaction.output_text;

    if (!reply?.trim()) {
      throw new Error('Gemini returned an invalid response');
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error('AI chat request failed:', error);
    return NextResponse.json(
      { reply: AI_SERVICE_UNAVAILABLE_MESSAGE },
      { status: 503 }
    );
  }
}

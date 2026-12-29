import { NextRequest, NextResponse } from 'next/server';
import { AIMessage, HumanMessage, SystemMessage } from '@langchain/core/messages';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { ChatGroq } from '@langchain/groq';
import { AI_SERVICE_UNAVAILABLE_MESSAGE } from '@/lib/ai-chat';

export async function POST(req: NextRequest) {
  try {
    const {
      message,
      class: studentClass,
      board,
      subject,
      history,
      provider,
    } = await req.json();
    const selectedProvider = provider === 'gemini' ? 'gemini' : 'groq';
    const apiKey =
      selectedProvider === 'gemini'
        ? process.env.GEMINI_API_KEY
        : process.env.GROQ_API_KEY;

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

    const messages = [
      new SystemMessage(systemPrompt),
      ...conversationHistory.map((item) =>
        item.role === 'user'
          ? new HumanMessage(item.content)
          : new AIMessage(item.content)
      ),
      new HumanMessage(message),
    ];
    const response =
      selectedProvider === 'gemini'
        ? await new ChatGoogleGenerativeAI({
            apiKey,
            model: 'gemini-4-hydrogen',
            temperature: 0,
            maxRetries: 2,
          }).invoke(messages)
        : await new ChatGroq({
            apiKey,
            model: 'openai/gpt-oss-120b',
            temperature: 0,
            maxRetries: 2,
          }).invoke(messages);
    const reply =
      typeof response.content === 'string'
        ? response.content
        : response.content
            .map((part) => {
              if (typeof part === 'string') return part;
              return 'text' in part && typeof part.text === 'string' ? part.text : '';
            })
            .join('');

    if (!reply?.trim()) {
      throw new Error(`${selectedProvider} returned an invalid response`);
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

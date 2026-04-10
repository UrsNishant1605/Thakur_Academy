import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      class: studentClass,
      subject,
      chapters,
      difficulty,
      questionTypes,
      numberOfQuestions,
    } = body;

    const apiKey = process.env.ANTHROPIC_API_KEY;

    const systemPrompt = `You are an expert CBSE exam paper setter for Class ${studentClass} ${subject}. Generate a ${difficulty} test covering ${chapters}. Include: Section A (MCQ, 1 mark each), Section B (Short Answer, 2 marks), Section C (Long Answer, 5 marks). After all questions, provide complete step-by-step solutions. Format as an official exam paper with marks breakdown and time limit.

Return the response as structured JSON with this exact format:
{
  "title": "Class X Subject - Test Paper",
  "class": number,
  "subject": "string",
  "difficulty": "string",
  "totalMarks": number,
  "timeLimit": "string",
  "sections": [
    {
      "name": "Section A - Multiple Choice Questions",
      "marksPerQuestion": 1,
      "questions": [
        {
          "number": 1,
          "text": "question text",
          "options": ["a) ...", "b) ...", "c) ...", "d) ..."],
          "type": "MCQ"
        }
      ]
    },
    {
      "name": "Section B - Short Answer",
      "marksPerQuestion": 2,
      "questions": [
        {
          "number": 1,
          "text": "question text",
          "type": "Short"
        }
      ]
    },
    {
      "name": "Section C - Long Answer",
      "marksPerQuestion": 5,
      "questions": [
        {
          "number": 1,
          "text": "question text",
          "type": "Long"
        }
      ]
    }
  ],
  "solutions": [
    {
      "questionNumber": 1,
      "section": "A",
      "solution": "step-by-step solution"
    }
  ]
}`;

    if (!apiKey) {
      // Generate mock test paper
      const mcqCount = Math.max(Math.floor(numberOfQuestions * 0.4), 2);
      const shortCount = Math.max(Math.floor(numberOfQuestions * 0.35), 2);
      const longCount = Math.max(numberOfQuestions - mcqCount - shortCount, 1);
      const totalMarks = mcqCount * 1 + shortCount * 2 + longCount * 5;

      const mockPaper = {
        title: `Class ${studentClass} ${subject} - ${difficulty} Test Paper`,
        class: studentClass,
        subject,
        difficulty,
        totalMarks,
        timeLimit: `${Math.ceil(totalMarks * 1.5)} minutes`,
        sections: [
          {
            name: 'Section A - Multiple Choice Questions (1 mark each)',
            marksPerQuestion: 1,
            questions: Array.from({ length: mcqCount }, (_, i) => ({
              number: i + 1,
              text: `[${chapters}] Sample MCQ question ${i + 1} for Class ${studentClass} ${subject} (${difficulty} level)`,
              options: [
                `a) Option A for Q${i + 1}`,
                `b) Option B for Q${i + 1}`,
                `c) Option C for Q${i + 1}`,
                `d) Option D for Q${i + 1}`,
              ],
              type: 'MCQ' as const,
            })),
          },
          {
            name: 'Section B - Short Answer Questions (2 marks each)',
            marksPerQuestion: 2,
            questions: Array.from({ length: shortCount }, (_, i) => ({
              number: mcqCount + i + 1,
              text: `[${chapters}] Sample short answer question ${i + 1} for Class ${studentClass} ${subject} (${difficulty} level)`,
              type: 'Short' as const,
            })),
          },
          {
            name: 'Section C - Long Answer Questions (5 marks each)',
            marksPerQuestion: 5,
            questions: Array.from({ length: longCount }, (_, i) => ({
              number: mcqCount + shortCount + i + 1,
              text: `[${chapters}] Sample long answer question ${i + 1} for Class ${studentClass} ${subject} (${difficulty} level). Explain in detail with diagrams where necessary.`,
              type: 'Long' as const,
            })),
          },
        ],
        solutions: Array.from({ length: numberOfQuestions }, (_, i) => ({
          questionNumber: i + 1,
          section: i < mcqCount ? 'A' : i < mcqCount + shortCount ? 'B' : 'C',
          solution: `Step-by-step solution for question ${i + 1}:\nStep 1: Identify the given information...\nStep 2: Apply the relevant concept...\nStep 3: Calculate / derive the answer...\nFinal Answer: [Solution for Q${i + 1}]`,
        })),
      };

      return NextResponse.json({ paper: mockPaper });
    }

    // Real API call
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4096,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: `Generate a ${difficulty} test paper for Class ${studentClass} ${subject} covering chapters: ${chapters}. Include ${numberOfQuestions} total questions with types: ${questionTypes?.join(', ')}. Return as JSON.`,
          },
        ],
      }),
    });

    const data = await response.json();
    const text = data.content?.[0]?.text || '';

    // Try to parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const paper = JSON.parse(jsonMatch[0]);
      return NextResponse.json({ paper });
    }

    return NextResponse.json({ error: 'Failed to parse test paper' }, { status: 500 });
  } catch (error) {
    console.error('Test Generation Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate test paper' },
      { status: 500 }
    );
  }
}

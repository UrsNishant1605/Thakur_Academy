import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, class: studentClass, board, subject, history } = body;

    const apiKey = process.env.ANTHROPIC_API_KEY;

    const systemPrompt = `You are an expert academic tutor for Indian school students (Class ${studentClass || 10}, ${board || 'CBSE'} board). Answer doubts step-by-step with examples. Use simple language. Always end with a follow-up question to check understanding.

Current subject: ${subject || 'General'}

Guidelines:
- Be encouraging and patient
- Use Indian curriculum context (NCERT/CBSE)
- Provide real-world examples relevant to Indian students
- For math, show step-by-step solutions
- For science, include diagrams described in text when helpful
- Keep language clear and accessible`;

    if (!apiKey) {
      // Fallback mock response when API key is not configured
      const mockResponses: Record<string, string> = {
        Mathematics: `Great question! Let me explain step by step.

**Step 1:** Let's understand the concept first...
This is a fundamental topic in Class ${studentClass} Mathematics.

**Step 2:** Here's a simple example:
Consider the equation you mentioned — we can solve it by isolating the variable.

**Step 3:** Apply the formula:
The answer comes from careful simplification.

📝 **Remember:** Practice similar problems from your NCERT textbook, Chapter exercises!

🤔 **Follow-up:** Can you try solving a similar problem on your own? What would happen if we changed one of the values?`,
        Science: `Excellent question! Let me break this down for you.

**Key Concept:**
This is an important topic covered in your NCERT Science textbook for Class ${studentClass}.

**Explanation:**
Think of it this way — imagine you're observing this in a real laboratory...

**Real-world Example:**
You can see this phenomenon in everyday life, for instance...

📚 **NCERT Reference:** Check Chapter exercises for more practice!

🤔 **Think about this:** What would happen if conditions changed? Can you predict the outcome?`,
        default: `That's a wonderful question! Here's my explanation:

This topic is covered in your Class ${studentClass} ${subject} syllabus (${board} board).

**Key Points:**
1. First, let's understand the basics...
2. Now, applying this to your question...
3. The answer involves understanding that...

**Simple Example:**
Let me give you an easy example to understand this better...

📖 **Study Tip:** Review this topic in your NCERT textbook and practice the exercise questions!

🤔 **Quick Check:** Can you explain this concept in your own words? What's the main takeaway?`,
      };

      const reply = mockResponses[subject] || mockResponses.default;
      return NextResponse.json({ reply });
    }

    // Real API call to Anthropic Claude
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: systemPrompt,
        messages: [
          ...(history || []),
          { role: 'user', content: message },
        ],
      }),
    });

    const data = await response.json();
    const reply = data.content?.[0]?.text || 'I had trouble processing that. Could you try again?';

    return NextResponse.json({ reply });
  } catch (error) {
    console.error('AI Chat Error:', error);
    return NextResponse.json(
      { reply: 'Something went wrong. Please try again!' },
      { status: 500 }
    );
  }
}

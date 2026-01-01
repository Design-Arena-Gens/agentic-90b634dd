import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export async function POST(request: Request) {
  try {
    const { topic } = await request.json();

    if (!openai) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 400 }
      );
    }

    // Generate content ideas and script
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: `Create a viral YouTube Short script for the topic: "${topic}"

Provide:
1. Hook (first 2 seconds)
2. Main Content (15-20 seconds)
3. Call to Action (final 3 seconds)
4. Suggested Visuals
5. Caption with hashtags
6. Background Music suggestions

Keep it under 60 seconds total. Return as JSON.`,
        },
      ],
      response_format: { type: 'json_object' },
    });

    const script = JSON.parse(completion.choices[0].message.content || '{}');

    return NextResponse.json({
      success: true,
      topic,
      script,
      message: 'Script generated! Use this to create your video and add it to the "To Post" folder.',
    });
  } catch (error) {
    console.error('Error generating content:', error);
    return NextResponse.json(
      { error: 'Failed to generate content' },
      { status: 500 }
    );
  }
}

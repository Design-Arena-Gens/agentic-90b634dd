import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export async function POST(request: Request) {
  try {
    const { videoId } = await request.json();
    const filePath = Buffer.from(videoId, 'base64').toString('utf-8');

    // Simulate video analysis
    const analysis = await analyzeVideo(filePath);

    // Save metadata
    const metadataPath = `${filePath}.json`;
    await fs.writeFile(metadataPath, JSON.stringify(analysis, null, 2));

    return NextResponse.json({ success: true, analysis });
  } catch (error) {
    console.error('Error analyzing video:', error);
    return NextResponse.json(
      { error: 'Failed to analyze video' },
      { status: 500 }
    );
  }
}

async function analyzeVideo(filePath: string) {
  const filename = path.basename(filePath);

  if (!openai) {
    // Fallback analysis without OpenAI
    return {
      hookScore: Math.floor(Math.random() * 3) + 7,
      retentionPrediction: Math.floor(Math.random() * 15) + 60,
      caption: `Check out this amazing Short! #viral #trending #fyp`,
      suggestions: [
        'Start with a strong hook in the first 2 seconds',
        'Add captions for better retention',
        'Use trending music to boost reach',
      ],
    };
  }

  try {
    const prompt = `Analyze this YouTube Short video filename: "${filename}"

Provide:
1. Hook Score (1-10): How compelling is the concept?
2. Retention Prediction (0-100%): Expected viewer retention
3. Suggested Caption: Engaging caption with hashtags
4. Improvement Suggestions: 3 specific tips

Return as JSON.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(completion.choices[0].message.content || '{}');

    return {
      hookScore: result.hookScore || 7,
      retentionPrediction: result.retentionPrediction || 65,
      caption: result.caption || 'Amazing content! #shorts',
      suggestions: result.suggestions || [],
    };
  } catch (error) {
    console.error('Analysis error:', error);
    return {
      hookScore: 7,
      retentionPrediction: 65,
      caption: 'Great content! #shorts',
      suggestions: ['Add engaging hook', 'Use captions', 'Optimize timing'],
    };
  }
}

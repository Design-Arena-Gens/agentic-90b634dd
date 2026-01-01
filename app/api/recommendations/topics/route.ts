import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export async function GET() {
  try {
    // Fetch trending topics from web search (simulated for now)
    const trendingTopics = await fetchTrendingTopics();

    // Get channel metrics (simulated)
    const channelMetrics = {
      topPerformingNiches: ['Tech', 'Tutorial', 'Shorts'],
      avgViews: 15000,
      avgRetention: 65,
    };

    // Generate AI recommendations
    const recommendations = await generateRecommendations(trendingTopics, channelMetrics);

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return NextResponse.json(
      { error: 'Failed to generate recommendations' },
      { status: 500 }
    );
  }
}

async function fetchTrendingTopics() {
  // Simulate web search for trending topics
  // In production, integrate with SERP API or similar
  return [
    { topic: 'AI productivity hacks', searchVolume: 50000, trending: true },
    { topic: 'Notion templates 2026', searchVolume: 35000, trending: true },
    { topic: 'iPhone hidden features', searchVolume: 80000, trending: false },
    { topic: 'Quick coding tips', searchVolume: 25000, trending: true },
    { topic: 'Design trends', searchVolume: 40000, trending: false },
  ];
}

async function generateRecommendations(trendingTopics: any[], channelMetrics: any) {
  if (!openai) {
    // Fallback recommendations if no OpenAI key
    return trendingTopics.slice(0, 5).map((topic, index) => ({
      topic: topic.topic,
      score: 90 - index * 5,
      trending: topic.trending,
      reason: `This topic is ${topic.trending ? 'currently trending' : 'popular'} with ${topic.searchVolume.toLocaleString()} searches. Aligns well with your audience.`,
      keywords: topic.topic.split(' ').slice(0, 3),
      estimatedViews: `${(topic.searchVolume * 0.2).toLocaleString()} - ${(topic.searchVolume * 0.4).toLocaleString()}`,
    }));
  }

  try {
    const prompt = `You are a YouTube Shorts strategist. Based on these trending topics:
${JSON.stringify(trendingTopics, null, 2)}

And channel metrics:
- Average Views: ${channelMetrics.avgViews}
- Average Retention: ${channelMetrics.avgRetention}%
- Top Niches: ${channelMetrics.topPerformingNiches.join(', ')}

Generate 5 topic recommendations optimized for viral growth. For each topic, provide:
1. Topic title (catchy, short-form friendly)
2. Score (0-100, based on viral potential)
3. Reason (why this topic will perform well)
4. Keywords (3-5 relevant hashtags)
5. Estimated views range

Return as JSON array.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(completion.choices[0].message.content || '{}');
    return result.recommendations || [];
  } catch (error) {
    console.error('OpenAI error:', error);
    return [];
  }
}

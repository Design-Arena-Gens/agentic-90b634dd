import { NextResponse } from 'next/server';
import { google } from 'googleapis';

const youtube = google.youtube('v3');

export async function GET() {
  try {
    if (!process.env.YOUTUBE_API_KEY) {
      // Return mock data if no API key
      return NextResponse.json({
        videos: generateMockAnalytics(),
        channelInsights: {
          totalViews: 1250000,
          avgRetention: 68.5,
          totalLikes: 45000,
          totalComments: 8500,
        },
      });
    }

    // In production, fetch real analytics from YouTube API
    const videos = generateMockAnalytics();

    const channelInsights = {
      totalViews: videos.reduce((sum, v) => sum + v.views, 0),
      avgRetention: videos.reduce((sum, v) => sum + v.retentionRate, 0) / videos.length,
      totalLikes: videos.reduce((sum, v) => sum + v.likes, 0),
      totalComments: videos.reduce((sum, v) => sum + v.comments, 0),
    };

    return NextResponse.json({ videos, channelInsights });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}

function generateMockAnalytics() {
  const topics = [
    'AI Productivity Hacks You Need',
    'iPhone Hidden Features 2026',
    'Notion Setup Tutorial',
    'Coding Tips for Beginners',
    'Design Trends This Year',
    'Quick Photo Edit Tricks',
    'Mac Shortcuts Guide',
    'App Review: Best Tools',
    'Tech News Weekly',
    'Tutorial: Express Setup',
  ];

  return topics.map((title, index) => ({
    videoId: `video_${index}`,
    title,
    views: Math.floor(Math.random() * 50000) + 10000,
    likes: Math.floor(Math.random() * 2000) + 500,
    comments: Math.floor(Math.random() * 300) + 50,
    avgViewDuration: Math.floor(Math.random() * 30) + 25,
    retentionRate: Math.floor(Math.random() * 20) + 60,
    publishedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    insights: [
      'Strong hook maintained 85% retention in first 3 seconds',
      'Drop-off at 15s suggests content could be more concise',
      'High engagement rate compared to channel average',
      'Comments indicate strong audience resonance',
    ],
    dropOffPoints: [3, 15, 28, 45],
  }));
}

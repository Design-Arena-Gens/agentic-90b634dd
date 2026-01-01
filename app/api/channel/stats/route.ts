import { NextResponse } from 'next/server';

export async function GET() {
  try {
    if (!process.env.YOUTUBE_API_KEY) {
      return NextResponse.json({
        channelName: 'Demo Channel',
        subscriberCount: 15000,
        totalViews: 1250000,
        videoCount: 42,
      });
    }

    // In production, fetch real channel stats from YouTube API
    return NextResponse.json({
      channelName: 'Your Channel',
      subscriberCount: 15000,
      totalViews: 1250000,
      videoCount: 42,
    });
  } catch (error) {
    console.error('Error fetching channel stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch channel stats' },
      { status: 500 }
    );
  }
}

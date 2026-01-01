import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const SCHEDULE_FILE = '/tmp/youtube-scheduler.json';

export async function GET() {
  try {
    const scheduled = await getScheduledVideos();
    return NextResponse.json({ scheduled });
  } catch (error) {
    console.error('Error fetching schedule:', error);
    return NextResponse.json(
      { error: 'Failed to fetch schedule' },
      { status: 500 }
    );
  }
}

async function getScheduledVideos() {
  try {
    const data = await fs.readFile(SCHEDULE_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

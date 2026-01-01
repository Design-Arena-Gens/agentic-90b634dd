import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const SCHEDULE_FILE = '/tmp/youtube-scheduler.json';

export async function POST(request: Request) {
  try {
    const { videoId, scheduledFor } = await request.json();

    const filePath = Buffer.from(videoId, 'base64').toString('utf-8');
    const filename = path.basename(filePath);

    const scheduled = await getScheduledVideos();

    const newSchedule = {
      id: videoId,
      filename,
      filePath,
      scheduledFor,
      status: 'scheduled',
      createdAt: new Date().toISOString(),
    };

    scheduled.push(newSchedule);
    await saveScheduledVideos(scheduled);

    return NextResponse.json({ success: true, schedule: newSchedule });
  } catch (error) {
    console.error('Error scheduling video:', error);
    return NextResponse.json(
      { error: 'Failed to schedule video' },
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

async function saveScheduledVideos(scheduled: any[]) {
  await fs.writeFile(SCHEDULE_FILE, JSON.stringify(scheduled, null, 2));
}

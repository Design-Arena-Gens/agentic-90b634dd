import { NextResponse } from 'next/server';
import fs from 'fs/promises';

const SCHEDULE_FILE = '/tmp/youtube-scheduler.json';

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const scheduled = await getScheduledVideos();
    const filtered = scheduled.filter((s: any) => s.id !== params.id);
    await saveScheduledVideos(filtered);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error canceling schedule:', error);
    return NextResponse.json(
      { error: 'Failed to cancel schedule' },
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

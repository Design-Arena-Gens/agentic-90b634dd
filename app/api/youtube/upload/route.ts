import { NextResponse } from 'next/server';
import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

const youtube = google.youtube('v3');

export async function POST(request: Request) {
  try {
    const { videoId } = await request.json();

    if (!process.env.YOUTUBE_API_KEY) {
      return NextResponse.json(
        { error: 'YouTube API not configured. Please set YOUTUBE_API_KEY in .env file.' },
        { status: 400 }
      );
    }

    const filePath = Buffer.from(videoId, 'base64').toString('utf-8');
    const filename = path.basename(filePath);

    // Read metadata if exists
    let metadata: any = {};
    try {
      const metadataContent = fs.readFileSync(`${filePath}.json`, 'utf-8');
      metadata = JSON.parse(metadataContent);
    } catch {}

    // In a real implementation, you would:
    // 1. Use OAuth2 to get authenticated client
    // 2. Upload video using youtube.videos.insert
    // 3. Move file from to-post to posted folder
    // 4. Update schedule status

    // For now, simulate upload
    await simulateUpload(filePath, metadata);

    return NextResponse.json({
      success: true,
      message: 'Video uploaded successfully',
      videoId: 'simulated_video_id',
    });
  } catch (error) {
    console.error('Error uploading video:', error);
    return NextResponse.json(
      { error: 'Failed to upload video' },
      { status: 500 }
    );
  }
}

async function simulateUpload(filePath: string, metadata: any) {
  // Simulate upload delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Move file from to-post to posted folder
  const toPostFolder = process.env.TO_POST_FOLDER || '/tmp/to-post';
  const postedFolder = process.env.POSTED_FOLDER || '/tmp/posted';

  const filename = path.basename(filePath);
  const newPath = path.join(postedFolder, filename);

  // In production, actually move the file
  console.log(`Would move ${filePath} to ${newPath}`);

  // Update metadata
  const updatedMetadata = {
    ...metadata,
    uploadedAt: new Date().toISOString(),
    status: 'posted',
  };

  // Save updated metadata
  fs.writeFileSync(`${newPath}.json`, JSON.stringify(updatedMetadata, null, 2));
}

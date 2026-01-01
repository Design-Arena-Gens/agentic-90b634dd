import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export async function GET() {
  try {
    const toPostFolder = process.env.TO_POST_FOLDER || '/tmp/to-post';
    const postedFolder = process.env.POSTED_FOLDER || '/tmp/posted';

    // Ensure folders exist
    await ensureFolder(toPostFolder);
    await ensureFolder(postedFolder);

    const toPost = await getVideosFromFolder(toPostFolder, 'to_post');
    const posted = await getVideosFromFolder(postedFolder, 'posted');

    return NextResponse.json({ toPost, posted });
  } catch (error) {
    console.error('Error listing content:', error);
    return NextResponse.json(
      { error: 'Failed to list content' },
      { status: 500 }
    );
  }
}

async function ensureFolder(folderPath: string) {
  try {
    await fs.access(folderPath);
  } catch {
    await fs.mkdir(folderPath, { recursive: true });
  }
}

async function getVideosFromFolder(folderPath: string, status: string) {
  try {
    const files = await fs.readdir(folderPath);
    const videoFiles = files.filter(file =>
      /\.(mp4|mov|avi|mkv)$/i.test(file)
    );

    const videos = await Promise.all(
      videoFiles.map(async (filename) => {
        const filePath = path.join(folderPath, filename);
        const stats = await fs.stat(filePath);

        // Try to read metadata file if exists
        const metadataPath = path.join(folderPath, `${filename}.json`);
        let metadata = {};
        try {
          const metadataContent = await fs.readFile(metadataPath, 'utf-8');
          metadata = JSON.parse(metadataContent);
        } catch {}

        return {
          id: Buffer.from(filePath).toString('base64'),
          filename,
          path: filePath,
          size: stats.size,
          status,
          ...metadata,
        };
      })
    );

    return videos;
  } catch (error) {
    console.error(`Error reading folder ${folderPath}:`, error);
    return [];
  }
}

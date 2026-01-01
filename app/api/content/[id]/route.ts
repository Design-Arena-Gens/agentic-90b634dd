import { NextResponse } from 'next/server';
import fs from 'fs/promises';

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const filePath = Buffer.from(params.id, 'base64').toString('utf-8');

    // Delete video file
    await fs.unlink(filePath);

    // Delete metadata if exists
    try {
      await fs.unlink(`${filePath}.json`);
    } catch {}

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting video:', error);
    return NextResponse.json(
      { error: 'Failed to delete video' },
      { status: 500 }
    );
  }
}

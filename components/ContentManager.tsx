'use client';

import { useState, useEffect } from 'react';
import { Video, FolderOpen, CheckCircle, Clock, Upload, Trash2, Eye } from 'lucide-react';

interface VideoFile {
  id: string;
  filename: string;
  path: string;
  size: number;
  status: 'to_post' | 'posted';
  caption?: string;
  hookScore?: number;
  retentionPrediction?: number;
  thumbnailUrl?: string;
  uploadedAt?: string;
  scheduledFor?: string;
}

export default function ContentManager() {
  const [toPostVideos, setToPostVideos] = useState<VideoFile[]>([]);
  const [postedVideos, setPostedVideos] = useState<VideoFile[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<VideoFile | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchVideos();
    const interval = setInterval(fetchVideos, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchVideos = async () => {
    try {
      const response = await fetch('/api/content/list');
      if (response.ok) {
        const data = await response.json();
        setToPostVideos(data.toPost || []);
        setPostedVideos(data.posted || []);
      }
    } catch (error) {
      console.error('Error fetching videos:', error);
    }
  };

  const analyzeVideo = async (videoId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/content/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId }),
      });

      if (response.ok) {
        const data = await response.json();
        alert('Analysis complete! Check the updated details.');
        fetchVideos();
      }
    } catch (error) {
      console.error('Error analyzing video:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteVideo = async (videoId: string) => {
    if (!confirm('Are you sure you want to delete this video?')) return;

    try {
      const response = await fetch(`/api/content/${videoId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchVideos();
      }
    } catch (error) {
      console.error('Error deleting video:', error);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-3">
        <Video className="w-6 h-6 text-purple-400" />
        <span>Content Manager</span>
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* To Post */}
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <Clock className="w-5 h-5 text-yellow-400" />
            <h3 className="text-xl font-semibold text-white">To Post ({toPostVideos.length})</h3>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {toPostVideos.map((video) => (
              <div
                key={video.id}
                className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-yellow-500/20 hover:border-yellow-500/40 transition-all"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h4 className="text-white font-medium mb-1">{video.filename}</h4>
                    <p className="text-sm text-gray-400">
                      {(video.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                {video.caption && (
                  <p className="text-sm text-gray-300 mb-2 line-clamp-2">{video.caption}</p>
                )}

                {video.hookScore !== undefined && (
                  <div className="flex items-center space-x-4 mb-3 text-sm">
                    <span className="text-purple-400">
                      Hook Score: {video.hookScore}/10
                    </span>
                    {video.retentionPrediction !== undefined && (
                      <span className="text-blue-400">
                        Retention: {video.retentionPrediction}%
                      </span>
                    )}
                  </div>
                )}

                <div className="flex space-x-2">
                  <button
                    onClick={() => analyzeVideo(video.id)}
                    disabled={isLoading}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white text-sm rounded transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Analyze</span>
                  </button>
                  <button
                    onClick={() => deleteVideo(video.id)}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}

            {toPostVideos.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <FolderOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No videos to post</p>
              </div>
            )}
          </div>
        </div>

        {/* Posted */}
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <h3 className="text-xl font-semibold text-white">Posted ({postedVideos.length})</h3>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {postedVideos.map((video) => (
              <div
                key={video.id}
                className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-green-500/20 hover:border-green-500/40 transition-all"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h4 className="text-white font-medium mb-1">{video.filename}</h4>
                    {video.uploadedAt && (
                      <p className="text-sm text-gray-400">
                        Posted: {new Date(video.uploadedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>

                {video.caption && (
                  <p className="text-sm text-gray-300 mb-2 line-clamp-2">{video.caption}</p>
                )}

                {video.hookScore !== undefined && (
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="text-purple-400">
                      Hook: {video.hookScore}/10
                    </span>
                    {video.retentionPrediction !== undefined && (
                      <span className="text-blue-400">
                        Retention: {video.retentionPrediction}%
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}

            {postedVideos.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <FolderOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No posted videos yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <p className="text-sm text-blue-300">
          <strong>Note:</strong> Add videos to your configured "To Post" folder, and they will automatically appear here for analysis and scheduling.
        </p>
      </div>
    </div>
  );
}

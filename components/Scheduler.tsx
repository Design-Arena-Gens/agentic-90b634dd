'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, Upload, PlayCircle } from 'lucide-react';

interface ScheduledVideo {
  id: string;
  filename: string;
  scheduledFor: string;
  status: 'scheduled' | 'uploading' | 'completed' | 'failed';
  error?: string;
}

export default function Scheduler() {
  const [scheduledVideos, setScheduledVideos] = useState<ScheduledVideo[]>([]);
  const [toPostVideos, setToPostVideos] = useState<any[]>([]);
  const [selectedVideo, setSelectedVideo] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchSchedule();
    fetchToPostVideos();
    const interval = setInterval(fetchSchedule, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchSchedule = async () => {
    try {
      const response = await fetch('/api/scheduler/list');
      if (response.ok) {
        const data = await response.json();
        setScheduledVideos(data.scheduled || []);
      }
    } catch (error) {
      console.error('Error fetching schedule:', error);
    }
  };

  const fetchToPostVideos = async () => {
    try {
      const response = await fetch('/api/content/list');
      if (response.ok) {
        const data = await response.json();
        setToPostVideos(data.toPost || []);
      }
    } catch (error) {
      console.error('Error fetching videos:', error);
    }
  };

  const scheduleVideo = async () => {
    if (!selectedVideo || !scheduledDate || !scheduledTime) {
      alert('Please select a video and schedule time');
      return;
    }

    setIsLoading(true);
    try {
      const scheduledFor = `${scheduledDate}T${scheduledTime}:00`;
      const response = await fetch('/api/scheduler/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: selectedVideo,
          scheduledFor,
        }),
      });

      if (response.ok) {
        alert('Video scheduled successfully!');
        setSelectedVideo('');
        setScheduledDate('');
        setScheduledTime('');
        fetchSchedule();
        fetchToPostVideos();
      }
    } catch (error) {
      console.error('Error scheduling video:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const uploadNow = async (videoId: string) => {
    if (!confirm('Upload this video to YouTube now?')) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/youtube/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId }),
      });

      if (response.ok) {
        alert('Upload started! This may take a few minutes.');
        fetchSchedule();
      } else {
        const error = await response.json();
        alert(`Upload failed: ${error.message}`);
      }
    } catch (error) {
      console.error('Error uploading video:', error);
      alert('Upload failed');
    } finally {
      setIsLoading(false);
    }
  };

  const cancelSchedule = async (scheduleId: string) => {
    if (!confirm('Cancel this scheduled upload?')) return;

    try {
      const response = await fetch(`/api/scheduler/${scheduleId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchSchedule();
      }
    } catch (error) {
      console.error('Error canceling schedule:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'text-blue-400 bg-blue-500/20';
      case 'uploading':
        return 'text-yellow-400 bg-yellow-500/20';
      case 'completed':
        return 'text-green-400 bg-green-500/20';
      case 'failed':
        return 'text-red-400 bg-red-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-3">
        <Calendar className="w-6 h-6 text-purple-400" />
        <span>Schedule & Upload</span>
      </h2>

      {/* Schedule New Video */}
      <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6 border border-purple-500/20 mb-6">
        <h3 className="text-lg font-semibold text-white mb-4">Schedule New Video</h3>

        <div className="grid md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm text-gray-300 mb-2">Select Video</label>
            <select
              value={selectedVideo}
              onChange={(e) => setSelectedVideo(e.target.value)}
              className="w-full px-4 py-2 bg-black/30 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
            >
              <option value="">Choose a video...</option>
              {toPostVideos.map((video) => (
                <option key={video.id} value={video.id}>
                  {video.filename}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Date</label>
            <input
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-2 bg-black/30 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Time</label>
            <input
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="w-full px-4 py-2 bg-black/30 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        <button
          onClick={scheduleVideo}
          disabled={isLoading || !selectedVideo || !scheduledDate || !scheduledTime}
          className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white rounded-lg transition-colors flex items-center justify-center space-x-2"
        >
          <Clock className="w-5 h-5" />
          <span>Schedule Upload</span>
        </button>
      </div>

      {/* Scheduled Videos */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-4">Scheduled Uploads</h3>

        <div className="space-y-3">
          {scheduledVideos.map((video) => (
            <div
              key={video.id}
              className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-purple-500/20"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="text-white font-medium">{video.filename}</h4>
                    <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(video.status)}`}>
                      {video.status}
                    </span>
                  </div>

                  <p className="text-sm text-gray-400">
                    Scheduled for: {new Date(video.scheduledFor).toLocaleString()}
                  </p>

                  {video.error && (
                    <p className="text-sm text-red-400 mt-1">Error: {video.error}</p>
                  )}
                </div>

                <div className="flex space-x-2">
                  {video.status === 'scheduled' && (
                    <>
                      <button
                        onClick={() => uploadNow(video.id)}
                        disabled={isLoading}
                        className="px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white text-sm rounded transition-colors flex items-center space-x-1"
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>Upload Now</span>
                      </button>
                      <button
                        onClick={() => cancelSchedule(video.id)}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}

          {scheduledVideos.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No scheduled videos</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
        <p className="text-sm text-yellow-300">
          <strong>Important:</strong> Scheduled uploads only work while your laptop is online. The app checks every minute for pending uploads.
        </p>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Eye, ThumbsUp, MessageSquare, Clock } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface VideoAnalytics {
  videoId: string;
  title: string;
  views: number;
  likes: number;
  comments: number;
  avgViewDuration: number;
  retentionRate: number;
  publishedAt: string;
  insights: string[];
  dropOffPoints: number[];
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState<VideoAnalytics[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<VideoAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [channelInsights, setChannelInsights] = useState<any>(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/analytics/videos');
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data.videos || []);
        setChannelInsights(data.channelInsights);
        if (data.videos && data.videos.length > 0) {
          setSelectedVideo(data.videos[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshAnalytics = async (videoId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/analytics/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId }),
      });

      if (response.ok) {
        fetchAnalytics();
      }
    } catch (error) {
      console.error('Error refreshing analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const performanceData = analytics.slice(0, 10).map(video => ({
    name: video.title.substring(0, 20) + '...',
    views: video.views,
    retention: video.retentionRate,
    engagement: ((video.likes + video.comments) / video.views * 100) || 0,
  }));

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-3">
        <BarChart3 className="w-6 h-6 text-purple-400" />
        <span>Analytics & Insights</span>
      </h2>

      {isLoading && analytics.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
        </div>
      ) : (
        <>
          {/* Channel Overview */}
          {channelInsights && (
            <div className="grid md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-sm rounded-lg p-4 border border-blue-500/30">
                <div className="flex items-center space-x-3 mb-2">
                  <Eye className="w-5 h-5 text-blue-400" />
                  <span className="text-sm text-gray-300">Total Views</span>
                </div>
                <p className="text-2xl font-bold text-white">
                  {channelInsights.totalViews?.toLocaleString() || '0'}
                </p>
              </div>

              <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 backdrop-blur-sm rounded-lg p-4 border border-green-500/30">
                <div className="flex items-center space-x-3 mb-2">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                  <span className="text-sm text-gray-300">Avg Retention</span>
                </div>
                <p className="text-2xl font-bold text-white">
                  {channelInsights.avgRetention?.toFixed(1) || '0'}%
                </p>
              </div>

              <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 backdrop-blur-sm rounded-lg p-4 border border-purple-500/30">
                <div className="flex items-center space-x-3 mb-2">
                  <ThumbsUp className="w-5 h-5 text-purple-400" />
                  <span className="text-sm text-gray-300">Total Likes</span>
                </div>
                <p className="text-2xl font-bold text-white">
                  {channelInsights.totalLikes?.toLocaleString() || '0'}
                </p>
              </div>

              <div className="bg-gradient-to-br from-pink-500/20 to-pink-600/20 backdrop-blur-sm rounded-lg p-4 border border-pink-500/30">
                <div className="flex items-center space-x-3 mb-2">
                  <MessageSquare className="w-5 h-5 text-pink-400" />
                  <span className="text-sm text-gray-300">Total Comments</span>
                </div>
                <p className="text-2xl font-bold text-white">
                  {channelInsights.totalComments?.toLocaleString() || '0'}
                </p>
              </div>
            </div>
          )}

          {/* Performance Chart */}
          {performanceData.length > 0 && (
            <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6 border border-purple-500/20 mb-6">
              <h3 className="text-lg font-semibold text-white mb-4">Video Performance</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="views" fill="#8B5CF6" name="Views" />
                  <Bar dataKey="retention" fill="#10B981" name="Retention %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Video List */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <h3 className="text-lg font-semibold text-white mb-4">Recent Videos</h3>
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {analytics.map((video) => (
                  <button
                    key={video.videoId}
                    onClick={() => setSelectedVideo(video)}
                    className={`w-full text-left p-4 rounded-lg transition-all ${
                      selectedVideo?.videoId === video.videoId
                        ? 'bg-purple-600/30 border border-purple-500'
                        : 'bg-white/5 border border-transparent hover:border-purple-500/30'
                    }`}
                  >
                    <h4 className="text-white font-medium mb-2 line-clamp-2">{video.title}</h4>
                    <div className="flex items-center space-x-4 text-sm text-gray-400">
                      <span className="flex items-center space-x-1">
                        <Eye className="w-4 h-4" />
                        <span>{video.views.toLocaleString()}</span>
                      </span>
                      <span className="text-green-400">{video.retentionRate.toFixed(1)}%</span>
                    </div>
                  </button>
                ))}

                {analytics.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No analytics data yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Video Details */}
            {selectedVideo && (
              <div className="md:col-span-2">
                <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6 border border-purple-500/20">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-2">{selectedVideo.title}</h3>
                      <p className="text-sm text-gray-400">
                        Published: {new Date(selectedVideo.publishedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => refreshAnalytics(selectedVideo.videoId)}
                      disabled={isLoading}
                      className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white text-sm rounded transition-colors"
                    >
                      Refresh
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-black/30 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <Eye className="w-5 h-5 text-blue-400" />
                        <span className="text-sm text-gray-300">Views</span>
                      </div>
                      <p className="text-2xl font-bold text-white">{selectedVideo.views.toLocaleString()}</p>
                    </div>

                    <div className="bg-black/30 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <TrendingUp className="w-5 h-5 text-green-400" />
                        <span className="text-sm text-gray-300">Retention</span>
                      </div>
                      <p className="text-2xl font-bold text-white">{selectedVideo.retentionRate.toFixed(1)}%</p>
                    </div>

                    <div className="bg-black/30 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <ThumbsUp className="w-5 h-5 text-purple-400" />
                        <span className="text-sm text-gray-300">Likes</span>
                      </div>
                      <p className="text-2xl font-bold text-white">{selectedVideo.likes.toLocaleString()}</p>
                    </div>

                    <div className="bg-black/30 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <MessageSquare className="w-5 h-5 text-pink-400" />
                        <span className="text-sm text-gray-300">Comments</span>
                      </div>
                      <p className="text-2xl font-bold text-white">{selectedVideo.comments.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* AI Insights */}
                  {selectedVideo.insights && selectedVideo.insights.length > 0 && (
                    <div className="mt-6">
                      <h4 className="text-lg font-semibold text-white mb-3">AI Insights</h4>
                      <div className="space-y-2">
                        {selectedVideo.insights.map((insight, index) => (
                          <div
                            key={index}
                            className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-lg p-3"
                          >
                            <p className="text-gray-300 text-sm">{insight}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

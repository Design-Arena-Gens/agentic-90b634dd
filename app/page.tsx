'use client';

import { useState, useEffect } from 'react';
import TopicRecommendations from '@/components/TopicRecommendations';
import ContentManager from '@/components/ContentManager';
import Scheduler from '@/components/Scheduler';
import Analytics from '@/components/Analytics';
import { Video, TrendingUp, Calendar, BarChart3, Settings } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('recommendations');
  const [channelData, setChannelData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchChannelData();
  }, []);

  const fetchChannelData = async () => {
    try {
      const response = await fetch('/api/channel/stats');
      if (response.ok) {
        const data = await response.json();
        setChannelData(data);
      }
    } catch (error) {
      console.error('Error fetching channel data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'recommendations', label: 'Topic Recommendations', icon: TrendingUp },
    { id: 'content', label: 'Content Manager', icon: Video },
    { id: 'scheduler', label: 'Schedule & Upload', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <nav className="bg-black/30 backdrop-blur-lg border-b border-purple-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Video className="w-8 h-8 text-purple-400" />
              <h1 className="text-2xl font-bold text-white">
                YouTube Shorts AI Copilot
              </h1>
            </div>
            {channelData && (
              <div className="flex items-center space-x-4 text-sm text-gray-300">
                <span>{channelData.channelName || 'Connected'}</span>
                <span className="text-purple-400">
                  {channelData.subscriberCount?.toLocaleString() || '0'} subs
                </span>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex space-x-2 mb-6 bg-black/30 backdrop-blur-lg rounded-lg p-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-lg transition-all ${
                  activeTab === tab.id
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/50'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="bg-black/30 backdrop-blur-lg rounded-xl border border-purple-500/20 shadow-2xl">
          {isLoading ? (
            <div className="flex items-center justify-center h-96">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
            </div>
          ) : (
            <>
              {activeTab === 'recommendations' && <TopicRecommendations />}
              {activeTab === 'content' && <ContentManager />}
              {activeTab === 'scheduler' && <Scheduler />}
              {activeTab === 'analytics' && <Analytics />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

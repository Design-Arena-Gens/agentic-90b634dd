'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, Sparkles, RefreshCw, ExternalLink } from 'lucide-react';

interface TopicRecommendation {
  topic: string;
  score: number;
  trending: boolean;
  reason: string;
  keywords: string[];
  estimatedViews: string;
}

export default function TopicRecommendations() {
  const [recommendations, setRecommendations] = useState<TopicRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/recommendations/topics');
      if (response.ok) {
        const data = await response.json();
        setRecommendations(data.recommendations || []);
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateContent = async (topic: string) => {
    try {
      const response = await fetch('/api/content/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });

      if (response.ok) {
        alert('Content generation started! Check Content Manager tab.');
      }
    } catch (error) {
      console.error('Error generating content:', error);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Sparkles className="w-6 h-6 text-purple-400" />
          <h2 className="text-2xl font-bold text-white">AI-Powered Topic Recommendations</h2>
        </div>
        <button
          onClick={fetchRecommendations}
          disabled={isLoading}
          className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white rounded-lg transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {isLoading && recommendations.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Analyzing trends and channel metrics...</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {recommendations.map((rec, index) => (
            <div
              key={index}
              className="bg-white/5 backdrop-blur-sm rounded-lg p-6 border border-purple-500/20 hover:border-purple-500/40 transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-xl font-semibold text-white">{rec.topic}</h3>
                    {rec.trending && (
                      <span className="flex items-center space-x-1 px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm">
                        <TrendingUp className="w-4 h-4" />
                        <span>Trending</span>
                      </span>
                    )}
                    <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm font-medium">
                      Score: {rec.score}/100
                    </span>
                  </div>

                  <p className="text-gray-300 mb-4">{rec.reason}</p>

                  <div className="flex items-center space-x-4 mb-3">
                    <div className="text-sm text-gray-400">
                      Estimated Views: <span className="text-purple-400 font-medium">{rec.estimatedViews}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {rec.keywords.map((keyword, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm"
                      >
                        #{keyword}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => generateContent(rec.topic)}
                  className="ml-4 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg transition-all shadow-lg hover:shadow-purple-500/50"
                >
                  Create Short
                </button>
              </div>
            </div>
          ))}

          {recommendations.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <Sparkles className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No recommendations yet. Click Refresh to generate topics!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';

interface Stats {
  total: number;
  byCategory: Record<string, number>;
  bySentiment: Record<string, number>;
  byPriority: Record<string, number>;
  uncategorized: number;
}

export default function StatsCards() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/feedback?limit=1000');
      const data = await response.json();

      if (data.success) {
        const feedbacks = data.feedbacks;
        const stats: Stats = {
          total: feedbacks.length,
          byCategory: {},
          bySentiment: {},
          byPriority: {},
          uncategorized: 0,
        };

        feedbacks.forEach((feedback: any) => {
          // Category stats
          if (feedback.category) {
            stats.byCategory[feedback.category] =
              (stats.byCategory[feedback.category] || 0) + 1;
          } else {
            stats.uncategorized++;
          }

          // Sentiment stats
          if (feedback.sentiment) {
            stats.bySentiment[feedback.sentiment] =
              (stats.bySentiment[feedback.sentiment] || 0) + 1;
          }

          // Priority stats
          if (feedback.priority) {
            stats.byPriority[feedback.priority] =
              (stats.byPriority[feedback.priority] || 0) + 1;
          }
        });

        setStats(stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Total Feedback */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-600">Total Feedback</h3>
        <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
        {stats.uncategorized > 0 && (
          <p className="text-sm text-orange-600 mt-2">
            {stats.uncategorized} uncategorized
          </p>
        )}
      </div>

      {/* By Category */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-600 mb-3">By Category</h3>
        <div className="space-y-2">
          {Object.entries(stats.byCategory).map(([category, count]) => (
            <div key={category} className="flex justify-between items-center">
              <span className="text-sm capitalize">{category}</span>
              <span className="text-sm font-semibold">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* By Sentiment */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-600 mb-3">By Sentiment</h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-green-600">😊 Positive</span>
            <span className="text-sm font-semibold">
              {stats.bySentiment.positive || 0}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">😐 Neutral</span>
            <span className="text-sm font-semibold">
              {stats.bySentiment.neutral || 0}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-red-600">😞 Negative</span>
            <span className="text-sm font-semibold">
              {stats.bySentiment.negative || 0}
            </span>
          </div>
        </div>
      </div>

      {/* By Priority */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-600 mb-3">By Priority</h3>
        <div className="space-y-2">
          {['critical', 'high', 'medium', 'low'].map((priority) => (
            <div key={priority} className="flex justify-between items-center">
              <span className={`text-sm capitalize ${
                priority === 'critical' ? 'text-red-600 font-semibold' :
                priority === 'high' ? 'text-orange-600' :
                priority === 'medium' ? 'text-yellow-600' :
                'text-green-600'
              }`}>
                {priority}
              </span>
              <span className="text-sm font-semibold">
                {stats.byPriority[priority] || 0}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

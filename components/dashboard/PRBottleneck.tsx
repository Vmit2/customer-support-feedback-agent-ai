'use client';

import { useEffect, useState } from 'react';

interface PRMetric {
  id: string;
  pr_number: number;
  title: string;
  author: string;
  status: string;
  opened_at: string;
  review_time_hours: number | null;
  is_bottleneck: boolean;
}

export default function PRBottleneck() {
  const [prs, setPRs] = useState<PRMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [bottleneckThreshold, setBottleneckThreshold] = useState(24); // hours

  useEffect(() => {
    fetchPRMetrics();
  }, []);

  const fetchPRMetrics = async () => {
    try {
      const response = await fetch('/api/metrics/pr');
      const data = await response.json();

      if (data.success) {
        setPRs(data.prs);
      }
    } catch (error) {
      console.error('Error fetching PR metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateHoursOpen = (openedAt: string) => {
    const opened = new Date(openedAt);
    const now = new Date();
    const diffMs = now.getTime() - opened.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60));
  };

  const openPRs = prs.filter((pr) => pr.status === 'open');
  const bottlenecks = openPRs.filter(
    (pr) => calculateHoursOpen(pr.opened_at) > bottleneckThreshold
  );

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="h-20 bg-gray-200 rounded"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">PR Bottleneck Alert</h2>
        <div className="text-sm text-gray-600">
          Threshold: {bottleneckThreshold}h
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-blue-600">{openPRs.length}</div>
          <div className="text-sm text-gray-600">Open PRs</div>
        </div>
        <div className="bg-red-50 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-red-600">{bottlenecks.length}</div>
          <div className="text-sm text-gray-600">Bottlenecks</div>
        </div>
        <div className="bg-green-50 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-green-600">
            {openPRs.length - bottlenecks.length}
          </div>
          <div className="text-sm text-gray-600">On Track</div>
        </div>
      </div>

      {/* Bottleneck List */}
      {bottlenecks.length > 0 ? (
        <div className="space-y-3">
          <h3 className="font-medium text-red-600">⚠️ PRs Requiring Attention</h3>
          {bottlenecks.map((pr) => {
            const hoursOpen = calculateHoursOpen(pr.opened_at);
            return (
              <div
                key={pr.id}
                className="border-l-4 border-red-500 bg-red-50 rounded-r-lg p-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-sm">
                      PR #{pr.pr_number}: {pr.title}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      Author: {pr.author} • Opened {hoursOpen}h ago
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-red-600 ml-4">
                    {hoursOpen}h
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">✅</div>
          <div className="text-sm text-gray-600">
            No PR bottlenecks detected. All PRs are being reviewed in a timely manner.
          </div>
        </div>
      )}

      {/* Recent PRs */}
      {openPRs.length > 0 && bottlenecks.length < openPRs.length && (
        <div className="mt-6 pt-4 border-t">
          <h3 className="font-medium text-gray-700 mb-3">Recent Open PRs</h3>
          <div className="space-y-2">
            {openPRs
              .filter((pr) => !bottlenecks.includes(pr))
              .slice(0, 3)
              .map((pr) => {
                const hoursOpen = calculateHoursOpen(pr.opened_at);
                return (
                  <div
                    key={pr.id}
                    className="flex items-center justify-between text-sm p-2 hover:bg-gray-50 rounded"
                  >
                    <div className="flex-1 truncate">
                      <span className="font-medium">PR #{pr.pr_number}:</span>{' '}
                      {pr.title}
                    </div>
                    <div className="text-xs text-gray-500 ml-4">{hoursOpen}h</div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}

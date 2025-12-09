'use client';

import { useEffect, useState } from 'react';

interface SprintMetrics {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  blockedTasks: number;
  openBugs: number;
  criticalIssues: number;
  prVelocity: number;
  teamUtilization: number;
  healthScore: number;
}

export default function SprintHealth() {
  const [metrics, setMetrics] = useState<SprintMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSprintMetrics();
  }, []);

  const fetchSprintMetrics = async () => {
    try {
      const response = await fetch('/api/metrics/sprint');
      const data = await response.json();

      if (data.success) {
        setMetrics(data.metrics);
      }
    } catch (error) {
      console.error('Error fetching sprint metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getHealthStatus = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Attention';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="h-32 bg-gray-200 rounded"></div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Sprint Health Meter</h2>
        <div className="text-center py-8 text-gray-500">
          No sprint data available
        </div>
      </div>
    );
  }

  const completionRate = metrics.totalTasks > 0
    ? (metrics.completedTasks / metrics.totalTasks) * 100
    : 0;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Sprint Health Meter</h2>

      {/* Health Score */}
      <div className="text-center mb-6">
        <div className={`text-6xl font-bold ${getHealthColor(metrics.healthScore)}`}>
          {metrics.healthScore}
        </div>
        <div className="text-lg font-medium text-gray-600 mt-2">
          {getHealthStatus(metrics.healthScore)}
        </div>
      </div>

      {/* Progress Ring */}
      <div className="flex justify-center mb-6">
        <div className="relative w-32 h-32">
          <svg className="transform -rotate-90 w-32 h-32">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-gray-200"
            />
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 56}`}
              strokeDashoffset={`${2 * Math.PI * 56 * (1 - metrics.healthScore / 100)}`}
              className={getHealthColor(metrics.healthScore)}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold">{metrics.healthScore}%</span>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-blue-50 rounded-lg p-3">
          <div className="text-sm text-gray-600">Task Completion</div>
          <div className="text-2xl font-bold text-blue-600">
            {completionRate.toFixed(0)}%
          </div>
          <div className="text-xs text-gray-500">
            {metrics.completedTasks} / {metrics.totalTasks}
          </div>
        </div>

        <div className="bg-purple-50 rounded-lg p-3">
          <div className="text-sm text-gray-600">In Progress</div>
          <div className="text-2xl font-bold text-purple-600">
            {metrics.inProgressTasks}
          </div>
          <div className="text-xs text-gray-500">Active tasks</div>
        </div>

        <div className="bg-red-50 rounded-lg p-3">
          <div className="text-sm text-gray-600">Open Bugs</div>
          <div className="text-2xl font-bold text-red-600">
            {metrics.openBugs}
          </div>
          <div className="text-xs text-gray-500">
            {metrics.criticalIssues} critical
          </div>
        </div>

        <div className="bg-green-50 rounded-lg p-3">
          <div className="text-sm text-gray-600">PR Velocity</div>
          <div className="text-2xl font-bold text-green-600">
            {metrics.prVelocity}
          </div>
          <div className="text-xs text-gray-500">PRs/day</div>
        </div>
      </div>

      {/* Team Utilization */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Team Utilization</span>
          <span className="text-sm font-semibold">{metrics.teamUtilization}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full ${
              metrics.teamUtilization >= 90
                ? 'bg-red-500'
                : metrics.teamUtilization >= 70
                ? 'bg-yellow-500'
                : 'bg-green-500'
            }`}
            style={{ width: `${metrics.teamUtilization}%` }}
          ></div>
        </div>
      </div>

      {/* Warnings */}
      {(metrics.criticalIssues > 0 || metrics.blockedTasks > 0) && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="text-sm font-medium text-yellow-900">⚠️ Attention Required</div>
          <ul className="mt-2 text-xs text-yellow-800 space-y-1">
            {metrics.criticalIssues > 0 && (
              <li>• {metrics.criticalIssues} critical issues need immediate attention</li>
            )}
            {metrics.blockedTasks > 0 && (
              <li>• {metrics.blockedTasks} tasks are blocked</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  capacity_hours: number;
  current_workload_hours: number;
}

export default function WorkloadBalance() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    try {
      const response = await fetch('/api/team');
      const data = await response.json();

      if (data.success) {
        setTeamMembers(data.teamMembers);
      }
    } catch (error) {
      console.error('Error fetching team members:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWorkloadPercentage = (member: TeamMember) => {
    return (member.current_workload_hours / member.capacity_hours) * 100;
  };

  const getWorkloadColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-red-500';
    if (percentage >= 80) return 'bg-orange-500';
    if (percentage >= 60) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getWorkloadStatus = (percentage: number) => {
    if (percentage >= 100) return 'Overloaded';
    if (percentage >= 80) return 'High Load';
    if (percentage >= 60) return 'Moderate';
    if (percentage >= 30) return 'Available';
    return 'Free';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  const activeMembers = teamMembers.filter((m) => m.status === 'active');

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Team Workload Balance</h2>

      {activeMembers.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No active team members found
        </div>
      ) : (
        <div className="space-y-4">
          {activeMembers.map((member) => {
            const percentage = getWorkloadPercentage(member);
            const status = getWorkloadStatus(percentage);

            return (
              <div key={member.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="font-medium">{member.name}</h3>
                    <p className="text-sm text-gray-600 capitalize">{member.role}</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-semibold ${
                      percentage >= 100 ? 'text-red-600' :
                      percentage >= 80 ? 'text-orange-600' :
                      percentage >= 60 ? 'text-yellow-600' :
                      'text-green-600'
                    }`}>
                      {status}
                    </div>
                    <div className="text-xs text-gray-500">
                      {member.current_workload_hours}h / {member.capacity_hours}h
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full ${getWorkloadColor(percentage)}`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  ></div>
                </div>

                <div className="mt-2 text-xs text-gray-600">
                  {percentage.toFixed(0)}% capacity
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Summary */}
      <div className="mt-6 pt-4 border-t">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-red-600">
              {activeMembers.filter((m) => getWorkloadPercentage(m) >= 100).length}
            </div>
            <div className="text-xs text-gray-600">Overloaded</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-orange-600">
              {activeMembers.filter((m) => {
                const p = getWorkloadPercentage(m);
                return p >= 80 && p < 100;
              }).length}
            </div>
            <div className="text-xs text-gray-600">High Load</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-yellow-600">
              {activeMembers.filter((m) => {
                const p = getWorkloadPercentage(m);
                return p >= 60 && p < 80;
              }).length}
            </div>
            <div className="text-xs text-gray-600">Moderate</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">
              {activeMembers.filter((m) => getWorkloadPercentage(m) < 60).length}
            </div>
            <div className="text-xs text-gray-600">Available</div>
          </div>
        </div>
      </div>
    </div>
  );
}

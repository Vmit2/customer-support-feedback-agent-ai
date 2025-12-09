import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    // Get tasks data
    const { data: tasks } = await supabaseAdmin.from('tasks').select('*');

    // Get feedback data for bugs
    const { data: bugs } = await supabaseAdmin
      .from('feedback')
      .select('*')
      .eq('category', 'bug')
      .neq('status', 'resolved');

    // Get PR metrics
    const { data: prs } = await supabaseAdmin
      .from('pr_metrics')
      .select('*')
      .gte('opened_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

    // Get team members
    const { data: teamMembers } = await supabaseAdmin
      .from('team_members')
      .select('*')
      .eq('status', 'active');

    // Calculate metrics
    const totalTasks = tasks?.length || 0;
    const completedTasks = tasks?.filter((t) => t.status === 'done').length || 0;
    const inProgressTasks = tasks?.filter((t) => t.status === 'in_progress').length || 0;
    const blockedTasks = 0; // Would need a blocked status in tasks
    const openBugs = bugs?.length || 0;
    const criticalIssues = bugs?.filter((b) => b.priority === 'critical').length || 0;

    // PR velocity (PRs merged in last 7 days / 7)
    const mergedPRs = prs?.filter((pr) => pr.status === 'merged').length || 0;
    const prVelocity = Number((mergedPRs / 7).toFixed(1));

    // Team utilization
    const totalCapacity = teamMembers?.reduce((sum, m) => sum + m.capacity_hours, 0) || 1;
    const totalWorkload = teamMembers?.reduce((sum, m) => sum + m.current_workload_hours, 0) || 0;
    const teamUtilization = Math.round((totalWorkload / totalCapacity) * 100);

    // Calculate health score (0-100)
    let healthScore = 100;

    // Deduct for incomplete tasks
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 100;
    healthScore -= (100 - completionRate) * 0.3;

    // Deduct for open bugs
    healthScore -= Math.min(openBugs * 2, 20);

    // Deduct for critical issues
    healthScore -= criticalIssues * 5;

    // Deduct for overutilization
    if (teamUtilization > 100) {
      healthScore -= (teamUtilization - 100) * 0.5;
    }

    // Deduct for low PR velocity
    if (prVelocity < 1) {
      healthScore -= 10;
    }

    healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));

    const metrics = {
      totalTasks,
      completedTasks,
      inProgressTasks,
      blockedTasks,
      openBugs,
      criticalIssues,
      prVelocity,
      teamUtilization,
      healthScore,
    };

    return NextResponse.json({
      success: true,
      metrics,
    });
  } catch (error: any) {
    console.error('Error calculating sprint metrics:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

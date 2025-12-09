import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { generateTaskFromFeedback, shouldAutoCreateTask, assignTaskToTeamMember } from '@/lib/utils/task-automation';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const assignedTo = searchParams.get('assignedTo');

    let query = supabaseAdmin
      .from('tasks')
      .select('*, feedback:feedback_id(*), team_member:assigned_to(*)')
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }
    if (priority) {
      query = query.eq('priority', priority);
    }
    if (assignedTo) {
      query = query.eq('assigned_to', assignedTo);
    }

    const { data: tasks, error } = await query;

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      tasks,
    });
  } catch (error: any) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { feedbackId, autoAssign = true } = body;

    // Get feedback
    const { data: feedback, error: feedbackError } = await supabaseAdmin
      .from('feedback')
      .select('*')
      .eq('id', feedbackId)
      .single();

    if (feedbackError || !feedback) {
      return NextResponse.json(
        { success: false, error: 'Feedback not found' },
        { status: 404 }
      );
    }

    // Generate task from feedback
    const taskSuggestion = await generateTaskFromFeedback(feedback);

    // Get team members for assignment
    let assignedTo = null;
    if (autoAssign) {
      const { data: teamMembers } = await supabaseAdmin
        .from('team_members')
        .select('*')
        .eq('status', 'active');

      if (teamMembers && teamMembers.length > 0) {
        assignedTo = await assignTaskToTeamMember(
          taskSuggestion.type,
          taskSuggestion.priority,
          teamMembers
        );
      }
    }

    // Create task
    const { data: task, error: taskError } = await supabaseAdmin
      .from('tasks')
      .insert({
        feedback_id: feedbackId,
        title: taskSuggestion.title,
        description: taskSuggestion.description,
        type: taskSuggestion.type,
        priority: taskSuggestion.priority,
        status: 'backlog',
        assigned_to: assignedTo,
        estimated_hours: taskSuggestion.estimated_hours,
      })
      .select()
      .single();

    if (taskError) {
      throw taskError;
    }

    // Update feedback status
    await supabaseAdmin
      .from('feedback')
      .update({ status: 'task_created' })
      .eq('id', feedbackId);

    // Update team member workload if assigned
    if (assignedTo) {
      const { data: teamMember } = await supabaseAdmin
        .from('team_members')
        .select('current_workload_hours')
        .eq('id', assignedTo)
        .single();

      if (teamMember) {
        await supabaseAdmin
          .from('team_members')
          .update({
            current_workload_hours:
              teamMember.current_workload_hours + taskSuggestion.estimated_hours,
          })
          .eq('id', assignedTo);
      }
    }

    return NextResponse.json({
      success: true,
      task,
    });
  } catch (error: any) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { taskId, status, assignedTo, actualHours } = body;

    const updates: any = {};
    if (status) updates.status = status;
    if (assignedTo !== undefined) updates.assigned_to = assignedTo;
    if (actualHours !== undefined) updates.actual_hours = actualHours;

    const { data: task, error } = await supabaseAdmin
      .from('tasks')
      .update(updates)
      .eq('id', taskId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      task,
    });
  } catch (error: any) {
    console.error('Error updating task:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { shouldAutoCreateTask, generateTaskFromFeedback, assignTaskToTeamMember } from '@/lib/utils/task-automation';

export async function POST(request: NextRequest) {
  try {
    // Get all categorized feedback that doesn't have tasks yet
    const { data: feedbacks, error } = await supabaseAdmin
      .from('feedback')
      .select('*')
      .eq('status', 'categorized')
      .not('category', 'is', null);

    if (error) {
      throw error;
    }

    if (!feedbacks || feedbacks.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No feedback found for auto task creation',
        created: 0,
      });
    }

    // Get team members
    const { data: teamMembers } = await supabaseAdmin
      .from('team_members')
      .select('*')
      .eq('status', 'active');

    const createdTasks = [];

    for (const feedback of feedbacks) {
      // Check if task should be auto-created
      if (shouldAutoCreateTask(feedback)) {
        try {
          // Generate task
          const taskSuggestion = await generateTaskFromFeedback(feedback);

          // Assign to team member
          let assignedTo = null;
          if (teamMembers && teamMembers.length > 0) {
            assignedTo = await assignTaskToTeamMember(
              taskSuggestion.type,
              taskSuggestion.priority,
              teamMembers
            );
          }

          // Create task
          const { data: task, error: taskError } = await supabaseAdmin
            .from('tasks')
            .insert({
              feedback_id: feedback.id,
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

          if (!taskError && task) {
            createdTasks.push(task);

            // Update feedback status
            await supabaseAdmin
              .from('feedback')
              .update({ status: 'task_created' })
              .eq('id', feedback.id);

            // Update team member workload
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
          }
        } catch (err) {
          console.error(`Error creating task for feedback ${feedback.id}:`, err);
        }
      }
    }

    return NextResponse.json({
      success: true,
      created: createdTasks.length,
      tasks: createdTasks,
    });
  } catch (error: any) {
    console.error('Error in auto task creation:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

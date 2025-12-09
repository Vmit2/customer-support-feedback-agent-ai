import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import {
  createJiraIssue,
  createNotionPage,
  createGitHubIssue,
  createTrelloCard,
  createAsanaTask,
  sendZapierWebhook,
} from '@/lib/integrations/external';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { taskId, platform } = body;

    if (!taskId || !platform) {
      return NextResponse.json(
        { success: false, error: 'taskId and platform are required' },
        { status: 400 }
      );
    }

    // Get task details
    const { data: task, error } = await supabaseAdmin
      .from('tasks')
      .select('*')
      .eq('id', taskId)
      .single();

    if (error || !task) {
      return NextResponse.json(
        { success: false, error: 'Task not found' },
        { status: 404 }
      );
    }

    let result;

    switch (platform) {
      case 'jira':
        result = await createJiraIssue({
          title: task.title,
          description: task.description || '',
          type: task.type,
          priority: task.priority,
        });
        if (result.success) {
          await supabaseAdmin
            .from('tasks')
            .update({
              external_id: result.issueKey,
              external_system: 'jira',
            })
            .eq('id', taskId);
        }
        break;

      case 'notion':
        result = await createNotionPage({
          title: task.title,
          description: task.description || '',
          priority: task.priority,
          status: task.status,
        });
        if (result.success) {
          await supabaseAdmin
            .from('tasks')
            .update({
              external_id: result.pageId,
              external_system: 'notion',
            })
            .eq('id', taskId);
        }
        break;

      case 'github':
        const labels = [task.type, task.priority];
        result = await createGitHubIssue({
          title: task.title,
          description: task.description || '',
          labels,
        });
        if (result.success) {
          await supabaseAdmin
            .from('tasks')
            .update({
              external_id: result.issueNumber?.toString(),
              external_system: 'github',
            })
            .eq('id', taskId);
        }
        break;

      case 'trello':
        result = await createTrelloCard({
          title: task.title,
          description: task.description || '',
          listId: body.listId || '',
        });
        if (result.success) {
          await supabaseAdmin
            .from('tasks')
            .update({
              external_id: result.cardId,
              external_system: 'trello',
            })
            .eq('id', taskId);
        }
        break;

      case 'asana':
        result = await createAsanaTask({
          title: task.title,
          description: task.description || '',
          projectId: body.projectId || process.env.ASANA_WORKSPACE_ID || '',
        });
        if (result.success) {
          await supabaseAdmin
            .from('tasks')
            .update({
              external_id: result.taskId,
              external_system: 'asana',
            })
            .eq('id', taskId);
        }
        break;

      case 'zapier':
        result = await sendZapierWebhook({
          task,
          action: 'task_created',
          timestamp: new Date().toISOString(),
        });
        break;

      default:
        return NextResponse.json(
          { success: false, error: 'Unsupported platform' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: result.success,
      result,
      platform,
    });
  } catch (error: any) {
    console.error('Error with external integration:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

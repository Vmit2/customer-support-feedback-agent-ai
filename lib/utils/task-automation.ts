import { openai } from '@/lib/openai/client';

interface Feedback {
  id: string;
  content: string;
  subject: string | null;
  category: string | null;
  priority: string | null;
  sentiment: string | null;
}

interface TaskSuggestion {
  title: string;
  description: string;
  type: 'bug' | 'feature' | 'improvement' | 'investigation';
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimated_hours: number;
}

export async function generateTaskFromFeedback(feedback: Feedback): Promise<TaskSuggestion> {
  const fullText = feedback.subject
    ? `Subject: ${feedback.subject}\n\n${feedback.content}`
    : feedback.content;

  const prompt = `Based on the following customer feedback, generate a task for the development team.

Feedback:
${fullText}

Context:
- Category: ${feedback.category || 'unknown'}
- Priority: ${feedback.priority || 'unknown'}
- Sentiment: ${feedback.sentiment || 'unknown'}

Generate a task with:
- title: Clear, actionable task title
- description: Detailed description of what needs to be done
- type: bug, feature, improvement, or investigation
- priority: low, medium, high, or critical
- estimated_hours: Estimated time to complete (in hours)

Respond in JSON format:
{
  "title": "task title",
  "description": "detailed description",
  "type": "bug|feature|improvement|investigation",
  "priority": "low|medium|high|critical",
  "estimated_hours": number
}`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert project manager who creates clear, actionable tasks from customer feedback.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return result as TaskSuggestion;
  } catch (error) {
    console.error('Error generating task:', error);
    throw error;
  }
}

export function shouldAutoCreateTask(feedback: Feedback): boolean {
  // Auto-create tasks for critical or high priority bugs and complaints
  if (feedback.priority === 'critical') {
    return true;
  }

  if (feedback.priority === 'high' && (feedback.category === 'bug' || feedback.category === 'complaint')) {
    return true;
  }

  // Auto-create for very negative sentiment bugs
  if (feedback.category === 'bug' && feedback.sentiment === 'negative') {
    return true;
  }

  return false;
}

export function determineTaskPriority(
  feedbackPriority: string | null,
  category: string | null,
  sentiment: string | null
): 'low' | 'medium' | 'high' | 'critical' {
  // If feedback has explicit priority, use it
  if (feedbackPriority === 'critical') return 'critical';
  if (feedbackPriority === 'high') return 'high';

  // Critical bugs always get high priority
  if (category === 'bug' && feedbackPriority === 'critical') {
    return 'critical';
  }

  // Bugs with negative sentiment get higher priority
  if (category === 'bug' && sentiment === 'negative') {
    return 'high';
  }

  // Complaints with high priority
  if (category === 'complaint' && feedbackPriority === 'high') {
    return 'high';
  }

  // Features and improvements get medium by default
  if (category === 'feature') {
    return 'medium';
  }

  // Default to medium
  return feedbackPriority as any || 'medium';
}

export async function assignTaskToTeamMember(
  taskType: string,
  priority: string,
  teamMembers: any[]
): Promise<string | null> {
  // Filter active team members
  const activeMembers = teamMembers.filter((m) => m.status === 'active');

  if (activeMembers.length === 0) {
    return null;
  }

  // For critical tasks, assign to least loaded developer
  if (priority === 'critical') {
    const developers = activeMembers.filter((m) => m.role === 'developer');
    if (developers.length > 0) {
      const leastLoaded = developers.reduce((prev, curr) =>
        prev.current_workload_hours < curr.current_workload_hours ? prev : curr
      );
      return leastLoaded.id;
    }
  }

  // For bugs, prefer developers or QA
  if (taskType === 'bug') {
    const suitable = activeMembers.filter(
      (m) => m.role === 'developer' || m.role === 'qa'
    );
    if (suitable.length > 0) {
      const leastLoaded = suitable.reduce((prev, curr) =>
        prev.current_workload_hours < curr.current_workload_hours ? prev : curr
      );
      return leastLoaded.id;
    }
  }

  // For features, prefer developers
  if (taskType === 'feature') {
    const developers = activeMembers.filter((m) => m.role === 'developer');
    if (developers.length > 0) {
      const leastLoaded = developers.reduce((prev, curr) =>
        prev.current_workload_hours < curr.current_workload_hours ? prev : curr
      );
      return leastLoaded.id;
    }
  }

  // Default: assign to least loaded member
  const leastLoaded = activeMembers.reduce((prev, curr) =>
    prev.current_workload_hours < curr.current_workload_hours ? prev : curr
  );
  return leastLoaded.id;
}

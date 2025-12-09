import { openai } from '@/lib/openai/client';

interface Feedback {
  id: string;
  content: string;
  subject: string | null;
  category: string | null;
  sentiment: string | null;
  priority: string | null;
  created_at: string;
}

interface SummaryData {
  total_feedback: number;
  by_category: Record<string, number>;
  by_sentiment: Record<string, number>;
  top_themes: Array<{ theme: string; count: number; examples: string[] }>;
  critical_issues: Array<{ title: string; description: string; feedback_ids: string[] }>;
}

export function generateStatsSummary(feedbacks: Feedback[]): Omit<SummaryData, 'top_themes' | 'critical_issues'> {
  const summary = {
    total_feedback: feedbacks.length,
    by_category: {} as Record<string, number>,
    by_sentiment: {} as Record<string, number>,
  };

  feedbacks.forEach((feedback) => {
    // Count by category
    if (feedback.category) {
      summary.by_category[feedback.category] = (summary.by_category[feedback.category] || 0) + 1;
    }

    // Count by sentiment
    if (feedback.sentiment) {
      summary.by_sentiment[feedback.sentiment] = (summary.by_sentiment[feedback.sentiment] || 0) + 1;
    }
  });

  return summary;
}

export async function generateAISummary(feedbacks: Feedback[]): Promise<{
  top_themes: Array<{ theme: string; count: number; examples: string[] }>;
  critical_issues: Array<{ title: string; description: string; feedback_ids: string[] }>;
}> {
  if (feedbacks.length === 0) {
    return {
      top_themes: [],
      critical_issues: [],
    };
  }

  // Prepare feedback data for AI
  const feedbackSummaries = feedbacks.slice(0, 50).map((f) => ({
    id: f.id,
    content: f.subject ? `${f.subject}: ${f.content.substring(0, 200)}` : f.content.substring(0, 200),
    category: f.category,
    priority: f.priority,
  }));

  const prompt = `Analyze the following customer feedback and provide:

1. Top 5 themes or topics that appear most frequently
2. Critical issues that need immediate attention

Feedback data:
${JSON.stringify(feedbackSummaries, null, 2)}

Respond in JSON format:
{
  "top_themes": [
    {
      "theme": "theme name",
      "count": estimated_count,
      "examples": ["feedback_id1", "feedback_id2"]
    }
  ],
  "critical_issues": [
    {
      "title": "issue title",
      "description": "brief description",
      "feedback_ids": ["feedback_id1", "feedback_id2"]
    }
  ]
}`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at analyzing customer feedback and identifying patterns and critical issues.',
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
    return {
      top_themes: result.top_themes || [],
      critical_issues: result.critical_issues || [],
    };
  } catch (error) {
    console.error('Error generating AI summary:', error);
    return {
      top_themes: [],
      critical_issues: [],
    };
  }
}

export async function generateDailySummary(feedbacks: Feedback[]): Promise<SummaryData> {
  const stats = generateStatsSummary(feedbacks);
  const aiSummary = await generateAISummary(feedbacks);

  return {
    ...stats,
    ...aiSummary,
  };
}

export function formatSummaryText(summary: SummaryData): string {
  let text = `# Daily Feedback Summary\n\n`;
  text += `**Total Feedback:** ${summary.total_feedback}\n\n`;

  text += `## By Category\n`;
  Object.entries(summary.by_category).forEach(([category, count]) => {
    text += `- ${category}: ${count}\n`;
  });

  text += `\n## By Sentiment\n`;
  Object.entries(summary.by_sentiment).forEach(([sentiment, count]) => {
    text += `- ${sentiment}: ${count}\n`;
  });

  text += `\n## Top Themes\n`;
  summary.top_themes.forEach((theme, index) => {
    text += `${index + 1}. **${theme.theme}** (${theme.count} mentions)\n`;
  });

  text += `\n## Critical Issues\n`;
  summary.critical_issues.forEach((issue, index) => {
    text += `${index + 1}. **${issue.title}**\n`;
    text += `   ${issue.description}\n`;
  });

  return text;
}

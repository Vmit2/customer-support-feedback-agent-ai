// Jira Integration
export async function createJiraIssue(task: {
  title: string;
  description: string;
  type: string;
  priority: string;
}) {
  const jiraUrl = `https://${process.env.JIRA_DOMAIN}/rest/api/3/issue`;
  const auth = Buffer.from(
    `${process.env.JIRA_EMAIL}:${process.env.JIRA_API_TOKEN}`
  ).toString('base64');

  const issueType = task.type === 'bug' ? 'Bug' : 'Story';
  const priorityMap: Record<string, string> = {
    critical: 'Highest',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
  };

  try {
    const response = await fetch(jiraUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fields: {
          project: { key: process.env.JIRA_PROJECT_KEY || 'PROJ' },
          summary: task.title,
          description: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [{ type: 'text', text: task.description }],
              },
            ],
          },
          issuetype: { name: issueType },
          priority: { name: priorityMap[task.priority] || 'Medium' },
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Jira API error: ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, issueId: data.id, issueKey: data.key };
  } catch (error) {
    console.error('Error creating Jira issue:', error);
    return { success: false, error };
  }
}

// Notion Integration
export async function createNotionPage(task: {
  title: string;
  description: string;
  priority: string;
  status: string;
}) {
  const notionUrl = 'https://api.notion.com/v1/pages';
  const databaseId = process.env.NOTION_DATABASE_ID;

  if (!databaseId) {
    return { success: false, error: 'Notion database ID not configured' };
  }

  try {
    const response = await fetch(notionUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.NOTION_API_KEY}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2022-06-28',
      },
      body: JSON.stringify({
        parent: { database_id: databaseId },
        properties: {
          Name: {
            title: [{ text: { content: task.title } }],
          },
          Priority: {
            select: { name: task.priority },
          },
          Status: {
            select: { name: task.status },
          },
        },
        children: [
          {
            object: 'block',
            type: 'paragraph',
            paragraph: {
              rich_text: [{ type: 'text', text: { content: task.description } }],
            },
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Notion API error: ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, pageId: data.id };
  } catch (error) {
    console.error('Error creating Notion page:', error);
    return { success: false, error };
  }
}

// Zapier Webhook Integration
export async function sendZapierWebhook(data: any) {
  const webhookUrl = process.env.ZAPIER_WEBHOOK_URL;

  if (!webhookUrl) {
    return { success: false, error: 'Zapier webhook URL not configured' };
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Zapier webhook error: ${response.statusText}`);
    }

    return { success: true };
  } catch (error) {
    console.error('Error sending Zapier webhook:', error);
    return { success: false, error };
  }
}

// Trello Integration
export async function createTrelloCard(task: {
  title: string;
  description: string;
  listId: string;
}) {
  const trelloUrl = 'https://api.trello.com/1/cards';
  const key = process.env.TRELLO_API_KEY;
  const token = process.env.TRELLO_TOKEN;

  if (!key || !token) {
    return { success: false, error: 'Trello credentials not configured' };
  }

  try {
    const response = await fetch(
      `${trelloUrl}?key=${key}&token=${token}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: task.title,
          desc: task.description,
          idList: task.listId,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Trello API error: ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, cardId: data.id };
  } catch (error) {
    console.error('Error creating Trello card:', error);
    return { success: false, error };
  }
}

// GitHub Issues Integration
export async function createGitHubIssue(task: {
  title: string;
  description: string;
  labels: string[];
}) {
  const owner = process.env.GITHUB_REPO_OWNER;
  const repo = process.env.GITHUB_REPO_NAME;
  const token = process.env.GITHUB_TOKEN;

  if (!owner || !repo || !token) {
    return { success: false, error: 'GitHub credentials not configured' };
  }

  const githubUrl = `https://api.github.com/repos/${owner}/${repo}/issues`;

  try {
    const response = await fetch(githubUrl, {
      method: 'POST',
      headers: {
        'Authorization': `token ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/vnd.github.v3+json',
      },
      body: JSON.stringify({
        title: task.title,
        body: task.description,
        labels: task.labels,
      }),
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, issueNumber: data.number, issueUrl: data.html_url };
  } catch (error) {
    console.error('Error creating GitHub issue:', error);
    return { success: false, error };
  }
}

// Asana Integration
export async function createAsanaTask(task: {
  title: string;
  description: string;
  projectId: string;
}) {
  const asanaUrl = 'https://app.asana.com/api/1.0/tasks';
  const token = process.env.ASANA_ACCESS_TOKEN;

  if (!token) {
    return { success: false, error: 'Asana access token not configured' };
  }

  try {
    const response = await fetch(asanaUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        data: {
          name: task.title,
          notes: task.description,
          projects: [task.projectId],
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Asana API error: ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, taskId: data.data.gid };
  } catch (error) {
    console.error('Error creating Asana task:', error);
    return { success: false, error };
  }
}

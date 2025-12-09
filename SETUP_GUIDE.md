# Setup Guide

This guide will walk you through setting up the Customer Support Feedback Agent application.

## Prerequisites

- Node.js 18 or higher
- pnpm package manager
- Supabase account
- OpenAI API key

## Step 1: Clone and Install

\`\`\`bash
git clone https://github.com/Vmit2/customer-support-feedback-agent-ai.git
cd customer-support-feedback-agent-ai
pnpm install
\`\`\`

## Step 2: Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be ready
3. Go to Project Settings → API
4. Copy the following:
   - Project URL
   - Anon/Public key
   - Service Role key (keep this secret!)

## Step 3: Database Migration

1. In your Supabase project, go to SQL Editor
2. Open the file \`supabase/migrations/001_initial_schema.sql\` from this project
3. Copy the entire content
4. Paste it into the Supabase SQL Editor
5. Click "Run" to execute the migration
6. Verify tables were created in the Table Editor

## Step 4: OpenAI API Key

1. Go to [platform.openai.com](https://platform.openai.com)
2. Sign up or log in
3. Go to API Keys section
4. Create a new API key
5. Copy and save it securely

## Step 5: Environment Variables

1. Copy the example environment file:
\`\`\`bash
cp .env.example .env.local
\`\`\`

2. Edit \`.env.local\` and add your credentials:
\`\`\`env
# OpenAI
OPENAI_API_KEY=sk-...your_key_here

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
\`\`\`

## Step 6: Run the Application

\`\`\`bash
pnpm dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Step 7: Test Basic Functionality

1. Go to "Manual Input" tab
2. Submit a test feedback:
   - Subject: "Test Feedback"
   - Content: "The app crashes when I click the submit button"
   - Click "Submit Feedback"

3. Go back to "Dashboard" tab
4. Click "Analyze All Uncategorized"
5. Wait for analysis to complete
6. Verify the feedback is categorized and has sentiment

## Optional: Gmail Integration

### Prerequisites
- Google Cloud Console account
- Gmail API enabled

### Steps

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Gmail API
4. Create OAuth 2.0 credentials:
   - Application type: Web application
   - Authorized redirect URIs: \`http://localhost:3000/api/auth/gmail/callback\`
5. Download credentials and add to \`.env.local\`:
\`\`\`env
GMAIL_CLIENT_ID=your_client_id
GMAIL_CLIENT_SECRET=your_client_secret
GMAIL_REDIRECT_URI=http://localhost:3000/api/auth/gmail/callback
\`\`\`

6. Get refresh token:
   - Use OAuth 2.0 Playground or implement auth flow
   - Add refresh token to \`.env.local\`:
\`\`\`env
GMAIL_REFRESH_TOKEN=your_refresh_token
\`\`\`

## Optional: External Integrations

### Jira

1. Get Jira API token from your Atlassian account
2. Add to \`.env.local\`:
\`\`\`env
JIRA_API_TOKEN=your_token
JIRA_DOMAIN=your-domain.atlassian.net
JIRA_EMAIL=your_email@example.com
JIRA_PROJECT_KEY=PROJ
\`\`\`

### Notion

1. Go to [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Create new integration
3. Share your database with the integration
4. Add to \`.env.local\`:
\`\`\`env
NOTION_API_KEY=secret_...
NOTION_DATABASE_ID=your_database_id
\`\`\`

### GitHub

1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate new token with \`repo\` scope
3. Add to \`.env.local\`:
\`\`\`env
GITHUB_TOKEN=ghp_...
GITHUB_REPO_OWNER=your_username
GITHUB_REPO_NAME=your_repo
\`\`\`

### Zapier

1. Create a Zap with webhook trigger
2. Copy webhook URL
3. Add to \`.env.local\`:
\`\`\`env
ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/...
\`\`\`

## Optional: Team Members Setup

To use task assignment and workload features:

1. Add team members to the database:
\`\`\`sql
INSERT INTO team_members (name, email, role, capacity_hours)
VALUES 
  ('John Doe', 'john@example.com', 'developer', 40),
  ('Jane Smith', 'jane@example.com', 'developer', 40),
  ('Bob Johnson', 'bob@example.com', 'qa', 40);
\`\`\`

2. Or use the API:
\`\`\`bash
curl -X POST http://localhost:3000/api/team \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "role": "developer",
    "capacity_hours": 40
  }'
\`\`\`

## Troubleshooting

### Database Connection Issues
- Verify Supabase credentials are correct
- Check if Supabase project is active
- Ensure RLS policies are set correctly

### OpenAI API Errors
- Verify API key is valid
- Check OpenAI account has credits
- Ensure API key has correct permissions

### Gmail Import Not Working
- Verify OAuth credentials
- Check refresh token is valid
- Ensure Gmail API is enabled

### Build Errors
- Clear \`.next\` folder: \`rm -rf .next\`
- Reinstall dependencies: \`rm -rf node_modules && pnpm install\`
- Check Node.js version: \`node --version\` (should be 18+)

## Next Steps

1. Customize the application for your needs
2. Add more team members
3. Configure external integrations
4. Set up automated workflows
5. Deploy to production (see README.md)

## Support

For issues:
1. Check this guide
2. Review README.md
3. Check existing GitHub issues
4. Create a new issue with details

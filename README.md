# Customer Support Feedback Agent

An AI-powered customer support feedback management system with automated categorization, sentiment analysis, task automation, and comprehensive analytics.

## Features

### 🔍 Data Ingestion
- **Gmail Integration**: Import emails directly from Gmail using OAuth 2.0
- **CSV Upload**: Bulk import feedback from CSV/Excel files
- **Manual Input**: Direct feedback submission through web interface
- **Multi-Source Support**: Email, Slack, WhatsApp, Telegram, Twitter, Web Forms

### 🤖 AI-Powered Analysis
- **Auto Categorization**: Classify feedback into Bug, Feature, Complaint, Praise, or Question
- **Sentiment Analysis**: Analyze sentiment (Positive, Neutral, Negative) with confidence scores
- **Priority Detection**: Automatically determine priority levels (Critical, High, Medium, Low)
- **OpenAI Integration**: Uses GPT-4.1-mini for accurate analysis
- **Oumi Placeholder**: Ready for future RL model integration

### 📊 Dashboard & Visualization
- **Real-time Statistics**: View feedback counts by category, sentiment, and priority
- **Interactive Tables**: Filter and sort feedback with advanced search
- **Sentiment Indicators**: Visual emoji indicators for quick sentiment recognition
- **Trend Visualization**: Track patterns and themes over time

### 📈 Trend Detection
- **Keyword Analysis**: Identify frequently mentioned topics
- **Pattern Recognition**: Detect emerging issues and themes
- **Clustering**: Group similar feedback automatically
- **Daily Summaries**: AI-generated summaries of top themes and critical issues

### ✅ Task Automation
- **Auto Task Creation**: Automatically generate tasks from critical feedback
- **Smart Assignment**: Assign tasks to team members based on workload and expertise
- **Kanban Board**: Visual task management with drag-and-drop
- **External Integrations**: Sync with Jira, Notion, GitHub, Trello, Asana

### 👥 Team Management
- **Workload Balance**: Track team capacity and current workload
- **PR Bottleneck Detection**: Identify slow code reviews
- **Sprint Health Meter**: Overall sprint health score with key metrics
- **Team Utilization**: Monitor team capacity and availability

### 💬 Auto-Response Generator
- **AI-Generated Responses**: Create professional customer responses
- **Template Library**: Pre-built templates for common scenarios
- **Personalization**: Customize responses based on feedback context

### 🔗 External Integrations
- **Jira**: Create and sync issues
- **Notion**: Create pages in databases
- **GitHub**: Create issues with labels
- **Trello**: Create cards in boards
- **Asana**: Create tasks in projects
- **Zapier**: Webhook integration for custom workflows

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, TailwindCSS
- **Backend**: Next.js API Routes (SSR)
- **Database**: Supabase (PostgreSQL)
- **AI/ML**: OpenAI GPT-4.1-mini
- **Authentication**: Gmail OAuth 2.0
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

- Node.js 18+ and yarn
- Supabase account and project
- OpenAI API key
- Gmail API credentials (optional)

### Installation

1. Clone the repository:
\`\`\`bash
git clone https://github.com/Vmit2/customer-support-feedback-agent-ai.git
cd customer-support-feedback-agent-ai
\`\`\`

2. Install dependencies:
\`\`\`bash
yarn install
\`\`\`

3. Set up environment variables:
\`\`\`bash
cp .env.example .env.local
\`\`\`

4. Configure your environment variables in \`.env.local\` (see .env.example for all options)

5. Set up the database:
   - Go to your Supabase project
   - Navigate to SQL Editor
   - Run the migration script from \`supabase/migrations/001_initial_schema.sql\`

6. Run the development server:
\`\`\`bash
yarn dev
\`\`\`

7. Open [http://localhost:3000](http://localhost:3000) in your browser

## Environment Variables

See \`.env.example\` for all available configuration options. Required variables:

\`\`\`env
OPENAI_API_KEY=your_openai_api_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_key
\`\`\`

## Database Setup

Run the migration script in Supabase SQL Editor:
\`\`\`bash
supabase/migrations/001_initial_schema.sql
\`\`\`

This creates all necessary tables: feedback, tasks, team_members, trends, summaries, pr_metrics, response_templates.

## Usage

### Importing Feedback

**Manual Input**: Go to "Manual Input" tab and submit feedback directly

**CSV Upload**: Upload CSV files with columns: content, subject, sender_name, sender_email

**Gmail Import**: Configure Gmail API and import emails with custom search queries

### Analyzing Feedback

1. View feedback in Dashboard
2. Click "Analyze All Uncategorized" to process new feedback
3. View results with category, sentiment, and priority

### Task Management

- View tasks in Kanban board
- Auto-create tasks from critical feedback
- Sync with Jira, Notion, GitHub, Trello, or Asana

## API Endpoints

See full API documentation in the code comments. Key endpoints:

- \`/api/feedback\` - Feedback CRUD operations
- \`/api/categorize\` - AI categorization
- \`/api/sentiment\` - Sentiment analysis
- \`/api/tasks\` - Task management
- \`/api/trends\` - Trend detection
- \`/api/summaries\` - Summary generation
- \`/api/integrations\` - External integrations

## CodeRabbit Integration

CodeRabbit is configured for automatic code reviews. Configuration in \`.coderabbit.yaml\`.

Setup: Visit [coderabbit.ai](https://coderabbit.ai) and connect your repository.

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

## Project Structure

\`\`\`
├── app/api/              # API routes
├── components/           # React components
├── lib/                  # Libraries and utilities
├── supabase/migrations/  # Database migrations
├── .env.example          # Environment template
└── README.md
\`\`\`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License

## Support

Create an issue on GitHub for questions or problems.

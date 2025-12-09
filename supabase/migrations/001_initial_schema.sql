-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create feedback table
CREATE TABLE IF NOT EXISTS feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    source TEXT NOT NULL CHECK (source IN ('email', 'csv', 'manual', 'slack', 'whatsapp', 'telegram', 'twitter', 'web_form')),
    content TEXT NOT NULL,
    subject TEXT,
    sender_email TEXT,
    sender_name TEXT,
    category TEXT CHECK (category IN ('bug', 'feature', 'complaint', 'praise', 'question')),
    sentiment TEXT CHECK (sentiment IN ('positive', 'neutral', 'negative')),
    sentiment_score DECIMAL(3, 2),
    priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'processing', 'categorized', 'task_created', 'resolved', 'archived')),
    metadata JSONB,
    raw_data JSONB
);

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    feedback_id UUID REFERENCES feedback(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL CHECK (type IN ('bug', 'feature', 'improvement', 'investigation')),
    priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status TEXT NOT NULL DEFAULT 'backlog' CHECK (status IN ('backlog', 'todo', 'in_progress', 'review', 'done', 'archived')),
    assigned_to UUID REFERENCES team_members(id) ON DELETE SET NULL,
    estimated_hours DECIMAL(5, 2),
    actual_hours DECIMAL(5, 2),
    external_id TEXT,
    external_system TEXT CHECK (external_system IN ('jira', 'notion', 'trello', 'github', 'asana')),
    metadata JSONB
);

-- Create team_members table
CREATE TABLE IF NOT EXISTS team_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK (role IN ('developer', 'designer', 'manager', 'support', 'qa')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave')),
    capacity_hours DECIMAL(5, 2) DEFAULT 40.0,
    current_workload_hours DECIMAL(5, 2) DEFAULT 0.0,
    metadata JSONB
);

-- Create trends table
CREATE TABLE IF NOT EXISTS trends (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    date DATE NOT NULL,
    keyword TEXT NOT NULL,
    category TEXT,
    frequency INTEGER NOT NULL DEFAULT 0,
    sentiment_avg DECIMAL(3, 2),
    feedback_ids UUID[],
    metadata JSONB,
    UNIQUE(date, keyword)
);

-- Create summaries table
CREATE TABLE IF NOT EXISTS summaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    date DATE NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('daily', 'weekly', 'monthly')),
    total_feedback INTEGER NOT NULL DEFAULT 0,
    by_category JSONB NOT NULL,
    by_sentiment JSONB NOT NULL,
    top_themes JSONB NOT NULL,
    critical_issues JSONB NOT NULL,
    metadata JSONB,
    UNIQUE(date, type)
);

-- Create pr_metrics table
CREATE TABLE IF NOT EXISTS pr_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    pr_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('open', 'merged', 'closed')),
    opened_at TIMESTAMP WITH TIME ZONE NOT NULL,
    merged_at TIMESTAMP WITH TIME ZONE,
    closed_at TIMESTAMP WITH TIME ZONE,
    review_time_hours DECIMAL(6, 2),
    is_bottleneck BOOLEAN DEFAULT FALSE,
    metadata JSONB,
    UNIQUE(pr_number)
);

-- Create response_templates table
CREATE TABLE IF NOT EXISTS response_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    category TEXT NOT NULL,
    sentiment TEXT NOT NULL,
    template TEXT NOT NULL,
    variables TEXT[] DEFAULT '{}',
    usage_count INTEGER DEFAULT 0,
    metadata JSONB
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_category ON feedback(category);
CREATE INDEX IF NOT EXISTS idx_feedback_sentiment ON feedback(sentiment);
CREATE INDEX IF NOT EXISTS idx_feedback_priority ON feedback(priority);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status);
CREATE INDEX IF NOT EXISTS idx_feedback_source ON feedback(source);

CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_feedback_id ON tasks(feedback_id);

CREATE INDEX IF NOT EXISTS idx_trends_date ON trends(date DESC);
CREATE INDEX IF NOT EXISTS idx_trends_keyword ON trends(keyword);

CREATE INDEX IF NOT EXISTS idx_summaries_date ON summaries(date DESC);
CREATE INDEX IF NOT EXISTS idx_summaries_type ON summaries(type);

CREATE INDEX IF NOT EXISTS idx_pr_metrics_status ON pr_metrics(status);
CREATE INDEX IF NOT EXISTS idx_pr_metrics_is_bottleneck ON pr_metrics(is_bottleneck);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_feedback_updated_at BEFORE UPDATE ON feedback
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_team_members_updated_at BEFORE UPDATE ON team_members
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pr_metrics_updated_at BEFORE UPDATE ON pr_metrics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_response_templates_updated_at BEFORE UPDATE ON response_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE trends ENABLE ROW LEVEL SECURITY;
ALTER TABLE summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE pr_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE response_templates ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (allow all for now, can be customized based on auth requirements)
CREATE POLICY "Allow all operations on feedback" ON feedback FOR ALL USING (true);
CREATE POLICY "Allow all operations on tasks" ON tasks FOR ALL USING (true);
CREATE POLICY "Allow all operations on team_members" ON team_members FOR ALL USING (true);
CREATE POLICY "Allow all operations on trends" ON trends FOR ALL USING (true);
CREATE POLICY "Allow all operations on summaries" ON summaries FOR ALL USING (true);
CREATE POLICY "Allow all operations on pr_metrics" ON pr_metrics FOR ALL USING (true);
CREATE POLICY "Allow all operations on response_templates" ON response_templates FOR ALL USING (true);

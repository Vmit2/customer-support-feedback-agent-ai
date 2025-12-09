export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      feedback: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          source: 'email' | 'csv' | 'manual' | 'slack' | 'whatsapp' | 'telegram' | 'twitter' | 'web_form'
          content: string
          subject: string | null
          sender_email: string | null
          sender_name: string | null
          category: 'bug' | 'feature' | 'complaint' | 'praise' | 'question' | null
          sentiment: 'positive' | 'neutral' | 'negative' | null
          sentiment_score: number | null
          priority: 'low' | 'medium' | 'high' | 'critical' | null
          status: 'new' | 'processing' | 'categorized' | 'task_created' | 'resolved' | 'archived'
          metadata: Json | null
          raw_data: Json | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          source: 'email' | 'csv' | 'manual' | 'slack' | 'whatsapp' | 'telegram' | 'twitter' | 'web_form'
          content: string
          subject?: string | null
          sender_email?: string | null
          sender_name?: string | null
          category?: 'bug' | 'feature' | 'complaint' | 'praise' | 'question' | null
          sentiment?: 'positive' | 'neutral' | 'negative' | null
          sentiment_score?: number | null
          priority?: 'low' | 'medium' | 'high' | 'critical' | null
          status?: 'new' | 'processing' | 'categorized' | 'task_created' | 'resolved' | 'archived'
          metadata?: Json | null
          raw_data?: Json | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          source?: 'email' | 'csv' | 'manual' | 'slack' | 'whatsapp' | 'telegram' | 'twitter' | 'web_form'
          content?: string
          subject?: string | null
          sender_email?: string | null
          sender_name?: string | null
          category?: 'bug' | 'feature' | 'complaint' | 'praise' | 'question' | null
          sentiment?: 'positive' | 'neutral' | 'negative' | null
          sentiment_score?: number | null
          priority?: 'low' | 'medium' | 'high' | 'critical' | null
          status?: 'new' | 'processing' | 'categorized' | 'task_created' | 'resolved' | 'archived'
          metadata?: Json | null
          raw_data?: Json | null
        }
      }
      tasks: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          feedback_id: string | null
          title: string
          description: string | null
          type: 'bug' | 'feature' | 'improvement' | 'investigation'
          priority: 'low' | 'medium' | 'high' | 'critical'
          status: 'backlog' | 'todo' | 'in_progress' | 'review' | 'done' | 'archived'
          assigned_to: string | null
          estimated_hours: number | null
          actual_hours: number | null
          external_id: string | null
          external_system: 'jira' | 'notion' | 'trello' | 'github' | 'asana' | null
          metadata: Json | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          feedback_id?: string | null
          title: string
          description?: string | null
          type: 'bug' | 'feature' | 'improvement' | 'investigation'
          priority: 'low' | 'medium' | 'high' | 'critical'
          status?: 'backlog' | 'todo' | 'in_progress' | 'review' | 'done' | 'archived'
          assigned_to?: string | null
          estimated_hours?: number | null
          actual_hours?: number | null
          external_id?: string | null
          external_system?: 'jira' | 'notion' | 'trello' | 'github' | 'asana' | null
          metadata?: Json | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          feedback_id?: string | null
          title?: string
          description?: string | null
          type?: 'bug' | 'feature' | 'improvement' | 'investigation'
          priority?: 'low' | 'medium' | 'high' | 'critical'
          status?: 'backlog' | 'todo' | 'in_progress' | 'review' | 'done' | 'archived'
          assigned_to?: string | null
          estimated_hours?: number | null
          actual_hours?: number | null
          external_id?: string | null
          external_system?: 'jira' | 'notion' | 'trello' | 'github' | 'asana' | null
          metadata?: Json | null
        }
      }
      team_members: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          name: string
          email: string
          role: 'developer' | 'designer' | 'manager' | 'support' | 'qa'
          status: 'active' | 'inactive' | 'on_leave'
          capacity_hours: number
          current_workload_hours: number
          metadata: Json | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          name: string
          email: string
          role: 'developer' | 'designer' | 'manager' | 'support' | 'qa'
          status?: 'active' | 'inactive' | 'on_leave'
          capacity_hours?: number
          current_workload_hours?: number
          metadata?: Json | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          name?: string
          email?: string
          role?: 'developer' | 'designer' | 'manager' | 'support' | 'qa'
          status?: 'active' | 'inactive' | 'on_leave'
          capacity_hours?: number
          current_workload_hours?: number
          metadata?: Json | null
        }
      }
      trends: {
        Row: {
          id: string
          created_at: string
          date: string
          keyword: string
          category: string | null
          frequency: number
          sentiment_avg: number | null
          feedback_ids: string[]
          metadata: Json | null
        }
        Insert: {
          id?: string
          created_at?: string
          date: string
          keyword: string
          category?: string | null
          frequency: number
          sentiment_avg?: number | null
          feedback_ids: string[]
          metadata?: Json | null
        }
        Update: {
          id?: string
          created_at?: string
          date?: string
          keyword?: string
          category?: string | null
          frequency?: number
          sentiment_avg?: number | null
          feedback_ids?: string[]
          metadata?: Json | null
        }
      }
      summaries: {
        Row: {
          id: string
          created_at: string
          date: string
          type: 'daily' | 'weekly' | 'monthly'
          total_feedback: number
          by_category: Json
          by_sentiment: Json
          top_themes: Json
          critical_issues: Json
          metadata: Json | null
        }
        Insert: {
          id?: string
          created_at?: string
          date: string
          type: 'daily' | 'weekly' | 'monthly'
          total_feedback: number
          by_category: Json
          by_sentiment: Json
          top_themes: Json
          critical_issues: Json
          metadata?: Json | null
        }
        Update: {
          id?: string
          created_at?: string
          date?: string
          type?: 'daily' | 'weekly' | 'monthly'
          total_feedback?: number
          by_category?: Json
          by_sentiment?: Json
          top_themes?: Json
          critical_issues?: Json
          metadata?: Json | null
        }
      }
      pr_metrics: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          pr_number: number
          title: string
          author: string
          status: 'open' | 'merged' | 'closed'
          opened_at: string
          merged_at: string | null
          closed_at: string | null
          review_time_hours: number | null
          is_bottleneck: boolean
          metadata: Json | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          pr_number: number
          title: string
          author: string
          status: 'open' | 'merged' | 'closed'
          opened_at: string
          merged_at?: string | null
          closed_at?: string | null
          review_time_hours?: number | null
          is_bottleneck?: boolean
          metadata?: Json | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          pr_number?: number
          title?: string
          author?: string
          status?: 'open' | 'merged' | 'closed'
          opened_at?: string
          merged_at?: string | null
          closed_at?: string | null
          review_time_hours?: number | null
          is_bottleneck?: boolean
          metadata?: Json | null
        }
      }
      response_templates: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          category: string
          sentiment: string
          template: string
          variables: string[]
          usage_count: number
          metadata: Json | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          category: string
          sentiment: string
          template: string
          variables?: string[]
          usage_count?: number
          metadata?: Json | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          category?: string
          sentiment?: string
          template?: string
          variables?: string[]
          usage_count?: number
          metadata?: Json | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

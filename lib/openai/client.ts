import OpenAI from 'openai';

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface CategorizationResult {
  category: 'bug' | 'feature' | 'complaint' | 'praise' | 'question';
  confidence: number;
  reasoning: string;
}

export interface SentimentResult {
  sentiment: 'positive' | 'neutral' | 'negative';
  score: number;
  confidence: number;
  reasoning: string;
}

export interface PriorityResult {
  priority: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  reasoning: string;
}

export interface AnalysisResult {
  categorization: CategorizationResult;
  sentiment: SentimentResult;
  priority: PriorityResult;
}

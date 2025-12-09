import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { analyzeSentiment } from '@/lib/openai/analyzer';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { feedbackId } = body;

    if (!feedbackId) {
      return NextResponse.json(
        { success: false, error: 'feedbackId is required' },
        { status: 400 }
      );
    }

    const { data: feedback, error } = await supabaseAdmin
      .from('feedback')
      .select('*')
      .eq('id', feedbackId)
      .single();

    if (error || !feedback) {
      return NextResponse.json(
        { success: false, error: 'Feedback not found' },
        { status: 404 }
      );
    }

    // Analyze sentiment
    const sentimentResult = await analyzeSentiment(feedback.content, feedback.subject);

    // Update feedback
    const { data: updatedFeedback, error: updateError } = await supabaseAdmin
      .from('feedback')
      .update({
        sentiment: sentimentResult.sentiment,
        sentiment_score: sentimentResult.score,
        metadata: {
          ...feedback.metadata,
          sentiment_analysis: {
            confidence: sentimentResult.confidence,
            reasoning: sentimentResult.reasoning,
            analyzed_at: new Date().toISOString(),
          },
        },
      })
      .eq('id', feedbackId)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    return NextResponse.json({
      success: true,
      feedback: updatedFeedback,
      sentiment: sentimentResult,
    });
  } catch (error: any) {
    console.error('Error analyzing sentiment:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Get sentiment statistics
    const { data: feedbacks, error } = await supabaseAdmin
      .from('feedback')
      .select('sentiment, sentiment_score')
      .not('sentiment', 'is', null);

    if (error) {
      throw error;
    }

    const stats = {
      total: feedbacks.length,
      positive: feedbacks.filter((f) => f.sentiment === 'positive').length,
      neutral: feedbacks.filter((f) => f.sentiment === 'neutral').length,
      negative: feedbacks.filter((f) => f.sentiment === 'negative').length,
      average_score:
        feedbacks.reduce((sum, f) => sum + (f.sentiment_score || 0), 0) /
        (feedbacks.length || 1),
    };

    return NextResponse.json({
      success: true,
      stats,
    });
  } catch (error: any) {
    console.error('Error fetching sentiment stats:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

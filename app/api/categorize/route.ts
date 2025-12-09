import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { analyzeFeedback, batchAnalyzeFeedback } from '@/lib/openai/analyzer';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { feedbackId, feedbackIds, useOumi = false } = body;

    // Single feedback analysis
    if (feedbackId) {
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

      // Update status to processing
      await supabaseAdmin
        .from('feedback')
        .update({ status: 'processing' })
        .eq('id', feedbackId);

      // Analyze feedback
      const analysis = await analyzeFeedback(feedback.content, feedback.subject);

      // Update feedback with analysis results
      const { data: updatedFeedback, error: updateError } = await supabaseAdmin
        .from('feedback')
        .update({
          category: analysis.categorization.category,
          sentiment: analysis.sentiment.sentiment,
          sentiment_score: analysis.sentiment.score,
          priority: analysis.priority.priority,
          status: 'categorized',
          metadata: {
            ...feedback.metadata,
            analysis: {
              categorization_confidence: analysis.categorization.confidence,
              categorization_reasoning: analysis.categorization.reasoning,
              sentiment_confidence: analysis.sentiment.confidence,
              sentiment_reasoning: analysis.sentiment.reasoning,
              priority_confidence: analysis.priority.confidence,
              priority_reasoning: analysis.priority.reasoning,
              analyzed_at: new Date().toISOString(),
              model_used: useOumi ? 'oumi' : 'openai',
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
        analysis,
      });
    }

    // Batch analysis
    if (feedbackIds && Array.isArray(feedbackIds)) {
      const { data: feedbacks, error } = await supabaseAdmin
        .from('feedback')
        .select('id, content, subject')
        .in('id', feedbackIds);

      if (error) {
        throw error;
      }

      if (!feedbacks || feedbacks.length === 0) {
        return NextResponse.json(
          { success: false, error: 'No feedbacks found' },
          { status: 404 }
        );
      }

      // Update all to processing
      await supabaseAdmin
        .from('feedback')
        .update({ status: 'processing' })
        .in('id', feedbackIds);

      // Batch analyze
      const results = await batchAnalyzeFeedback(feedbacks);

      // Update all feedbacks
      const updates = results.map((result) => ({
        id: result.id,
        category: result.analysis.categorization.category,
        sentiment: result.analysis.sentiment.sentiment,
        sentiment_score: result.analysis.sentiment.score,
        priority: result.analysis.priority.priority,
        status: 'categorized',
      }));

      const updatePromises = updates.map((update) =>
        supabaseAdmin
          .from('feedback')
          .update({
            category: update.category,
            sentiment: update.sentiment,
            sentiment_score: update.sentiment_score,
            priority: update.priority,
            status: update.status,
          })
          .eq('id', update.id)
      );

      await Promise.all(updatePromises);

      return NextResponse.json({
        success: true,
        analyzed: results.length,
        results,
      });
    }

    // Analyze all uncategorized feedback
    const { data: uncategorizedFeedback, error } = await supabaseAdmin
      .from('feedback')
      .select('id, content, subject')
      .is('category', null)
      .limit(50);

    if (error) {
      throw error;
    }

    if (!uncategorizedFeedback || uncategorizedFeedback.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No uncategorized feedback found',
        analyzed: 0,
      });
    }

    // Batch analyze
    const results = await batchAnalyzeFeedback(uncategorizedFeedback);

    // Update all feedbacks
    const updatePromises = results.map((result) =>
      supabaseAdmin
        .from('feedback')
        .update({
          category: result.analysis.categorization.category,
          sentiment: result.analysis.sentiment.sentiment,
          sentiment_score: result.analysis.sentiment.score,
          priority: result.analysis.priority.priority,
          status: 'categorized',
        })
        .eq('id', result.id)
    );

    await Promise.all(updatePromises);

    return NextResponse.json({
      success: true,
      analyzed: results.length,
      results,
    });
  } catch (error: any) {
    console.error('Error categorizing feedback:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

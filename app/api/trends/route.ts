import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { detectTrends } from '@/lib/utils/trend-detector';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get('days') || '7');
    const minFrequency = parseInt(searchParams.get('minFrequency') || '2');

    // Get feedback from the last N days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data: feedbacks, error } = await supabaseAdmin
      .from('feedback')
      .select('id, content, category, sentiment, sentiment_score, created_at')
      .gte('created_at', startDate.toISOString())
      .not('category', 'is', null);

    if (error) {
      throw error;
    }

    // Detect trends
    const trends = detectTrends(feedbacks || [], minFrequency);

    return NextResponse.json({
      success: true,
      trends,
      period: `${days} days`,
      total_feedback: feedbacks?.length || 0,
    });
  } catch (error: any) {
    console.error('Error detecting trends:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { date, minFrequency = 2 } = body;

    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Get feedback for the specific day
    const { data: feedbacks, error } = await supabaseAdmin
      .from('feedback')
      .select('id, content, category, sentiment, sentiment_score, created_at')
      .gte('created_at', startOfDay.toISOString())
      .lte('created_at', endOfDay.toISOString())
      .not('category', 'is', null);

    if (error) {
      throw error;
    }

    // Detect trends
    const trends = detectTrends(feedbacks || [], minFrequency);

    // Save trends to database
    const trendData = trends.map((trend) => ({
      date: startOfDay.toISOString().split('T')[0],
      keyword: trend.keyword,
      category: trend.category,
      frequency: trend.frequency,
      sentiment_avg: trend.sentiment_avg,
      feedback_ids: trend.feedback_ids,
    }));

    // Delete existing trends for this date
    await supabaseAdmin
      .from('trends')
      .delete()
      .eq('date', startOfDay.toISOString().split('T')[0]);

    // Insert new trends
    const { data: savedTrends, error: insertError } = await supabaseAdmin
      .from('trends')
      .insert(trendData)
      .select();

    if (insertError) {
      throw insertError;
    }

    return NextResponse.json({
      success: true,
      trends: savedTrends,
      date: startOfDay.toISOString().split('T')[0],
      total_feedback: feedbacks?.length || 0,
    });
  } catch (error: any) {
    console.error('Error saving trends:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

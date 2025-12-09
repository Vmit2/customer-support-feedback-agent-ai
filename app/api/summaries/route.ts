import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { generateDailySummary } from '@/lib/utils/summary-generator';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type') || 'daily';
    const limit = parseInt(searchParams.get('limit') || '30');

    const { data: summaries, error } = await supabaseAdmin
      .from('summaries')
      .select('*')
      .eq('type', type)
      .order('date', { ascending: false })
      .limit(limit);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      summaries,
      type,
    });
  } catch (error: any) {
    console.error('Error fetching summaries:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { date, type = 'daily' } = body;

    const targetDate = date ? new Date(date) : new Date();
    let startDate: Date, endDate: Date;

    if (type === 'daily') {
      startDate = new Date(targetDate);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(targetDate);
      endDate.setHours(23, 59, 59, 999);
    } else if (type === 'weekly') {
      startDate = new Date(targetDate);
      startDate.setDate(startDate.getDate() - 7);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(targetDate);
      endDate.setHours(23, 59, 59, 999);
    } else {
      // monthly
      startDate = new Date(targetDate);
      startDate.setDate(startDate.getDate() - 30);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(targetDate);
      endDate.setHours(23, 59, 59, 999);
    }

    // Get feedback for the period
    const { data: feedbacks, error } = await supabaseAdmin
      .from('feedback')
      .select('*')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    if (error) {
      throw error;
    }

    // Generate summary
    const summaryData = await generateDailySummary(feedbacks || []);

    // Save to database
    const summaryDate = startDate.toISOString().split('T')[0];

    // Delete existing summary for this date and type
    await supabaseAdmin
      .from('summaries')
      .delete()
      .eq('date', summaryDate)
      .eq('type', type);

    // Insert new summary
    const { data: savedSummary, error: insertError } = await supabaseAdmin
      .from('summaries')
      .insert({
        date: summaryDate,
        type,
        total_feedback: summaryData.total_feedback,
        by_category: summaryData.by_category,
        by_sentiment: summaryData.by_sentiment,
        top_themes: summaryData.top_themes,
        critical_issues: summaryData.critical_issues,
      })
      .select()
      .single();

    if (insertError) {
      throw insertError;
    }

    return NextResponse.json({
      success: true,
      summary: savedSummary,
      period: {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
      },
    });
  } catch (error: any) {
    console.error('Error generating summary:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const { data: prs, error } = await supabaseAdmin
      .from('pr_metrics')
      .select('*')
      .order('opened_at', { ascending: false })
      .limit(50);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      prs: prs || [],
    });
  } catch (error: any) {
    console.error('Error fetching PR metrics:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { pr_number, title, author, status, opened_at } = body;

    const { data: pr, error } = await supabaseAdmin
      .from('pr_metrics')
      .insert({
        pr_number,
        title,
        author,
        status,
        opened_at,
        is_bottleneck: false,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      pr,
    });
  } catch (error: any) {
    console.error('Error creating PR metric:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

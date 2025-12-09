import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      content,
      subject,
      sender_email,
      sender_name,
      source = 'manual',
      metadata,
    } = body;

    // Validation
    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Content is required' },
        { status: 400 }
      );
    }

    // Insert into database
    const { data, error } = await supabaseAdmin
      .from('feedback')
      .insert({
        source,
        content: content.trim(),
        subject: subject || null,
        sender_email: sender_email || null,
        sender_name: sender_name || null,
        status: 'new',
        metadata: metadata || null,
        raw_data: {
          created_via: 'manual_input',
          timestamp: new Date().toISOString(),
        },
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      feedback: data,
    });
  } catch (error: any) {
    console.error('Error creating feedback:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

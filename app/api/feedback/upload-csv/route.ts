import { NextRequest, NextResponse } from 'next/server';
import { parseCSV, validateCSVHeaders } from '@/lib/utils/csv-parser';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    // Read file content
    const content = await file.text();

    // Validate CSV format
    const validation = validateCSVHeaders(content);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.message },
        { status: 400 }
      );
    }

    // Parse CSV
    const feedbacks = parseCSV(content);

    if (feedbacks.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid feedback entries found in CSV' },
        { status: 400 }
      );
    }

    // Insert into database
    const feedbackData = feedbacks.map((feedback) => ({
      source: 'csv' as const,
      content: feedback.content,
      subject: feedback.subject || null,
      sender_email: feedback.sender_email || null,
      sender_name: feedback.sender_name || null,
      status: 'new' as const,
      metadata: feedback.metadata,
      raw_data: {
        uploaded_at: new Date().toISOString(),
        filename: file.name,
        original_date: feedback.date,
      },
    }));

    const { data, error } = await supabaseAdmin
      .from('feedback')
      .insert(feedbackData)
      .select();

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      imported: data.length,
      feedbacks: data,
    });
  } catch (error: any) {
    console.error('Error uploading CSV:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

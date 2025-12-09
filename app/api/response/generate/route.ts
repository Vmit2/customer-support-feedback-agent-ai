import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { generateResponse } from '@/lib/utils/response-generator';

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

    // Get feedback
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

    // Generate response
    const response = await generateResponse(feedback);

    return NextResponse.json({
      success: true,
      response,
      feedback,
    });
  } catch (error: any) {
    console.error('Error generating response:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

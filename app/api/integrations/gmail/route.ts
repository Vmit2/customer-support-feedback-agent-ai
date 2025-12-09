import { NextRequest, NextResponse } from 'next/server';
import { gmailClient } from '@/lib/gmail/client';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const maxResults = parseInt(searchParams.get('maxResults') || '50');
    const query = searchParams.get('query') || undefined;

    const messages = await gmailClient.getMessages(maxResults, query);

    return NextResponse.json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error: any) {
    console.error('Error fetching Gmail messages:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { maxResults = 50, query, autoImport = false } = body;

    const messages = await gmailClient.getMessages(maxResults, query);

    if (autoImport) {
      // Import messages into database
      const feedbackData = messages.map((message) => {
        // Extract email from "Name <email@example.com>" format
        const emailMatch = message.from.match(/<(.+?)>/);
        const senderEmail = emailMatch ? emailMatch[1] : message.from;
        const senderName = message.from.replace(/<.+?>/, '').trim();

        return {
          source: 'email' as const,
          content: message.body,
          subject: message.subject,
          sender_email: senderEmail,
          sender_name: senderName,
          status: 'new' as const,
          raw_data: {
            gmail_id: message.id,
            thread_id: message.threadId,
            date: message.date,
            snippet: message.snippet,
          },
        };
      });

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
        messages: data,
      });
    }

    return NextResponse.json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error: any) {
    console.error('Error importing Gmail messages:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

import { openai } from '@/lib/openai/client';

interface Feedback {
  content: string;
  subject: string | null;
  category: string | null;
  sentiment: string | null;
  sender_name: string | null;
}

export async function generateResponse(feedback: Feedback): Promise<string> {
  const fullText = feedback.subject
    ? `Subject: ${feedback.subject}\n\n${feedback.content}`
    : feedback.content;

  const customerName = feedback.sender_name || 'Valued Customer';

  const prompt = `Generate a professional, empathetic customer support response to the following feedback.

Feedback Details:
- Category: ${feedback.category || 'unknown'}
- Sentiment: ${feedback.sentiment || 'unknown'}
- Customer Name: ${customerName}

Feedback:
${fullText}

Guidelines:
- Address the customer by name
- Acknowledge their feedback
- Provide a helpful, professional response
- For bugs: apologize and mention the team is investigating
- For features: thank them and mention it's being considered
- For complaints: apologize and offer to help resolve
- For praise: thank them sincerely
- For questions: provide helpful information or next steps
- Keep it concise (2-3 paragraphs)
- End with a professional closing

Generate the response:`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a professional customer support representative who writes empathetic, helpful responses.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
    });

    return response.choices[0].message.content || '';
  } catch (error) {
    console.error('Error generating response:', error);
    throw error;
  }
}

export async function generateResponseTemplate(
  category: string,
  sentiment: string
): Promise<string> {
  const prompt = `Create a reusable email template for customer support responses.

Category: ${category}
Sentiment: ${sentiment}

The template should:
- Use {{customer_name}} as a placeholder for the customer's name
- Use {{specific_details}} for case-specific information
- Be professional and empathetic
- Be 2-3 paragraphs
- Include a professional closing

Generate the template:`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at creating customer support email templates.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.5,
    });

    return response.choices[0].message.content || '';
  } catch (error) {
    console.error('Error generating template:', error);
    throw error;
  }
}

export function fillTemplate(
  template: string,
  variables: Record<string, string>
): string {
  let filled = template;

  Object.entries(variables).forEach(([key, value]) => {
    const placeholder = `{{${key}}}`;
    filled = filled.replace(new RegExp(placeholder, 'g'), value);
  });

  return filled;
}

export const defaultTemplates = {
  bug_negative: `Dear {{customer_name}},

Thank you for bringing this issue to our attention. We sincerely apologize for the inconvenience you've experienced with {{specific_details}}.

Our development team has been notified and is actively investigating this bug. We understand how frustrating this must be, and we're committed to resolving it as quickly as possible. We'll keep you updated on our progress and notify you once a fix has been deployed.

If you have any additional information that might help us resolve this faster, please don't hesitate to reach out. We appreciate your patience and understanding.

Best regards,
Customer Support Team`,

  feature_positive: `Dear {{customer_name}},

Thank you so much for your feature suggestion regarding {{specific_details}}. We truly appreciate customers like you who take the time to share ideas that could improve our product.

Your suggestion has been forwarded to our product team for review. While we can't guarantee implementation, we carefully consider all feedback when planning future updates. We'll keep you informed if this feature makes it into our roadmap.

Thank you again for being such an engaged member of our community!

Best regards,
Customer Support Team`,

  complaint_negative: `Dear {{customer_name}},

We sincerely apologize for your recent experience with {{specific_details}}. This is not the level of service we strive to provide, and we take your concerns very seriously.

We would like to make this right. Our team is reviewing your case and will reach out shortly with a resolution. In the meantime, if there's anything urgent we can help with, please don't hesitate to contact us directly.

Thank you for your patience and for giving us the opportunity to improve.

Best regards,
Customer Support Team`,

  praise_positive: `Dear {{customer_name}},

Thank you so much for your kind words about {{specific_details}}! Feedback like yours truly makes our day and motivates our entire team.

We're thrilled to hear that we've met your expectations, and we're committed to continuing to provide you with excellent service. If there's ever anything we can do to make your experience even better, please let us know.

Thank you for being a valued customer!

Best regards,
Customer Support Team`,

  question_neutral: `Dear {{customer_name}},

Thank you for reaching out with your question about {{specific_details}}.

{{answer_details}}

If you have any follow-up questions or need further clarification, please don't hesitate to ask. We're here to help!

Best regards,
Customer Support Team`,
};

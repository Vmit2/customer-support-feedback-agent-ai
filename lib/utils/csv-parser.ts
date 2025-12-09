export interface CSVFeedback {
  content: string;
  subject?: string;
  sender_email?: string;
  sender_name?: string;
  date?: string;
  metadata?: Record<string, any>;
}

export function parseCSV(csvContent: string): CSVFeedback[] {
  const lines = csvContent.split('\n').filter(line => line.trim());
  
  if (lines.length < 2) {
    throw new Error('CSV must have at least a header row and one data row');
  }

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const feedbacks: CSVFeedback[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    
    if (values.length === 0) continue;

    const feedback: CSVFeedback = {
      content: '',
      metadata: {}
    };

    headers.forEach((header, index) => {
      const value = values[index]?.trim() || '';
      
      switch (header) {
        case 'content':
        case 'message':
        case 'feedback':
        case 'description':
          feedback.content = value;
          break;
        case 'subject':
        case 'title':
          feedback.subject = value;
          break;
        case 'email':
        case 'sender_email':
        case 'from':
          feedback.sender_email = value;
          break;
        case 'name':
        case 'sender_name':
        case 'customer_name':
          feedback.sender_name = value;
          break;
        case 'date':
        case 'created_at':
        case 'timestamp':
          feedback.date = value;
          break;
        default:
          if (feedback.metadata) {
            feedback.metadata[header] = value;
          }
      }
    });

    if (feedback.content) {
      feedbacks.push(feedback);
    }
  }

  return feedbacks;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

export function validateCSVHeaders(csvContent: string): { valid: boolean; message: string } {
  const lines = csvContent.split('\n').filter(line => line.trim());
  
  if (lines.length < 1) {
    return { valid: false, message: 'CSV file is empty' };
  }

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const requiredHeaders = ['content', 'message', 'feedback', 'description'];
  
  const hasRequiredHeader = requiredHeaders.some(required => 
    headers.some(header => header.includes(required))
  );

  if (!hasRequiredHeader) {
    return { 
      valid: false, 
      message: `CSV must contain at least one of these columns: ${requiredHeaders.join(', ')}` 
    };
  }

  return { valid: true, message: 'CSV format is valid' };
}

interface Feedback {
  id: string;
  content: string;
  category: string | null;
  sentiment: string | null;
  sentiment_score: number | null;
  created_at: string;
}

interface TrendResult {
  keyword: string;
  frequency: number;
  category: string | null;
  sentiment_avg: number;
  feedback_ids: string[];
}

export function detectTrends(feedbacks: Feedback[], minFrequency: number = 2): TrendResult[] {
  // Extract keywords from feedback content
  const keywordMap = new Map<string, {
    count: number;
    feedbackIds: string[];
    categories: string[];
    sentimentScores: number[];
  }>();

  feedbacks.forEach((feedback) => {
    const keywords = extractKeywords(feedback.content);
    
    keywords.forEach((keyword) => {
      if (!keywordMap.has(keyword)) {
        keywordMap.set(keyword, {
          count: 0,
          feedbackIds: [],
          categories: [],
          sentimentScores: [],
        });
      }

      const data = keywordMap.get(keyword)!;
      data.count++;
      data.feedbackIds.push(feedback.id);
      if (feedback.category) {
        data.categories.push(feedback.category);
      }
      if (feedback.sentiment_score !== null) {
        data.sentimentScores.push(feedback.sentiment_score);
      }
    });
  });

  // Convert to trend results
  const trends: TrendResult[] = [];

  keywordMap.forEach((data, keyword) => {
    if (data.count >= minFrequency) {
      const mostCommonCategory = getMostCommon(data.categories);
      const avgSentiment = data.sentimentScores.length > 0
        ? data.sentimentScores.reduce((a, b) => a + b, 0) / data.sentimentScores.length
        : 0;

      trends.push({
        keyword,
        frequency: data.count,
        category: mostCommonCategory,
        sentiment_avg: avgSentiment,
        feedback_ids: data.feedbackIds,
      });
    }
  });

  // Sort by frequency
  trends.sort((a, b) => b.frequency - a.frequency);

  return trends;
}

function extractKeywords(text: string): string[] {
  // Common stop words to filter out
  const stopWords = new Set([
    'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'but', 'in', 'with',
    'to', 'for', 'of', 'as', 'by', 'from', 'that', 'this', 'it', 'be', 'are', 'was',
    'were', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'can', 'i', 'you', 'he', 'she', 'we', 'they', 'my', 'your',
    'his', 'her', 'our', 'their', 'me', 'him', 'us', 'them', 'am', 'im', 'ive', 'id',
    'when', 'where', 'why', 'how', 'what', 'who', 'there', 'here', 'then', 'than',
    'so', 'if', 'not', 'no', 'yes', 'all', 'some', 'any', 'each', 'every', 'both',
    'few', 'more', 'most', 'other', 'such', 'only', 'own', 'same', 'very', 'just',
  ]);

  // Extract words and filter
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 3 && !stopWords.has(word));

  // Extract 2-word phrases (bigrams)
  const bigrams: string[] = [];
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = `${words[i]} ${words[i + 1]}`;
    if (!stopWords.has(words[i]) && !stopWords.has(words[i + 1])) {
      bigrams.push(bigram);
    }
  }

  return [...words, ...bigrams];
}

function getMostCommon<T>(items: T[]): T | null {
  if (items.length === 0) return null;

  const counts = new Map<T, number>();
  items.forEach((item) => {
    counts.set(item, (counts.get(item) || 0) + 1);
  });

  let maxCount = 0;
  let mostCommon: T | null = null;

  counts.forEach((count, item) => {
    if (count > maxCount) {
      maxCount = count;
      mostCommon = item;
    }
  });

  return mostCommon;
}

export function clusterFeedback(feedbacks: Feedback[]): Map<string, Feedback[]> {
  const clusters = new Map<string, Feedback[]>();

  feedbacks.forEach((feedback) => {
    const keywords = extractKeywords(feedback.content);
    const primaryKeyword = keywords[0] || 'uncategorized';

    if (!clusters.has(primaryKeyword)) {
      clusters.set(primaryKeyword, []);
    }

    clusters.get(primaryKeyword)!.push(feedback);
  });

  return clusters;
}

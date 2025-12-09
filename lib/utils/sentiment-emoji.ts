export function getSentimentEmoji(sentiment: string | null): string {
  switch (sentiment) {
    case 'positive':
      return '😊';
    case 'negative':
      return '😞';
    case 'neutral':
      return '😐';
    default:
      return '❓';
  }
}

export function getSentimentColor(sentiment: string | null): string {
  switch (sentiment) {
    case 'positive':
      return 'text-green-600 bg-green-50';
    case 'negative':
      return 'text-red-600 bg-red-50';
    case 'neutral':
      return 'text-gray-600 bg-gray-50';
    default:
      return 'text-gray-400 bg-gray-50';
  }
}

export function getCategoryColor(category: string | null): string {
  switch (category) {
    case 'bug':
      return 'text-red-700 bg-red-100';
    case 'feature':
      return 'text-blue-700 bg-blue-100';
    case 'complaint':
      return 'text-orange-700 bg-orange-100';
    case 'praise':
      return 'text-green-700 bg-green-100';
    case 'question':
      return 'text-purple-700 bg-purple-100';
    default:
      return 'text-gray-700 bg-gray-100';
  }
}

export function getPriorityColor(priority: string | null): string {
  switch (priority) {
    case 'critical':
      return 'text-red-900 bg-red-200 border-red-400';
    case 'high':
      return 'text-orange-900 bg-orange-200 border-orange-400';
    case 'medium':
      return 'text-yellow-900 bg-yellow-200 border-yellow-400';
    case 'low':
      return 'text-green-900 bg-green-200 border-green-400';
    default:
      return 'text-gray-900 bg-gray-200 border-gray-400';
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'new':
      return 'text-blue-700 bg-blue-100';
    case 'processing':
      return 'text-yellow-700 bg-yellow-100';
    case 'categorized':
      return 'text-purple-700 bg-purple-100';
    case 'task_created':
      return 'text-indigo-700 bg-indigo-100';
    case 'resolved':
      return 'text-green-700 bg-green-100';
    case 'archived':
      return 'text-gray-700 bg-gray-100';
    default:
      return 'text-gray-700 bg-gray-100';
  }
}

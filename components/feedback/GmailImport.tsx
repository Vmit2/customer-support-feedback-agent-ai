'use client';

import { useState } from 'react';

interface GmailImportProps {
  onSuccess: () => void;
}

export default function GmailImport({ onSuccess }: GmailImportProps) {
  const [maxResults, setMaxResults] = useState(50);
  const [query, setQuery] = useState('is:unread');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);

  const handleImport = async () => {
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/integrations/gmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          maxResults,
          query,
          autoImport: true,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data);
        alert(`Successfully imported ${data.imported} emails!`);
        onSuccess();
      } else {
        setError(data.error || 'Failed to import emails');
      }
    } catch (err) {
      setError('An error occurred while importing emails. Make sure Gmail API is configured.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-6">Import from Gmail</h2>

      <div className="mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <h3 className="font-medium text-blue-900 mb-2">Gmail Integration Setup:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>1. Configure Gmail API credentials in .env.local</li>
            <li>2. Set up OAuth 2.0 with read-only access</li>
            <li>3. Obtain refresh token for authentication</li>
            <li>4. Use Gmail search queries to filter emails</li>
          </ul>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-medium text-yellow-900 mb-2">Common Search Queries:</h3>
          <ul className="text-sm text-yellow-800 space-y-1">
            <li>• <code>is:unread</code> - Unread emails only</li>
            <li>• <code>from:support@example.com</code> - From specific sender</li>
            <li>• <code>subject:feedback</code> - Emails with "feedback" in subject</li>
            <li>• <code>after:2024/01/01</code> - Emails after a specific date</li>
          </ul>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {result && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
          Successfully imported {result.imported} emails from Gmail!
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Gmail Search Query
          </label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="is:unread"
          />
          <p className="text-xs text-gray-500 mt-1">
            Use Gmail search syntax to filter emails
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Maximum Results
          </label>
          <input
            type="number"
            value={maxResults}
            onChange={(e) => setMaxResults(parseInt(e.target.value) || 50)}
            min="1"
            max="500"
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Number of emails to import (1-500)
          </p>
        </div>

        <button
          onClick={handleImport}
          disabled={loading}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Importing...' : 'Import from Gmail'}
        </button>
      </div>
    </div>
  );
}

"use client";

import {
    getCategoryColor,
    getPriorityColor,
    getSentimentColor,
    getSentimentEmoji,
    getStatusColor,
} from "@/lib/utils/sentiment-emoji";
import { useEffect, useState } from "react";

interface Feedback {
    id: string;
    created_at: string;
    source: string;
    content: string;
    subject: string | null;
    sender_email: string | null;
    sender_name: string | null;
    category: string | null;
    sentiment: string | null;
    sentiment_score: number | null;
    priority: string | null;
    status: string;
}

export default function FeedbackTable() {
    const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        category: "",
        sentiment: "",
        status: "",
        source: "",
    });
    const [analyzing, setAnalyzing] = useState(false);

    useEffect(() => {
        fetchFeedbacks();
    }, [filters]);

    const fetchFeedbacks = async () => {
        try {
            const params = new URLSearchParams();
            if (filters.category) params.append("category", filters.category);
            if (filters.sentiment) params.append("sentiment", filters.sentiment);
            if (filters.status) params.append("status", filters.status);
            if (filters.source) params.append("source", filters.source);

            const response = await fetch(`/api/feedback?${params.toString()}`);
            const data = await response.json();

            if (data.success) {
                setFeedbacks(data.feedbacks);
            }
        } catch (error) {
            console.error("Error fetching feedbacks:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAnalyzeAll = async () => {
        setAnalyzing(true);
        try {
            const response = await fetch("/api/categorize", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({}),
            });

            const data = await response.json();
            if (data.success) {
                alert(`Successfully analyzed ${data.analyzed} feedbacks`);
                fetchFeedbacks();
            }
        } catch (error) {
            console.error("Error analyzing feedbacks:", error);
            alert("Error analyzing feedbacks");
        } finally {
            setAnalyzing(false);
        }
    };

    const handleAnalyzeOne = async (feedbackId: string) => {
        try {
            const response = await fetch("/api/categorize", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ feedbackId }),
            });

            const data = await response.json();
            if (data.success) {
                fetchFeedbacks();
            }
        } catch (error) {
            console.error("Error analyzing feedback:", error);
        }
    };

    if (loading) {
        return (
            <div className="  rounded-lg shadow p-6">
                <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-gray-800 rounded w-1/4"></div>
                    <div className="h-4 bg-gray-800 rounded"></div>
                    <div className="h-4 bg-gray-800 rounded"></div>
                    <div className="h-4 bg-gray-800 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="  rounded-lg shadow">
            {/* Filters */}
            <div className="p-6 border-b">
                <div className="flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex flex-wrap gap-4">
                        <select
                            value={filters.category}
                            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-sm"
                        >
                            <option className="text-black" value="">
                                All Categories
                            </option>
                            <option className="text-black" value="bug">
                                Bug
                            </option>
                            <option className="text-black" value="feature">
                                Feature
                            </option>
                            <option className="text-black" value="complaint">
                                Complaint
                            </option>
                            <option className="text-black" value="praise">
                                Praise
                            </option>
                            <option className="text-black" value="question">
                                Question
                            </option>
                        </select>

                        <select
                            value={filters.sentiment}
                            onChange={(e) => setFilters({ ...filters, sentiment: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-sm"
                        >
                            <option className="text-black" value="">
                                All Sentiments
                            </option>
                            <option className="text-black" value="positive">
                                Positive
                            </option>
                            <option className="text-black" value="neutral">
                                Neutral
                            </option>
                            <option className="text-black" value="negative">
                                Negative
                            </option>
                        </select>

                        <select
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-sm"
                        >
                            <option className="text-black" value="">
                                All Statuses
                            </option>
                            <option className="text-black" value="new">
                                New
                            </option>
                            <option className="text-black" value="processing">
                                Processing
                            </option>
                            <option className="text-black" value="categorized">
                                Categorized
                            </option>
                            <option className="text-black" value="task_created">
                                Task Created
                            </option>
                            <option className="text-black" value="resolved">
                                Resolved
                            </option>
                        </select>

                        <select
                            value={filters.source}
                            onChange={(e) => setFilters({ ...filters, source: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-sm"
                        >
                            <option className="text-black" value="">
                                All Sources
                            </option>
                            <option className="text-black" value="email">
                                Email
                            </option>
                            <option className="text-black" value="csv">
                                CSV
                            </option>
                            <option className="text-black" value="manual">
                                Manual
                            </option>
                        </select>
                    </div>

                    <button
                        onClick={handleAnalyzeAll}
                        disabled={analyzing}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 text-sm"
                    >
                        {analyzing ? "Analyzing..." : "Analyze All Uncategorized"}
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="  border-b">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                Date
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                Source
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                Content
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                Category
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                Sentiment
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                Priority
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="  divide-y divide-gray-200">
                        {feedbacks.map((feedback) => (
                            <tr key={feedback.id} className="hover: ">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                                    {new Date(feedback.created_at).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className="px-2 py-1 rounded-full text-xs bg-gray-800">
                                        {feedback.source}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-white max-w-md">
                                    {feedback.subject && <div className="font-semibold mb-1">{feedback.subject}</div>}
                                    <div className="truncate">{feedback.content}</div>
                                    {feedback.sender_name && (
                                        <div className="text-xs text-white mt-1">From: {feedback.sender_name}</div>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    {feedback.category ? (
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs ${getCategoryColor(
                                                feedback.category
                                            )}`}
                                        >
                                            {feedback.category}
                                        </span>
                                    ) : (
                                        <span className="text-white">-</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    {feedback.sentiment ? (
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs ${getSentimentColor(
                                                feedback.sentiment
                                            )}`}
                                        >
                                            {getSentimentEmoji(feedback.sentiment)} {feedback.sentiment}
                                        </span>
                                    ) : (
                                        <span className="text-white">-</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    {feedback.priority ? (
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs border ${getPriorityColor(
                                                feedback.priority
                                            )}`}
                                        >
                                            {feedback.priority}
                                        </span>
                                    ) : (
                                        <span className="text-white">-</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span
                                        className={`px-2 py-1 rounded-full text-xs ${getStatusColor(feedback.status)}`}
                                    >
                                        {feedback.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    {!feedback.category && (
                                        <button
                                            onClick={() => handleAnalyzeOne(feedback.id)}
                                            className="text-blue-600 hover:text-blue-800"
                                        >
                                            Analyze
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {feedbacks.length === 0 && (
                    <div className="text-center py-12 text-white">
                        No feedback found. Try adjusting your filters or add some feedback.
                    </div>
                )}
            </div>
        </div>
    );
}

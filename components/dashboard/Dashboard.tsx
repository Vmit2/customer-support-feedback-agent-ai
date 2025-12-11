"use client";

import StatsCards from "@/components/dashboard/StatsCards";
import FeedbackForm from "@/components/feedback/FeedbackForm";
import FeedbackTable from "@/components/feedback/FeedbackTable";
import GmailImport from "@/components/feedback/GmailImport";
import UploadCSV from "@/components/feedback/UploadCSV";
import { useState } from "react";

export default function Dashboard() {
    const [activeTab, setActiveTab] = useState<"dashboard" | "manual" | "csv" | "gmail">("dashboard");
    const [refreshKey, setRefreshKey] = useState(0);

    const handleRefresh = () => {
        setRefreshKey((prev) => prev + 1);
    };

    return (
        <div className="min-h-screen  ">
            {/* Header */}
            <header className="  shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-white">Customer Support Feedback Agent</h1>
                            <p className="text-sm text-white mt-1">AI-powered feedback analysis and task automation</p>
                        </div>
                        <button
                            onClick={handleRefresh}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Refresh
                        </button>
                    </div>
                </div>
            </header>

            {/* Navigation Tabs */}
            <div className="  border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav className="flex space-x-8">
                        <button
                            onClick={() => setActiveTab("dashboard")}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === "dashboard"
                                    ? "border-blue-500 text-blue-600"
                                    : "border-transparent text-white hover:text-white hover:border-gray-300"
                            }`}
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={() => setActiveTab("manual")}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === "manual"
                                    ? "border-blue-500 text-blue-600"
                                    : "border-transparent text-white hover:text-white hover:border-gray-300"
                            }`}
                        >
                            Manual Input
                        </button>
                        <button
                            onClick={() => setActiveTab("csv")}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === "csv"
                                    ? "border-blue-500 text-blue-600"
                                    : "border-transparent text-white hover:text-white hover:border-gray-300"
                            }`}
                        >
                            Upload CSV
                        </button>
                        <button
                            onClick={() => setActiveTab("gmail")}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === "gmail"
                                    ? "border-blue-500 text-blue-600"
                                    : "border-transparent text-white hover:text-white hover:border-gray-300"
                            }`}
                        >
                            Gmail Import
                        </button>
                    </nav>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {activeTab === "dashboard" && (
                    <div className="space-y-6">
                        <StatsCards key={refreshKey} />
                        <FeedbackTable key={refreshKey} />
                    </div>
                )}

                {activeTab === "manual" && (
                    <div className="max-w-2xl">
                        <FeedbackForm onSuccess={handleRefresh} />
                    </div>
                )}

                {activeTab === "csv" && (
                    <div className="max-w-2xl">
                        <UploadCSV onSuccess={handleRefresh} />
                    </div>
                )}

                {activeTab === "gmail" && (
                    <div className="max-w-2xl">
                        <GmailImport onSuccess={handleRefresh} />
                    </div>
                )}
            </div>
        </div>
    );
}

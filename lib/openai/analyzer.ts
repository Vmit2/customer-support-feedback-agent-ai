import { AnalysisResult, CategorizationResult, openai, PriorityResult, SentimentResult } from "./client";

export async function analyzeFeedback(content: string, subject?: string): Promise<AnalysisResult> {
    const fullText = subject ? `Subject: ${subject}\n\n${content}` : content;

    const prompt = `Analyze the following customer feedback and provide:
1. Category (bug, feature, complaint, praise, or question)
2. Sentiment (positive, neutral, or negative) with a score from -1 to 1
3. Priority (low, medium, high, or critical)

For each classification, provide your confidence level (0-1) and brief reasoning.

Feedback:
${fullText}

Respond in JSON format with this structure:
{
  "categorization": {
    "category": "bug|feature|complaint|praise|question",
    "confidence": 0.0-1.0,
    "reasoning": "brief explanation"
  },
  "sentiment": {
    "sentiment": "positive|neutral|negative",
    "score": -1.0 to 1.0,
    "confidence": 0.0-1.0,
    "reasoning": "brief explanation"
  },
  "priority": {
    "priority": "low|medium|high|critical",
    "confidence": 0.0-1.0,
    "reasoning": "brief explanation"
  }
}`;

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4.1-mini",
            messages: [
                {
                    role: "system",
                    content:
                        "You are an expert customer feedback analyst. Analyze feedback accurately and provide structured JSON responses.",
                },
                {
                    role: "user",
                    content: prompt,
                },
            ],
            temperature: 0.3,
            response_format: { type: "json_object" },
        });

        const result = JSON.parse(response.choices[0].message.content || "{}");
        return result as AnalysisResult;
    } catch (error) {
        console.error("Error analyzing feedback:", error);
        throw error;
    }
}

export async function categorizeFeedback(content: string, subject?: string): Promise<CategorizationResult> {
    const fullText = subject ? `Subject: ${subject}\n\n${content}` : content;

    const prompt = `Categorize the following customer feedback into one of these categories:
- bug: Technical issues, errors, or malfunctions
- feature: Feature requests or suggestions for new functionality
- complaint: Dissatisfaction with existing features or service
- praise: Positive feedback or appreciation
- question: Questions or requests for information

Feedback:
${fullText}

Respond in JSON format:
{
  "category": "bug|feature|complaint|praise|question",
  "confidence": 0.0-1.0,
  "reasoning": "brief explanation"
}`;

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4.1-mini",
            messages: [
                {
                    role: "system",
                    content: "You are an expert at categorizing customer feedback.",
                },
                {
                    role: "user",
                    content: prompt,
                },
            ],
            temperature: 0.3,
            response_format: { type: "json_object" },
        });

        const result = JSON.parse(response.choices[0].message.content || "{}");
        return result as CategorizationResult;
    } catch (error) {
        console.error("Error categorizing feedback:", error);
        throw error;
    }
}

export async function analyzeSentiment(content: string, subject?: string): Promise<SentimentResult> {
    const fullText = subject ? `Subject: ${subject}\n\n${content}` : content;

    const prompt = `Analyze the sentiment of the following customer feedback:

Feedback:
${fullText}

Provide:
- sentiment: positive, neutral, or negative
- score: a number from -1 (very negative) to 1 (very positive)
- confidence: your confidence level (0-1)
- reasoning: brief explanation

Respond in JSON format:
{
  "sentiment": "positive|neutral|negative",
  "score": -1.0 to 1.0,
  "confidence": 0.0-1.0,
  "reasoning": "brief explanation"
}`;

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4.1-mini",
            messages: [
                {
                    role: "system",
                    content: "You are an expert at sentiment analysis.",
                },
                {
                    role: "user",
                    content: prompt,
                },
            ],
            temperature: 0.3,
            response_format: { type: "json_object" },
        });

        const result = JSON.parse(response.choices[0].message.content || "{}");
        return result as SentimentResult;
    } catch (error) {
        console.error("Error analyzing sentiment:", error);
        throw error;
    }
}

export async function determinePriority(
    content: string,
    subject?: string,
    category?: string,
    sentiment?: string
): Promise<PriorityResult> {
    const fullText = subject ? `Subject: ${subject}\n\n${content}` : content;
    const context =
        category || sentiment
            ? `\n\nContext:\nCategory: ${category || "unknown"}\nSentiment: ${sentiment || "unknown"}`
            : "";

    const prompt = `Determine the priority level for the following customer feedback:

Feedback:
${fullText}${context}

Priority levels:
- critical: System down, data loss, security issues, or severely impacting business
- high: Major functionality broken, affecting many users
- medium: Issues affecting some users or minor functionality problems
- low: Minor issues, cosmetic problems, or nice-to-have features

Respond in JSON format:
{
  "priority": "low|medium|high|critical",
  "confidence": 0.0-1.0,
  "reasoning": "brief explanation"
}`;

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4.1-mini",
            messages: [
                {
                    role: "system",
                    content: "You are an expert at prioritizing customer feedback and issues.",
                },
                {
                    role: "user",
                    content: prompt,
                },
            ],
            temperature: 0.3,
            response_format: { type: "json_object" },
        });

        const result = JSON.parse(response.choices[0].message.content || "{}");
        return result as PriorityResult;
    } catch (error) {
        console.error("Error determining priority:", error);
        throw error;
    }
}

export async function batchAnalyzeFeedback(
    feedbacks: Array<{ id: string; content: string; subject?: string }>
): Promise<Array<{ id: string; analysis: AnalysisResult }>> {
    const results: Array<{ id: string; analysis: AnalysisResult }> = [];

    for (const feedback of feedbacks) {
        try {
            const analysis = await analyzeFeedback(feedback.content, feedback.subject);
            results.push({ id: feedback.id, analysis });
        } catch (error) {
            console.error(`Error analyzing feedback ${feedback.id}:`, error);
            results.push({
                id: feedback.id,
                analysis: {
                    categorization: {
                        category: "question" as const,
                        confidence: 0,
                        reasoning: "Analysis failed",
                    },
                    sentiment: {
                        sentiment: "neutral" as const,
                        score: 0,
                        confidence: 0,
                        reasoning: "Analysis failed",
                    },
                    priority: {
                        priority: "medium" as const,
                        confidence: 0,
                        reasoning: "Analysis failed",
                    },
                },
            });
        }
    }

    return results;
}

// Placeholder for Oumi integration
export async function analyzeWithOumi(content: string, subject?: string): Promise<AnalysisResult> {
    // TODO: Implement Oumi RL model integration
    // For now, fallback to OpenAI
    console.log("Oumi integration not yet implemented, using OpenAI fallback");
    return analyzeFeedback(content, subject);
}

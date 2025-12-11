import { google } from "googleapis";

export interface GmailMessage {
    id: string;
    threadId: string;
    subject: string;
    from: string;
    to: string;
    date: string;
    body: string;
    snippet: string;
}

export class GmailClient {
    private oauth2Client;
    private gmail;

    constructor() {
        this.oauth2Client = new google.auth.OAuth2(
            process.env.GMAIL_CLIENT_ID,
            process.env.GMAIL_CLIENT_SECRET,
            process.env.GMAIL_REDIRECT_URI
        );

        // Set refresh token
        this.oauth2Client.setCredentials({
            refresh_token: process.env.GMAIL_REFRESH_TOKEN,
        });

        this.gmail = google.gmail({ version: "v1", auth: this.oauth2Client });
    }

    async getMessages(maxResults: number = 50, query?: string): Promise<GmailMessage[]> {
        try {
            const response = await this.gmail.users.messages.list({
                userId: "me",
                maxResults,
                q: query || "is:unread", // Default to unread messages
            });

            console.log("response++++++++++++++", response);

            const messages = response.data.messages || [];
            const detailedMessages: GmailMessage[] = [];

            for (const message of messages) {
                if (message.id) {
                    const detail = await this.getMessageDetail(message.id);
                    if (detail) {
                        detailedMessages.push(detail);
                    }
                }
            }

            return detailedMessages;
        } catch (error) {
            console.error("Error fetching Gmail messages:", error);
            throw error;
        }
    }

    async getMessageDetail(messageId: string): Promise<GmailMessage | null> {
        try {
            const response = await this.gmail.users.messages.get({
                userId: "me",
                id: messageId,
                format: "full",
            });

            const message = response.data;
            const headers = message.payload?.headers || [];

            const getHeader = (name: string) => {
                const header = headers.find((h) => h.name?.toLowerCase() === name.toLowerCase());
                return header?.value || "";
            };

            const subject = getHeader("Subject");
            const from = getHeader("From");
            const to = getHeader("To");
            const date = getHeader("Date");

            let body = "";
            if (message.payload?.parts) {
                // Multipart message
                for (const part of message.payload.parts) {
                    if (part.mimeType === "text/plain" && part.body?.data) {
                        body += Buffer.from(part.body.data, "base64").toString("utf-8");
                    }
                }
            } else if (message.payload?.body?.data) {
                // Simple message
                body = Buffer.from(message.payload.body.data, "base64").toString("utf-8");
            }

            return {
                id: message.id || "",
                threadId: message.threadId || "",
                subject,
                from,
                to,
                date,
                body: body || message.snippet || "",
                snippet: message.snippet || "",
            };
        } catch (error) {
            console.error(`Error fetching message ${messageId}:`, error);
            return null;
        }
    }

    async markAsRead(messageId: string): Promise<void> {
        try {
            await this.gmail.users.messages.modify({
                userId: "me",
                id: messageId,
                requestBody: {
                    removeLabelIds: ["UNREAD"],
                },
            });
        } catch (error) {
            console.error(`Error marking message ${messageId} as read:`, error);
            throw error;
        }
    }

    async getAuthUrl(): Promise<string> {
        const scopes = ["https://www.googleapis.com/auth/gmail.readonly"];
        return this.oauth2Client.generateAuthUrl({
            access_type: "offline",
            scope: scopes,
        });
    }

    async getTokenFromCode(code: string): Promise<any> {
        try {
            const { tokens } = await this.oauth2Client.getToken(code);
            return tokens;
        } catch (error) {
            console.error("Error getting tokens from code:", error);
            throw error;
        }
    }
}

export const gmailClient = new GmailClient();

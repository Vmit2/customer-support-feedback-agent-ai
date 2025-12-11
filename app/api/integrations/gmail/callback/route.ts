import { NextRequest, NextResponse } from "next/server";
import { gmailClient } from "@/lib/gmail/client";

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const code = searchParams.get("code");
        const error = searchParams.get("error");

        if (error) {
            return NextResponse.json({ success: false, error: `Google OAuth error: ${error}` }, { status: 400 });
        }

        if (!code) {
            return NextResponse.json({ success: false, error: "No authorization code received" }, { status: 400 });
        }

        // Exchange code for tokens
        const tokens = await gmailClient.getTokenFromCode(code);

        // The refresh_token should be stored in environment variables or database
        // For now, return it so the user can add it to .env.local
        return NextResponse.json({
            success: true,
            message: "Authorization successful! Add the following to your .env.local:",
            refreshToken: tokens.refresh_token,
            accessToken: tokens.access_token,
            expiresIn: tokens.expiry_date,
            note: "GMAIL_REFRESH_TOKEN=" + tokens.refresh_token,
        });
    } catch (error: any) {
        console.error("Error handling OAuth callback:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

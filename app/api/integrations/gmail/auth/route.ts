import { NextRequest, NextResponse } from "next/server";
import { gmailClient } from "@/lib/gmail/client";

export async function GET(request: NextRequest) {
    try {
        const authUrl = await gmailClient.getAuthUrl();
        return NextResponse.json({
            success: true,
            authUrl,
        });
    } catch (error: any) {
        console.error("Error generating auth URL:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

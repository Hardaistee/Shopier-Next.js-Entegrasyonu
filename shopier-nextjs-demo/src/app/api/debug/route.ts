import { NextResponse } from 'next/server';

export async function GET() {
    const API_KEY = process.env.SHOPIER_API_KEY;
    const API_SECRET = process.env.SHOPIER_API_SECRET;

    return NextResponse.json({
        api_key_set: !!API_KEY,
        api_key_preview: API_KEY ? API_KEY.substring(0, 8) + '...' : 'NOT SET',
        api_secret_set: !!API_SECRET,
        api_secret_preview: API_SECRET ? API_SECRET.substring(0, 8) + '...' : 'NOT SET',
    });
}

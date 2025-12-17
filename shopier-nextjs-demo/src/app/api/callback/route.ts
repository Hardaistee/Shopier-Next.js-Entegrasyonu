import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const API_SECRET = process.env.SHOPIER_API_SECRET || 'YOUR_API_SECRET';

        // Extract fields from Shopier POST
        const status = formData.get('status') as string;
        const platform_order_id = formData.get('platform_order_id') as string;
        const random_nr = formData.get('random_nr') as string;
        const signatureBase64 = formData.get('signature') as string;

        // Verify Signature
        // PHP: $expected = hash_hmac('SHA256', $random_nr . $order_id, $this->secret, true);
        const expectedSignature = crypto
            .createHmac('sha256', API_SECRET)
            .update(random_nr + platform_order_id)
            .digest('buffer'); // PHP returns raw binary with 'true' flag, so in Node we use buffer, but wait...

        // Correction: PHP's hashing returns binary, then Shopier sends base64 of IT? 
        // Wait, in check_shopier_response:
        // $signature = base64_decode($_POST["signature"]);
        // $expected = hash_hmac('SHA256', $random_nr . $order_id, $this->secret, true);
        // if ($signature == $expected) ...

        // So $_POST["signature"] is Base64 encoded.
        // We need to compare the RAW binary of expected vs DECODED binary of received signature.
        // OR simpler: compare Base64 of expected vs Received string.

        const expectedBase64 = crypto
            .createHmac('sha256', API_SECRET)
            .update(random_nr + platform_order_id)
            .digest('base64');

        if (signatureBase64 !== expectedBase64) {
            return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
        }

        if (status.toLowerCase() === 'success') {
            // Payment Successful
            // Redirect user to success page
            // In a real app, update DB order status here
            return NextResponse.redirect(new URL('/?status=success', request.url));
        } else {
            // Payment Failed
            return NextResponse.redirect(new URL('/?status=failed', request.url));
        }

    } catch (error) {
        console.error('Callback error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

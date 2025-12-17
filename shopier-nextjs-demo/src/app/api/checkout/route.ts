import { NextResponse } from 'next/server';
import { Shopier, OrderData } from '@/lib/shopier';

export async function POST(request: Request) {
    try {
        // In a real app, you would validate the request body, check stock, create DB order, etc.
        // For this demo, we use mock data or minimal input.

        // DEMO Credentials (REPLACE WITH REAL ONES IN .ENV)
        // Normally use process.env.SHOPIER_API_KEY
        const API_KEY = process.env.SHOPIER_API_KEY || 'YOUR_API_KEY';
        const API_SECRET = process.env.SHOPIER_API_SECRET || 'YOUR_API_SECRET';

        if (API_KEY === 'YOUR_API_KEY') {
            return NextResponse.json({ error: 'API Key not configured in .env' }, { status: 500 });
        }

        const shopier = new Shopier({
            apiKey: API_KEY,
            apiSecret: API_SECRET,
            websiteIndex: 1
        });

        const body = await request.json();

        // Create a mock order structure
        const order: OrderData = {
            platform_order_id: `ORDER-${Math.floor(Math.random() * 1000000)}`,
            total_order_value: 150.00,
            currency: 'TRY',
            products: [
                {
                    name: 'Premium Next.js Şablonu',
                    product_id: 'PROD-123',
                    product_type: 1, // Digital
                    quantity: 1,
                    price: 150.00,
                    subtotal_price: 150.00,
                    total_price: 150.00,
                    subtotal_tax: 0,
                    total_tax: 0
                }
            ],
            buyer: {
                id: 'USER-1',
                name: 'Ahmet',
                surname: 'Yılmaz',
                email: 'ahmet@example.com',
                phone: '5555555555',
                account_age: 365
            },
            billing_address: {
                address: 'Kadıköy, İstanbul',
                city: 'İstanbul',
                country: 'Turkey',
                postcode: '34000'
            },
            shipping_address: {
                address: 'Kadıköy, İstanbul',
                city: 'İstanbul',
                country: 'Turkey',
                postcode: '34000'
            }
        };

        // Calculate signature and prepare form fields
        const paymentFormData = shopier.generatePaymentForm(order);

        return NextResponse.json({
            endpoint: 'https://www.shopier.com/ShowProduct/api_pay4.php',
            formData: paymentFormData
        });

    } catch (error) {
        console.error('Checkout error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

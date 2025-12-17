/**
 * Shopier Checkout Button Component
 * 
 * Kullanıma hazır checkout butonu - projenize ekleyip hemen kullanabilirsiniz.
 * 
 * Kullanım:
 * <ShopierCheckoutButton
 *   amount={150}
 *   productName="Premium Ürün"
 *   buyerName="Ahmet"
 *   buyerSurname="Yılmaz"
 *   buyerEmail="ahmet@example.com"
 *   buyerPhone="5555555555"
 *   billingAddress="Kadıköy, İstanbul"
 *   billingCity="İstanbul"
 *   billingPostcode="34000"
 * />
 */

'use client';

import React, { useState } from 'react';

interface ShopierCheckoutButtonProps {
    // Sipariş bilgileri
    orderId?: string;
    amount: number;
    currency?: 'TRY' | 'USD' | 'EUR';

    // Ürün bilgileri (opsiyonel - belirtilmezse genel sipariş olarak gider)
    productName?: string;
    productId?: string;
    productType?: number; // 0: Fiziksel, 1: Dijital
    quantity?: number;

    // Alıcı bilgileri
    buyerId?: string;
    buyerName: string;
    buyerSurname: string;
    buyerEmail: string;
    buyerPhone: string;
    buyerAccountAge?: number;

    // Fatura adresi
    billingAddress: string;
    billingCity: string;
    billingCountry?: string;
    billingPostcode: string;

    // Teslimat adresi (opsiyonel - belirtilmezse fatura adresi kullanılır)
    shippingAddress?: string;
    shippingCity?: string;
    shippingCountry?: string;
    shippingPostcode?: string;

    // Buton özellikleri
    buttonText?: string;
    loadingText?: string;
    className?: string;
    disabled?: boolean;

    // Callback'ler
    onCheckoutStart?: () => void;
    onCheckoutError?: (error: string) => void;
}

export function ShopierCheckoutButton({
    orderId,
    amount,
    currency = 'TRY',
    productName,
    productId,
    productType = 0,
    quantity = 1,
    buyerId,
    buyerName,
    buyerSurname,
    buyerEmail,
    buyerPhone,
    buyerAccountAge = 0,
    billingAddress,
    billingCity,
    billingCountry = 'Turkey',
    billingPostcode,
    shippingAddress,
    shippingCity,
    shippingCountry,
    shippingPostcode,
    buttonText = 'Ödeme Yap',
    loadingText = 'Yönlendiriliyor...',
    className = '',
    disabled = false,
    onCheckoutStart,
    onCheckoutError
}: ShopierCheckoutButtonProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleClick = async () => {
        if (loading || disabled) return;

        setLoading(true);
        setError(null);
        onCheckoutStart?.();

        try {
            // Checkout API'ye istek gönder
            const response = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    orderId,
                    amount,
                    currency,
                    products: productName ? [{
                        name: productName,
                        productId: productId || 'PROD-1',
                        productType,
                        quantity,
                        price: amount / quantity
                    }] : undefined,
                    buyer: {
                        id: buyerId,
                        name: buyerName,
                        surname: buyerSurname,
                        email: buyerEmail,
                        phone: buyerPhone,
                        accountAge: buyerAccountAge
                    },
                    billingAddress: {
                        address: billingAddress,
                        city: billingCity,
                        country: billingCountry,
                        postcode: billingPostcode
                    },
                    shippingAddress: shippingAddress ? {
                        address: shippingAddress,
                        city: shippingCity || billingCity,
                        country: shippingCountry || billingCountry,
                        postcode: shippingPostcode || billingPostcode
                    } : undefined
                })
            });

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || 'Ödeme başlatılamadı');
            }

            // Shopier'e yönlendirmek için gizli form oluştur
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = data.endpoint;
            form.style.display = 'none';

            // Form alanlarını ekle
            Object.entries(data.formData).forEach(([key, value]) => {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = key;
                input.value = String(value);
                form.appendChild(input);
            });

            // Formu gönder
            document.body.appendChild(form);
            form.submit();

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Bilinmeyen hata';
            setError(errorMessage);
            onCheckoutError?.(errorMessage);
            setLoading(false);
        }
    };

    // Varsayılan stil
    const defaultStyle: React.CSSProperties = {
        padding: '12px 24px',
        fontSize: '16px',
        fontWeight: 600,
        color: '#ffffff',
        backgroundColor: loading || disabled ? '#6b7280' : '#2563eb',
        border: 'none',
        borderRadius: '8px',
        cursor: loading || disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s ease',
        width: '100%'
    };

    return (
        <div>
            <button
                onClick={handleClick}
                disabled={loading || disabled}
                className={className}
                style={className ? undefined : defaultStyle}
            >
                {loading ? loadingText : buttonText}
            </button>

            {error && (
                <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '8px' }}>
                    Hata: {error}
                </p>
            )}
        </div>
    );
}

export default ShopierCheckoutButton;

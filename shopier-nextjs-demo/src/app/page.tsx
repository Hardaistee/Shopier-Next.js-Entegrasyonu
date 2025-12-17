'use client';

import { useState } from 'react';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheckout = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: 'PROD-123' }) // Sending mock product ID
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Ödeme başlatılamadı');
      }

      // Create a hidden form and submit it to Shopier
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = data.endpoint;
      form.style.display = 'none'; // Hide it

      // Add inputs
      Object.keys(data.formData).forEach(key => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = data.formData[key];
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();

    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="layout">
      <main className="card animate-fade-in" style={{ width: '100%', maxWidth: '400px' }}>
        <div style={{
          height: '200px',
          background: 'linear-gradient(135deg, #2563eb, #1e40af)',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '3rem'
        }}>
          💎
        </div>

        <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', fontWeight: 700 }}>Next.js Premium Şablon</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
          Modern, hızlı ve tamamen özelleştirilebilir e-ticaret başlangıç şablonu. Shopier entegrasyonu dahildir.
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <span style={{ fontSize: '1.25rem', fontWeight: 600 }}>150.00 TL</span>
          <span style={{
            background: 'rgba(16, 185, 129, 0.2)',
            color: '#10b981',
            padding: '0.25rem 0.75rem',
            borderRadius: '99px',
            fontSize: '0.875rem'
          }}>
            Dijital Ürün
          </span>
        </div>

        {error && (
          <div style={{ color: 'var(--error)', marginBottom: '1rem', fontSize: '0.9rem' }}>
            Hata: {error}
          </div>
        )}

        <button
          onClick={handleCheckout}
          disabled={loading}
          className="btn"
          style={{ width: '100%' }}
        >
          {loading ? 'Yönlendiriliyor...' : 'Hemen Satın Al'}
        </button>

        <p style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.8rem', color: '#555' }}>
          Güvenli ödeme altyapısı Shopier ile korunmaktadır.
        </p>
      </main>
    </div>
  );
}

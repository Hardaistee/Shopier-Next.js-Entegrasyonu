# Shopier Next.js Entegrasyon Modülü

Bu proje, Shopier ödeme sistemini modern Next.js uygulamalarına entegre etmek için geliştirilmiş açık kaynak bir modüldür. WooCommerce gibi ağır altyapılara ihtiyaç duymadan, doğrudan Shopier API'si ile güvenli ödeme alabilirsiniz.

## İçindekiler

- [Proje Hakkında](#proje-hakkında)
- [Demo Uygulaması](#demo-uygulaması)
- [Modülü Kendi Projenize Entegre Etme](#modülü-kendi-projenize-entegre-etme)
- [Shopier Panel Ayarları](#shopier-panel-ayarları)
- [Kullanım Örnekleri](#kullanım-örnekleri)
- [Güvenlik](#güvenlik)
- [Sorun Giderme](#sorun-giderme)

---

## Proje Hakkında

Shopier, Türkiye'de faaliyet gösteren popüler bir ödeme altyapısı sağlayıcısı. Ancak resmi olarak sadece WooCommerce, OpenCart gibi eski nesil platformlar için hazır modüller sunuyor. Modern JavaScript framework'leri için resmi bir çözüm bulunmuyor.

Bu proje, Shopier'in PHP tabanlı WooCommerce modülünü analiz ederek aynı mantığı TypeScript ile yeniden yazıyor. Böylece Next.js, Nuxt.js veya herhangi bir modern web uygulamasında Shopier'i kullanabiliyorsunuz.

### Özellikler

- TypeScript ile yazılmış, tip güvenli kod
- Next.js App Router ile tam uyumlu
- Modüler yapı, istediğiniz projeye kolayca entegre edilebilir
- HMAC-SHA256 imza doğrulama ile güvenli
- Hazır checkout butonu komponenti
- Callback işleme ve sipariş doğrulama

---

## Demo Uygulaması

Projenin içinde çalışır durumda bir demo uygulama bulunuyor. Modülün nasıl çalıştığını görmek ve test etmek için kullanabilirsiniz.

### Demo'yu Çalıştırma

1. Proje klasörüne gidin:
```bash
cd shopier-nextjs-demo
```

2. Bağımlılıkları yükleyin:
```bash
npm install
```

3. `.env.local` dosyası oluşturun ve Shopier bilgilerinizi ekleyin:
```env
SHOPIER_API_KEY=your_api_key_here
SHOPIER_API_SECRET=your_api_secret_here
```

4. Geliştirme sunucusunu başlatın:
```bash
npm run dev
```

5. Tarayıcınızda `http://localhost:3000` adresine gidin.

### Demo'da Neler Var?

- Basit bir ürün kartı
- Satın alma butonu
- Shopier'e otomatik yönlendirme
- Callback işleme (ödeme sonucu)

Demo uygulama, modülün tüm özelliklerini gösteriyor. Kendi projenize entegre ederken bu kodu referans alabilirsiniz.

---

## Modülü Kendi Projenize Entegre Etme

Modül dosyaları `shopier-nextjs-module` klasöründe bulunuyor. Aşağıdaki adımları izleyerek kendi Next.js projenize ekleyebilirsiniz.

### Adım 1: Dosyaları Kopyalayın

Modül klasöründeki dosyaları projenize kopyalayın:

```bash
# Ana Shopier kütüphanesi
cp shopier-nextjs-module/lib/shopier.ts YOUR_PROJECT/src/lib/

# API route'ları
cp -r shopier-nextjs-module/api/checkout YOUR_PROJECT/src/app/api/
cp -r shopier-nextjs-module/api/callback YOUR_PROJECT/src/app/api/

# Opsiyonel: Hazır checkout butonu
cp shopier-nextjs-module/components/ShopierCheckoutButton.tsx YOUR_PROJECT/src/components/
```

### Adım 2: Ortam Değişkenlerini Ayarlayın

Projenizin kök dizininde `.env.local` dosyası oluşturun:

```env
SHOPIER_API_KEY=xxxxxxxxxxxxxxxxxxxxx
SHOPIER_API_SECRET=xxxxxxxxxxxxxxxxxxxxx
SHOPIER_WEBSITE_INDEX=1
NEXT_PUBLIC_APP_URL=https://siteniz.com
```

Bu değerleri Shopier panelinden alabilirsiniz:
- Shopier Panel > Entegrasyonlar > Modül Yönetimi > Modül Ayarları

### Adım 3: TypeScript Path Alias Kontrolü

`tsconfig.json` dosyanızda path alias'ların doğru olduğundan emin olun:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### Adım 4: Kullanmaya Başlayın

Artık projenizde Shopier checkout'u kullanabilirsiniz. İki yöntem var:

#### Yöntem 1: Hazır Buton Komponenti

```tsx
import { ShopierCheckoutButton } from '@/components/ShopierCheckoutButton';

export default function ProductPage() {
  return (
    <ShopierCheckoutButton
      amount={299.90}
      currency="TRY"
      productName="Premium Paket"
      buyerName="Ahmet"
      buyerSurname="Yılmaz"
      buyerEmail="ahmet@example.com"
      buyerPhone="5551234567"
      billingAddress="Kadıköy Mahallesi"
      billingCity="İstanbul"
      billingPostcode="34710"
    />
  );
}
```

#### Yöntem 2: Manuel API Çağrısı

```tsx
'use client';

export default function CustomCheckout() {
  const handlePayment = async () => {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: 299.90,
        currency: 'TRY',
        buyer: {
          name: 'Ahmet',
          surname: 'Yılmaz',
          email: 'ahmet@example.com',
          phone: '5551234567'
        },
        billingAddress: {
          address: 'Kadıköy Mahallesi',
          city: 'İstanbul',
          postcode: '34710'
        }
      })
    });

    const data = await response.json();

    // Shopier'e yönlendirme için form oluştur
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = data.endpoint;

    Object.entries(data.formData).forEach(([key, value]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = String(value);
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
  };

  return <button onClick={handlePayment}>Ödeme Yap</button>;
}
```

---

## Shopier Panel Ayarları

Modülün çalışması için Shopier panelinde bazı ayarlar yapmanız gerekiyor.

### 1. API Bilgilerini Alın

Shopier Panel > Entegrasyonlar > Modül Yönetimi > Modül Ayarları

Burada göreceğiniz:
- API Kullanıcı (API Key)
- API Şifre (API Secret)

Bu bilgileri `.env.local` dosyanıza ekleyin.

### 2. Kayıtlı Alan Adı Ekleyin

Aynı sayfada "Kayıtlı Alan Adları" bölümüne sitenizin URL'sini ekleyin:

```
https://siteniz.com
```

Geliştirme aşamasında ngrok kullanıyorsanız:
```
https://xxxx-xxxx-xxxx.ngrok-free.app
```

### 3. Geri Dönüş URL'sini Ayarlayın

"Geri Dönüş URL" bölümüne callback endpoint'inizi ekleyin:

```
https://siteniz.com/api/callback
```

Birden fazla site kullanıyorsanız, her biri için farklı satırlara ekleyin. `.env.local` dosyasındaki `SHOPIER_WEBSITE_INDEX` değeri bu sırayla eşleşmeli (1, 2, 3...).

---

## Kullanım Örnekleri

### Örnek 1: Basit Ürün Satışı

```tsx
<ShopierCheckoutButton
  amount={150}
  productName="E-kitap"
  buyerName="Mehmet"
  buyerSurname="Demir"
  buyerEmail="mehmet@mail.com"
  buyerPhone="5559876543"
  billingAddress="Beşiktaş"
  billingCity="İstanbul"
  billingPostcode="34353"
/>
```

### Örnek 2: Veritabanından Gelen Sipariş

```tsx
'use client';

import { ShopierCheckoutButton } from '@/components/ShopierCheckoutButton';

export default function CheckoutPage({ order, user }) {
  return (
    <ShopierCheckoutButton
      orderId={order.id}
      amount={order.total}
      currency="TRY"
      products={order.items.map(item => ({
        name: item.product.name,
        productId: item.product.id,
        quantity: item.quantity,
        price: item.price
      }))}
      buyerId={user.id}
      buyerName={user.firstName}
      buyerSurname={user.lastName}
      buyerEmail={user.email}
      buyerPhone={user.phone}
      buyerAccountAge={calculateAccountAge(user.createdAt)}
      billingAddress={user.address.street}
      billingCity={user.address.city}
      billingPostcode={user.address.zipCode}
    />
  );
}
```

### Örnek 3: Callback Sonrası İşlemler

`api/callback/route.ts` dosyasını düzenleyerek ödeme sonrası işlemlerinizi ekleyebilirsiniz:

```typescript
if (isSuccess) {
  // Veritabanında siparişi güncelle
  await prisma.order.update({
    where: { id: callbackData.platform_order_id },
    data: { 
      status: 'PAID',
      paymentId: callbackData.payment_id,
      paidAt: new Date()
    }
  });

  // E-posta gönder
  await sendOrderConfirmationEmail(order);

  // Stok düş
  await decreaseStock(order.items);
}
```

---

## Güvenlik

Bu modül, Shopier'in resmi PHP modülündeki güvenlik önlemlerini içeriyor.

### İmza Doğrulama

Her istek HMAC-SHA256 algoritması ile imzalanıyor. Callback'te gelen imza doğrulanmadan sipariş güncellenmez. Bu sayede sahte ödeme bildirimleri engelleniyor.

### Önemli Güvenlik Kuralları

1. **API Key ve Secret'ı asla client-side'da kullanmayın**
   - Bu değerler sadece `.env.local` dosyasında olmalı
   - Asla frontend koduna yazmayın
   - Git'e commit etmeyin (`.gitignore` kontrol edin)

2. **Fiyatları server-side hesaplayın**
   - Client'tan gelen tutarlara güvenmeyin
   - Sipariş tutarını her zaman veritabanından veya backend'den alın

3. **HTTPS kullanın**
   - Production'da mutlaka SSL sertifikası olmalı
   - Shopier callback'i HTTP'ye izin vermez

4. **Callback endpoint'ini koruyun**
   - İmza doğrulaması her zaman yapılmalı
   - Modül bunu otomatik yapıyor, kodu değiştirmeyin

---

## Sorun Giderme

### Hata: "API Key not configured"

`.env.local` dosyasının doğru konumda olduğundan emin olun (proje kök dizini). Sunucuyu yeniden başlatın:
```bash
npm run dev
```

### Hata: "Invalid signature" (Geçersiz imza)

Bu genellikle şu sebeplerden olur:
- API Secret yanlış girilmiş
- Fiyat formatı hatalı (150 yerine 150.00 olmalı)
- Callback URL'de website_index uyumsuz

Çözüm: `.env.local` dosyasını kontrol edin, Shopier panelindeki değerlerle karşılaştırın.

### Hata: "Kurulumda bir hata oldu (500)"

Shopier'e gönderilen verilerden biri eksik veya hatalı. Console'da hata loglarını kontrol edin:
```bash
# Terminal'de göreceksiniz
Checkout error: ...
```

En yaygın sebepler:
- Telefon numarası formatı (sadece rakam olmalı: "5551234567")
- Eksik zorunlu alanlar (buyer_email, billing_city vb.)

### Callback Çalışmıyor

1. Shopier panelinde Geri Dönüş URL'sini kontrol edin
2. HTTPS kullandığınızdan emin olun (ngrok geliştirme için yeterli)
3. `NEXT_PUBLIC_APP_URL` değerinin doğru olduğunu kontrol edin

### Geliştirme Ortamında Test

Ngrok kullanarak local sunucunuzu internete açın:
```bash
ngrok http 3000
```

Ngrok'un verdiği URL'yi Shopier paneline ekleyin.

---

## Katkıda Bulunma

Bu proje açık kaynak ve katkılara açık. Sorun bildirmek veya öneride bulunmak için GitHub Issues kullanabilirsiniz.

## Lisans

MIT License - İstediğiniz gibi kullanabilir, değiştirebilir ve dağıtabilirsiniz.

---

Son güncelleme: 2025

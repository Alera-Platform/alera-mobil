# Alera — Mobil İstemci

> Mobil Güvenlik ve Davranış Analizi Platformu — Sensör veri toplama uygulaması
> Bursa Teknik Üniversitesi — Bilgisayar Mühendisliği

Telefonun ivmeölçer, jiroskop ve GPS sensörlerini okuyup backend'e gönderen Expo / React Native uygulaması.

## Teknoloji Yığını

| Katman | Teknoloji |
|--------|-----------|
| Framework | Expo SDK 54 (React Native 0.81) |
| Dil | TypeScript |
| Sensörler | expo-sensors (ivme, jiroskop), expo-location (GPS) |
| Güvenli depolama | expo-secure-store (token şifreli) |
| HTTP | Axios |
| State | React Context |

## Gereksinimler

- Node.js ≥ 18
- Expo Go uygulaması (telefonda) **veya** Android/iOS emülatör
- Çalışan backend sunucusu

> **Expo Go SDK uyumluluğu:** Expo Go uygulaması yalnızca **en güncel SDK**'yı destekler. Bu proje **SDK 54** kullanır. Telefonundaki Expo Go farklı bir SDK içinse:
> - **Expo Go SDK 54 ise** → sorunsuz çalışır
> - **Expo Go daha yeni bir SDK'da ise (55+)** → projeyi `npx expo install expo@latest --fix` ile yükselt
> - Alternatif: `npx expo install --fix` her zaman paketleri kurulu SDK ile uyumlu sürümlere çeker

## Kurulum

```bash
npm install
```

### Backend adresini ayarla

`app.json` dosyasında `expo.extra.apiBaseUrl` alanını kendi ortamına göre güncelle:

```json
{
  "expo": {
    "extra": {
      "apiBaseUrl": "http://192.168.1.42:3000"
    }
  }
}
```

| Ortam | Adres |
|-------|-------|
| Android emülatör | `http://10.0.2.2:3000` |
| iOS simülatör | `http://localhost:3000` |
| Fiziksel cihaz | `http://<bilgisayar-yerel-IP>:3000` |

> Fiziksel cihaz kullanıyorsan telefon ve bilgisayar **aynı Wi-Fi ağında** olmalı. Bilgisayarının IP'sini `ipconfig` (Windows) veya `ifconfig` (Mac/Linux) ile öğrenebilirsin.
>
> Adres `app.json`'da merkezi olarak tutulur; kaynak kodu düzenlemene gerek yok.

## Çalıştırma

```bash
npm start
```

Açılan QR kodu **Expo Go** uygulamasıyla telefonundan tara, veya `a` (Android) / `i` (iOS) tuşuyla emülatörde aç.

## Uygulama Akışı

```
1. Giriş / Kayıt
        ↓
2. Cihaz Seçimi  (mevcut cihaz seç veya yeni oluştur)
        ↓
3. İzleme        (sensör toplamayı başlat/durdur)
```

## Sensör Toplama Mantığı

### Toplanan Sensörler

| Sensör | Veri | Kullanım |
|--------|------|----------|
| İvmeölçer | x, y, z (m/s²) | Düşme tespiti |
| Jiroskop | x, y, z (rad/s) | Yön değişimi |
| GPS | enlem, boylam | Konum (izin verilirse) |

> İvmeölçer verisi expo-sensors'tan **g** cinsinden gelir; backend'e gönderilmeden önce **m/s²**'ye çevrilir (×9.81).

### Buffer + Batch Gönderim

```
Sensör okuması (her ~1 sn)
        ↓
   In-memory buffer (FIFO, max 500)
        ↓
Her 5 saniyede bir flush:
   ✓ Başarılı → buffer temizlenir
   ✗ Başarısız (offline) → buffer KORUNUR, sonra tekrar denenir
        ↓
POST /api/sensor-readings (batch endpoint)
```

### Çevrimdışı Desteği (Bonus)

Ağ bağlantısı koptuğunda:
- Okumalar buffer'da birikmeye devam eder
- Her flush denemesinde gönderim tekrar denenir
- Bağlantı gelince birikmiş tüm veri otomatik gönderilir
- Buffer 500 okumayı aşarsa en eski veriler düşer (bellek koruması)

İzleme ekranında bağlantı durumu canlı gösterilir:
- 🟢 Yeşil — sunucu bağlantısı aktif
- 🟡 Sarı — çevrimdışı, veri tamponlanıyor

## Güvenlik

- JWT token `expo-secure-store` ile **şifreli** saklanır (iOS Keychain / Android Keystore)
- Token her API isteğine otomatik eklenir
- Konum ve hareket izinleri kullanıcıdan açıkça istenir

## Klasör Yapısı

```
mobile/
├── src/
│   ├── api/         # axios client + endpoint'ler
│   ├── auth/        # AuthContext
│   ├── context/     # SensorContext
│   ├── services/    # SensorCollector (buffer + flush)
│   ├── screens/     # Login, DeviceSelect, Monitoring
│   ├── types/       # backend ile uyumlu tipler
│   ├── config.ts    # backend URL ve ayarlar
│   └── theme.ts
├── App.tsx          # akış yönetimi
├── app.json         # Expo config + izinler
└── index.ts
```

## Notlar

- Bu uygulama **ön planda** veri toplar. Arka planda toplama (uygulama kapalıyken) Expo'da ek yapılandırma gerektirir; doküman bunu zorunlu kılmadığı için kapsam dışı bırakıldı.
- Emülatörde gerçek sensör verisi olmaz; emülatörün sensör simülasyon araçları kullanılabilir veya gerçek cihaz tercih edilmelidir.
- Düşme testi için telefonu (güvenli şekilde, ör. yatağa) düşürmek gerçek `accelerometer` darbesi üretir.

## Proje Yol Haritası

- ✅ Faz 0-4: Backend
- ✅ Faz 5: Web paneli
- ✅ **Faz 6:** Mobil istemci (bu repo)
- ⏭️ Faz 7: Dokümantasyon, Docker, e2e testler

## Lisans

MIT

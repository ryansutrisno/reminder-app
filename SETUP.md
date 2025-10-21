# Setup Guide Cepat - Google OAuth

## Langkah 1: Setup Google Cloud Console

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Klik "Select a project" → "NEW PROJECT"
3. Beri nama project (misal: "Pengingat Pintar App")
4. Klik "CREATE"

## Langkah 2: Aktifkan Google Calendar API

1. Di sidebar, pilih "APIs & Services" → "Library"
2. Cari "Google Calendar API"
3. Klik "Enable"

## Langkah 3: Buat OAuth Credentials

1. Pilih "APIs & Services" → "Credentials"
2. Klik "Create Credentials" → "OAuth client ID"
3. Jika diminta, klik "Configure Consent Screen" dulu:
   - Pilih "External"
   - Isi nama aplikasi: "Pengingat Pintar"
   - User support email: email Anda
   - Developer contact: email Anda
   - Klik "Save and Continue" (skip bagian lain)
4. Kembali ke buat OAuth client ID:
   - Application type: "Web application"
   - Name: "Pengingat Pintar Web"
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback`
   - Klik "Create"

## Langkah 4: Copy Credentials

Setelah berhasil, Anda akan mendapatkan:
- **Client ID** (copy ini)
- **Client Secret** (copy ini)

## Langkah 5: Setup Environment

1. Di project root, buat file `.env.local`
2. Isi dengan:
   ```env
   GOOGLE_CLIENT_ID=paste_client_id_disini
   GOOGLE_CLIENT_SECRET=paste_client_secret_disini
   GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/callback
   DATABASE_URL="file:./dev.db"
   ```

## Langkah 6: Jalankan Aplikasi

```bash
npm run dev
```

Buka `http://localhost:3000` dan login dengan Google!

## Troubleshooting

### Error "redirect_uri_mismatch"
- Pastikan redirect URI di Google Console sama persis dengan di .env.local
- Format harus: `http://localhost:3000/api/auth/callback`

### Error "access_denied"
- Pastikan Google Calendar API sudah diaktifkan
- Coba refresh browser dan login ulang

### Error "invalid_client"
- Periksa Client ID dan Client Secret
- Pastikan tidak ada spasi tambahan
# Pengingat Pintar - Aplikasi Manajemen Pengingat dengan Google Calendar

Aplikasi web untuk mengelola pengingat yang terintegrasi dengan Google Calendar. Dibangun dengan Next.js 15, TypeScript, dan Tailwind CSS.

## Fitur

- 🔐 **Login dengan Google** - Autentikasi aman menggunakan Google OAuth
- 📅 **Integrasi Google Calendar** - Sinkronisasi otomatis dengan Google Calendar
- ➕ **Tambah Pengingat** - Buat pengingat baru dengan mudah
- ✅ **Kelola Status** - Tandai pengingat sebagai selesai/belum selesai
- 🗑️ **Hapus Pengingat** - Hapus pengingat yang tidak diperlukan
- 📱 **Responsive Design** - Tampilan yang optimal di desktop dan mobile
- 🌙 **Dark Mode Support** - Dukungan untuk mode gelap

## Teknologi

- **Framework**: Next.js 15 dengan App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS dengan shadcn/ui
- **Database**: SQLite dengan Prisma ORM
- **Authentication**: Google OAuth 2.0
- **API Integration**: Google Calendar API

## Setup Instructions

### 1. Prerequisites

Pastikan Anda memiliki Node.js 18+ dan npm/yarn terinstall.

### 2. Google Cloud Setup

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Buat project baru atau pilih project yang ada
3. Aktifkan **Google Calendar API**:
   - Pilih "APIs & Services" > "Library"
   - Cari "Google Calendar API"
   - Klik "Enable"
4. Buat OAuth 2.0 Credentials:
   - Pilih "APIs & Services" > "Credentials"
   - Klik "Create Credentials" > "OAuth client ID"
   - Pilih "Web application"
   - Tambahkan Authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback` (untuk development)
     - `https://yourdomain.com/api/auth/callback` (untuk production)
5. Salin **Client ID** dan **Client Secret**

### 3. Environment Setup

1. Copy file `.env.example` ke `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` dan masukkan Google OAuth credentials:
   ```env
   GOOGLE_CLIENT_ID=your_google_client_id_here
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/callback
   DATABASE_URL="file:./dev.db"
   ```

### 4. Install Dependencies

```bash
npm install
```

### 5. Database Setup

```bash
npm run db:push
```

### 6. Run Development Server

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3000`

## Cara Penggunaan

1. **Login**: Klik tombol "Masuk dengan Google" dan berikan izin akses
2. **Tambah Pengingat**: Klik tombol "+ Tambah Pengingat" dan isi form
3. **Kelola Pengingat**: 
   - Klik lingkaran untuk menandai selesai/belum selesai
   - Klik "×" untuk menghapus pengingat
4. **Sinkronisasi**: Pengingat akan otomatis tersinkron dengan Google Calendar Anda

## API Endpoints

### Authentication
- `GET /api/auth/google` - Redirect ke Google OAuth
- `GET /api/auth/callback` - OAuth callback
- `GET /api/auth/status` - Cek status login
- `POST /api/auth/logout` - Logout

### Reminders
- `GET /api/reminders` - Get all reminders
- `POST /api/reminders` - Create new reminder
- `DELETE /api/reminders/[id]` - Delete reminder
- `PATCH /api/reminders/[id]/toggle` - Toggle reminder status

## Database Schema

### User
- `id` - Primary key
- `email` - Email user (unique)
- `name` - Nama user
- `avatar` - URL avatar
- `googleId` - Google user ID
- `accessToken` - Google OAuth access token
- `refreshToken` - Google OAuth refresh token

### Reminder
- `id` - Primary key
- `title` - Judul pengingat
- `description` - Deskripsi pengingat
- `date` - Tanggal pengingat
- `time` - Waktu pengingat
- `completed` - Status penyelesaian
- `googleEventId` - ID event di Google Calendar
- `userId` - Foreign key ke User

## Deployment

### Vercel (Recommended)

1. Push kode ke GitHub
2. Connect repository ke Vercel
3. Set environment variables di Vercel dashboard
4. Deploy

### Environment Variables untuk Production:
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI` (gunakan domain production)
- `DATABASE_URL` (Vercel akan menyediakan PostgreSQL)

## Troubleshooting

### Common Issues

1. **Google OAuth Error**
   - Pastikan redirect URI di Google Console sama dengan di environment
   - Pastikan Google Calendar API sudah diaktifkan

2. **Database Error**
   - Jalankan `npm run db:push` untuk update schema
   - Hapus file `dev.db` dan jalankan ulang jika perlu

3. **Sync Error**
   - Check token expiration - user mungkin perlu login ulang
   - Pastikan Google Calendar API permission diberikan

## Contributing

1. Fork repository
2. Buat feature branch
3. Commit changes
4. Push ke branch
5. Create Pull Request

## License

MIT License
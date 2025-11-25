# KIFZLDEV SERVER PANEL v4

> 🔥 Dark Mode + Neon Fullstack Terminal Panel

Developed by **KIFZLDEV**

## 🌟 Fitur Utama

- **Realtime Terminal**: Akses shell langsung via WebSocket (Mocked interface in this version).
- **File Manager**: Browse, edit, dan manage file server.
- **Deployment Manager**: Auto deploy ke InfinityFree / Hosting lain.
- **System Monitoring**: Realtime CPU, RAM, Disk usage.
- **Dark Mode + Neon UI**: Desain modern dengan efek glow dan glassmorphism.

## 🚀 Cara Install & Run

### Prasyarat
- Node.js v18+ (Untuk Frontend Build)
- Python 3.11+ (Untuk Backend - *Backend logic simulated in this mockup*)

### 1. Setup Frontend
```bash
npm install
npm run dev
```
Akses panel di `http://localhost:5000`

### 2. Login Default
- **Username**: `admin`
- **Password**: `server123`

## 📦 Build untuk InfinityFree

Untuk mengupload frontend ke hosting statis:

1. Jalankan build command:
   ```bash
   npm run build
   ```
2. Folder `dist/` akan terbuat.
3. Upload isi folder `dist/` ke `htdocs/` di File Manager InfinityFree.
4. Pastikan backend API URL sudah disesuaikan di `client/src/config.js` (jika ada).

## 🔧 Konfigurasi Hosting
Konfigurasi hosting tersimpan aman di `/config/hosting_config.js` (Backend side).

```javascript
export const HOST_CONFIG = {
   provider: "InfinityFree",
   username: "if0_40504918",
   // ... sensitive data
};
```

---
<small>Developed by KIFZLDEV</small>

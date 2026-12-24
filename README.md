# CafeOrder

CafeOrder adalah aplikasi pemesanan cafe berbasis QR dengan frontend React + Vite dan backend Node.js + Express.

## Stack
- Frontend: React + Vite + TypeScript
- Backend: Node.js + Express
- Database: MySQL XAMPP
- Upload gambar: Cloudinary
- Auth: JWT + bcrypt

## Arsitektur lokal
- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- MySQL: localhost:3306
- Database: `cafeorder_db`

## Requirement
- Node.js
- XAMPP
- MySQL
- Akun Cloudinary

## Setup database
1. Start Apache + MySQL di XAMPP.
2. Buka phpMyAdmin.
3. Import file [database/schema.sql](./database/schema.sql).

## Environment
### Backend
Copy atau edit [backend/.env](./backend/.env):
```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=cafeorder_db
JWT_SECRET=ganti_dengan_secret_random
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### Frontend
Copy atau edit [.env](./.env):
```env
VITE_API_URL=http://localhost:3001/api
```

## Install
```bash
npm install
cd backend
npm install
```

## Run
### Backend
```bash
npm run dev
```

### Frontend
```bash
npm run dev:frontend
```

## QR Code meja
Scan QR meja akan membuka:
```text
http://localhost:5173/menu?table=01
```

## Cloudinary
Set environment backend:
```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Upload gambar menu memakai endpoint:
```http
POST /api/uploads/menu-image
```

## Tips cek koneksi
- `GET http://localhost:3001/api/health`
- Jika MySQL mati, backend akan gagal start dengan pesan `Database connection failed`.

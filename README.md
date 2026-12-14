# `api-portofolio`

Backend API mandiri untuk website **portofolio** & admin dashboard **portofolio-cms**.

Seluruh fitur Auth (Login, Register OTP, Refresh Token, Reset Password, RBAC Roles & Permissions, Users) ditangani otomatis oleh package terpisah **`@rikkriuk/libs-auth`** (`/Users/mymac/Personal/Project/libs/libs-auth`), sedangkan modul domain spesifik (`CMS` & `Contact`) dikelola di repo ini.

---

## 1. Hubungkan `@rikkriuk/libs-auth`: Lokal Dev vs GitHub

### Mode Development Lokal (tanpa push ke GitHub dulu)
Saat ini `package.json` menunjuk langsung ke folder lokal `"file:../libs/libs-auth"`.
Setiap kali Anda mengubah kode di `/Users/mymac/Personal/Project/libs/libs-auth/src`, jalankan perintah cepat berikut agar `dist` & `resources` langsung tersinkron ke `api-portofolio` dalam < 1 detik:

```bash
cd /Users/mymac/Personal/Project/api-portofolio
yarn libs:sync
yarn dev
```

Atau jalankan watch compile di terminal terpisah:
```bash
# Terminal 1:
cd /Users/mymac/Personal/Project/libs/libs-auth && yarn build:watch

# Terminal 2 (sinkronkan hasil build & jalankan api):
cd /Users/mymac/Personal/Project/api-portofolio && yarn libs:sync && yarn dev
```

### Mode Production / GitHub (untuk Push & Deploy ke VPS)
Setelah `libs-auth` Anda push ke repo GitHub Public (mis. `https://github.com/<USERNAME>/libs-auth`):
1. Ubah dependency di `package.json` (atau langsung jalankan `yarn add`) ke tag rilis GitHub:
   ```bash
   yarn add "git+https://github.com/<USERNAME>/libs-auth.git#v1.0.0"
   ```
   Untuk update versi di masa depan setelah push tag baru (mis. `v1.0.1`):
   ```bash
   yarn upgrade @rikkriuk/libs-auth
   # atau:
   yarn add "git+https://github.com/<USERNAME>/libs-auth.git#v1.0.1"
   ```
2. Jika ingin kembali ke mode lokal lagi sewaktu-waktu:
   ```bash
   yarn add file:../libs/libs-auth
   ```

---

## 2. Menjalankan di Lokal

```bash
cd /Users/mymac/Personal/Project/api-portofolio
cp .env.example .env
yarn install

# Jalankan migrasi Auth (dari libs-auth) + Portfolio CMS dalam 1 perintah:
yarn db:migrate

# Jalankan seeder Roles, Super Admin, Sync Permissions & Konten Portofolio awal:
yarn db:seed

# Jalankan server API (http://localhost:3002):
yarn dev
```

Swagger API Docs tersedia di `http://localhost:3002/docs`.

---

## 3. Deploy ke NAT VPS (4 GB) + Cloudflare Tunnel

1. Pastikan di `package.json` dependency `@rikkriuk/libs-auth` sudah diarahkan ke URL GitHub Public (`git+https://github.com/...`).
2. Di VPS, clone repo `api-portofolio` & buat `.env`:
   ```bash
   cp .env.example .env
   nano .env
   ```
   Isi `DB_PASSWORD`, `JWT_SECRET`, `OTP_SECRET`, `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD`, `CORS_ORIGINS` (mis. `https://rikkriuk.dev,https://cms.rikkriuk.dev`), dan `CLOUDFLARE_TUNNEL_TOKEN`.
3. Build & jalankan Docker:
   ```bash
   docker compose up -d --build
   docker compose exec api yarn db:migrate
   docker compose exec api yarn db:seed
   docker compose --profile tunnel up -d
   ```
4. Pada **Cloudflare Zero Trust -> Tunnels -> Public Hostname**:
   - Subdomain: `api` (mis. `https://api.namadomain.my.id`)
   - Service Type: `HTTP`
   - URL: `api:3002`

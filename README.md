# Sistem Website Profil & LMS Sekolah XYZ

Ekosistem digital sekolah terpadu dalam satu **Turborepo Monorepo** (`pnpm` + TypeScript Strict) yang memisahkan portal publik (`apps/web`) dan portal operasional privat (`apps/lms`) dengan *Single Source of Truth* di `apps/api` (NestJS Modular Monolith + PostgreSQL/Prisma).

## Arsitektur Monorepo

| Workspace | Port | Deskripsi |
| :--- | :--- | :--- |
| `apps/web` | `3000` | Website Profil Sekolah (Public, ISR, SEO, Direktori Guru, Berita, PPDB) |
| `apps/lms` | `3001` | Dashboard LMS & Keuangan (Private, Scoped Multi-Role RBAC, CBT, BK, Rapor, SPP) |
| `apps/api` | `4000` | Backend NestJS Modular Monolith (`/api/v1/*`, `RouterExplorer`, Prisma ORM) |
| `packages/ui` | - | Shared UI components (`@sekolah-xyz/ui`) |
| `packages/types` | - | Shared Enums & DTO interfaces (`@sekolah-xyz/types`) |

## Fitur Utama
- **Scoped Multi-Role RBAC:** Satu akun dapat memiliki beberapa role (`user_roles` dengan `scope_type`: `GLOBAL`, `CLASS`, `SUBJECT`, `ORG`).
- **Smart Auth Bridge:** Cookie `HttpOnly` lintas subdomain sehingga `apps/web` mendeteksi sesi aktif dari `apps/lms`.
- **Resilient CBT Engine:** Caching soal & antrean penilaian asinkron via Redis/BullMQ (dengan *in-process fallback*), pengacakan soal/opsi, *server-authoritative timer*, *auto-save*, dan deteksi pindah tab.
- **2-Layer Attendance & Deteksi Bolos Otomatis:** Presensi harian + QR dinamis 30 detik (HMAC-SHA256) + deteksi bolos otomatis yang mencatat poin ke Modul BK dan alert ke Wali Kelas, Guru BK, dan Orang Tua.
- **Immutable Financial Ledger & Idempotent SPP Webhook:** Pengeluaran Kas Kelas > Rp 100.000 butuh persetujuan Wali Kelas, pembatalan hanya via *Void/Reversal* + `audit_logs`, serta verifikasi *signature* + *idempotencyKey* pada webhook pembayaran SPP.
- **PPDB Auto-Convert:** Pendaftar berstatus `ACCEPTED` otomatis dibuatkan akun `MURID`.

## Menjalankan Secara Lokal

```bash
cp .env.example .env
pnpm install
pnpm --filter @sekolah-xyz/api exec prisma migrate dev
pnpm db:seed
pnpm dev
```

## Pengujian & Kualitas Kode

```bash
pnpm -r typecheck
pnpm --filter @sekolah-xyz/api test
```

- Koleksi Postman: [`docs/sekolah-xyz.postman_collection.json`](docs/sekolah-xyz.postman_collection.json)
- Load test k6: [`docs/k6-cbt-webhook-loadtest.js`](docs/k6-cbt-webhook-loadtest.js)

## Akun Demo Ter-seed (Password: `Password123!`)
- **Super Admin:** `admin@sekolahxyz.sch.id`
- **Kepala Sekolah:** `kepsek@sekolahxyz.sch.id`
- **Admin Humas:** `humas@sekolahxyz.sch.id`
- **Wali Kelas:** `ratna.guru@sekolahxyz.sch.id`
- **Guru Mapel:** `hendra.fisika@sekolahxyz.sch.id`
- **Guru BK:** `bk@sekolahxyz.sch.id`
- **Bendahara Sekolah:** `tu.keuangan@sekolahxyz.sch.id`
- **Bendahara Kelas:** `siti.murid@sekolahxyz.sch.id`
- **Murid:** `andi.murid@sekolahxyz.sch.id`
- **Orang Tua:** `ortu.andi@sekolahxyz.sch.id`

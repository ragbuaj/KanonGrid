import type { Module } from '../types';

export const database: Module = {
  id: 'database',
  code: 'DB',
  name: { id: 'Database & Data', en: 'Database & Data' },
  description: {
    id: 'Skema, migrasi, query, transaksi, dan backup supaya data tetap benar, cepat, dan bisa dipulihkan.',
    en: 'Schema, migrations, queries, transactions, and backups so data stays correct, fast, and recoverable.',
  },
  diagram: {
    title: { id: 'Migrasi expand–contract tanpa downtime', en: 'Zero-downtime expand–contract migration' },
    rows: [
      [{ id: 'e', label: { id: '1. Expand', en: '1. Expand' }, sub: { id: 'tambah kolom baru (nullable)', en: 'add new nullable column' }, tone: 'primary' }],
      [{ id: 'w', label: { id: '2. Tulis ke dua kolom', en: '2. Dual write' }, sub: { id: 'deploy kode baru', en: 'deploy new code' }, tone: 'accent' }],
      [{ id: 'b', label: { id: '3. Backfill data lama', en: '3. Backfill old rows' }, sub: { id: 'bertahap per batch', en: 'in batches' }, tone: 'accent' }],
      [{ id: 'r', label: { id: '4. Baca dari kolom baru', en: '4. Read from new column' }, tone: 'success' }],
      [{ id: 'c', label: { id: '5. Contract', en: '5. Contract' }, sub: { id: 'hapus kolom lama', en: 'drop old column' }, tone: 'warning' }],
    ],
    edges: [
      { from: 'e', to: 'w' },
      { from: 'w', to: 'b' },
      { from: 'b', to: 'r' },
      { from: 'r', to: 'c' },
    ],
    caption: {
      id: 'Di setiap langkah, kode versi lama dan baru tetap bisa berjalan bersamaan.',
      en: 'At every step, old and new code versions can run side by side.',
    },
  },
  practices: [
    {
      id: 'db-safe-migrations',
      priority: 'must',
      title: { id: 'Migrasi versioned dan backward compatible', en: 'Versioned, backward-compatible migrations' },
      summary: {
        id: 'Semua perubahan skema lewat file migrasi di repo, dan aman dijalankan saat versi lama aplikasi masih hidup.',
        en: 'Every schema change goes through migration files in the repo and is safe while the old app version is still running.',
      },
      why: {
        id: 'Saat deploy, ada jeda ketika kode lama dan baru berjalan bersamaan. Rename atau drop kolom langsung bisa membuat kode lama error.',
        en: 'During a deploy, old and new code run at the same time. Renaming or dropping a column directly breaks the old code.',
      },
      how: {
        id: [
          'Pakai alat migrasi (golang-migrate, Flyway, Prisma Migrate) dan jangan ubah skema manual di production.',
          'Pecah perubahan breaking dengan pola expand–contract.',
          'Untuk tabel besar, buat index secara CONCURRENTLY dan hindari lock panjang.',
        ],
        en: [
          'Use a migration tool (golang-migrate, Flyway, Prisma Migrate) and never change production schema by hand.',
          'Split breaking changes using the expand–contract pattern.',
          'On large tables, build indexes CONCURRENTLY and avoid long locks.',
        ],
      },
      avoid: {
        id: ['ALTER TABLE yang mengunci tabel besar di jam sibuk', 'Rename kolom dalam satu langkah'],
        en: ['ALTER TABLE statements that lock big tables during peak hours', 'Renaming a column in a single step'],
      },
      example: {
        lang: 'sql',
        code: `-- aman di PostgreSQL untuk tabel besar
CREATE INDEX CONCURRENTLY idx_orders_user_id ON orders (user_id);`,
      },
      tags: ['migration', 'schema', 'expand contract', 'zero downtime'],
    },
    {
      id: 'db-indexes',
      priority: 'must',
      title: { id: 'Index berdasarkan pola query', en: 'Index for your query patterns' },
      summary: {
        id: 'Buat index untuk kolom yang sering dipakai di WHERE, JOIN, dan ORDER BY, lalu cek dengan EXPLAIN.',
        en: 'Index columns used in WHERE, JOIN, and ORDER BY, and confirm with EXPLAIN.',
      },
      why: {
        id: 'Tanpa index, database membaca seluruh tabel. Query yang cepat dengan 1.000 baris bisa butuh puluhan detik dengan 10 juta baris.',
        en: 'Without indexes, the database scans the whole table. A query that is fast at 1,000 rows can take tens of seconds at 10 million.',
      },
      how: {
        id: [
          'Pakai EXPLAIN ANALYZE untuk query penting dan perhatikan Seq Scan pada tabel besar.',
          'Untuk index gabungan, taruh kolom dengan filter kesamaan (=) di depan.',
          'Hapus index yang tidak pernah dipakai karena memperlambat INSERT/UPDATE.',
        ],
        en: [
          'Run EXPLAIN ANALYZE on important queries and watch for Seq Scans on big tables.',
          'In composite indexes, put equality-filtered columns first.',
          'Drop unused indexes because they slow down INSERT/UPDATE.',
        ],
      },
      tags: ['index', 'explain', 'query performance', 'postgres'],
    },
    {
      id: 'db-avoid-n-plus-one',
      priority: 'must',
      title: { id: 'Hindari N+1 query', en: 'Avoid N+1 queries' },
      summary: {
        id: 'Ambil data relasi dalam satu query (JOIN atau WHERE IN), bukan satu query per baris.',
        en: 'Fetch related data in one query (JOIN or WHERE IN), not one query per row.',
      },
      why: {
        id: 'Menampilkan 100 order lalu mengambil user masing-masing satu per satu berarti 101 query. Di production, ini sering jadi penyebab utama halaman lambat.',
        en: 'Listing 100 orders and fetching each user one by one means 101 queries. In production this is a top cause of slow pages.',
      },
      how: {
        id: [
          'Pakai eager loading di ORM atau query batch dengan WHERE id IN (...).',
          'Untuk GraphQL, pakai DataLoader.',
          'Pantau jumlah query per request di tracing atau log development.',
        ],
        en: [
          'Use ORM eager loading or batch queries with WHERE id IN (...).',
          'For GraphQL, use DataLoader.',
          'Track queries per request in tracing or dev logs.',
        ],
      },
      diagram: {
        title: { id: 'N+1 vs batch', en: 'N+1 vs batch' },
        rows: [
          [
            { id: 'a1', label: { id: 'SELECT orders', en: 'SELECT orders' }, sub: { id: '1 query', en: '1 query' }, tone: 'danger' },
            { id: 'b1', label: { id: 'SELECT orders', en: 'SELECT orders' }, sub: { id: '1 query', en: '1 query' }, tone: 'success' },
          ],
          [
            { id: 'a2', label: { id: 'SELECT user × 100', en: 'SELECT user × 100' }, sub: { id: '100 query', en: '100 queries' }, tone: 'danger' },
            { id: 'b2', label: { id: 'SELECT users WHERE id IN', en: 'SELECT users WHERE id IN' }, sub: { id: '1 query', en: '1 query' }, tone: 'success' },
          ],
        ],
        edges: [
          { from: 'a1', to: 'a2' },
          { from: 'b1', to: 'b2' },
        ],
        caption: { id: 'Kiri: 101 query. Kanan: 2 query untuk data yang sama.', en: 'Left: 101 queries. Right: 2 queries for the same data.' },
      },
      tags: ['n+1', 'orm', 'eager loading', 'dataloader'],
    },
    {
      id: 'db-transactions',
      priority: 'must',
      title: { id: 'Gunakan transaksi untuk perubahan yang saling terkait', en: 'Use transactions for related changes' },
      summary: {
        id: 'Perubahan yang harus berhasil atau gagal bersama dibungkus dalam satu transaksi.',
        en: 'Changes that must succeed or fail together go in one transaction.',
      },
      why: {
        id: 'Tanpa transaksi, error di tengah jalan bisa meninggalkan data setengah jadi, misalnya stok sudah berkurang tapi order tidak tercatat.',
        en: 'Without a transaction, a mid-way error can leave half-done data, like stock reduced but no order recorded.',
      },
      how: {
        id: [
          'Jaga transaksi tetap singkat. Jangan panggil API eksternal di dalam transaksi.',
          'Pahami isolation level; pakai SELECT ... FOR UPDATE atau optimistic locking untuk mencegah race condition.',
        ],
        en: [
          "Keep transactions short. Don't call external APIs inside them.",
          'Understand isolation levels; use SELECT ... FOR UPDATE or optimistic locking to prevent races.',
        ],
      },
      tags: ['transaction', 'acid', 'isolation', 'consistency'],
    },
    {
      id: 'db-optimistic-locking',
      priority: 'should',
      title: { id: 'Optimistic locking untuk update bersamaan', en: 'Optimistic locking for concurrent updates' },
      summary: {
        id: 'Tambahkan kolom version dan pastikan update gagal kalau datanya sudah diubah orang lain.',
        en: 'Add a version column and make updates fail if someone else changed the row first.',
      },
      why: {
        id: 'Dua admin yang mengedit data yang sama bisa saling menimpa tanpa sadar (lost update).',
        en: "Two admins editing the same record can silently overwrite each other's changes (lost update).",
      },
      how: {
        id: ['UPDATE ... SET version = version + 1 WHERE id = $1 AND version = $2.', 'Kalau 0 baris berubah, balas 409 Conflict dan minta user memuat ulang.'],
        en: ['UPDATE ... SET version = version + 1 WHERE id = $1 AND version = $2.', 'If 0 rows changed, return 409 Conflict and ask the user to reload.'],
      },
      example: {
        lang: 'sql',
        code: `UPDATE products
SET price = $3, version = version + 1
WHERE id = $1 AND version = $2;`,
      },
      tags: ['optimistic locking', 'concurrency', 'version', 'lost update'],
    },
    {
      id: 'db-connection-pool',
      priority: 'should',
      title: { id: 'Atur connection pool dengan benar', en: 'Size the connection pool correctly' },
      summary: {
        id: 'Batasi koneksi per instance supaya total koneksi tidak melebihi kemampuan database.',
        en: 'Cap connections per instance so the total stays within what the database can handle.',
      },
      why: {
        id: 'Saat aplikasi di-scale ke 20 instance dengan pool 50, database harus melayani 1.000 koneksi dan bisa tumbang.',
        en: 'Scale to 20 instances with a pool of 50 each and the database must serve 1,000 connections, which can bring it down.',
      },
      how: {
        id: [
          'Hitung: jumlah instance × ukuran pool < max_connections dikurangi cadangan.',
          'Pakai PgBouncer atau RDS Proxy untuk banyak instance atau serverless.',
          'Set timeout untuk mendapatkan koneksi dan untuk query.',
        ],
        en: [
          'Do the math: instances × pool size < max_connections minus headroom.',
          'Use PgBouncer or RDS Proxy for many instances or serverless.',
          'Set timeouts for acquiring connections and for queries.',
        ],
      },
      tags: ['connection pool', 'pgbouncer', 'max connections'],
    },
    {
      id: 'db-backup-restore',
      priority: 'must',
      title: { id: 'Backup otomatis dan uji restore', en: 'Automated backups with tested restores' },
      summary: {
        id: 'Backup tanpa uji restore belum bisa disebut backup.',
        en: "A backup you've never restored isn't a backup yet.",
      },
      why: {
        id: 'Banyak tim baru tahu backup-nya rusak atau tidak lengkap saat benar-benar butuh.',
        en: 'Many teams discover their backups are broken or incomplete only when they really need them.',
      },
      how: {
        id: [
          'Aktifkan point-in-time recovery (PITR) dan simpan backup di region/akun berbeda.',
          'Latih restore secara berkala dan catat berapa lama prosesnya (RTO) serta berapa data yang hilang (RPO).',
          'Lindungi backup dari penghapusan, misalnya dengan object lock.',
        ],
        en: [
          'Enable point-in-time recovery (PITR) and keep copies in a different region/account.',
          'Practice restores regularly and record how long they take (RTO) and how much data is lost (RPO).',
          'Protect backups from deletion, e.g. with object lock.',
        ],
      },
      tags: ['backup', 'restore', 'pitr', 'rto', 'rpo', 'disaster recovery'],
    },
    {
      id: 'db-constraints',
      priority: 'should',
      title: { id: 'Jaga integritas dengan constraint database', en: 'Enforce integrity with database constraints' },
      summary: {
        id: 'Pakai NOT NULL, UNIQUE, FOREIGN KEY, dan CHECK, jangan hanya mengandalkan validasi di aplikasi.',
        en: 'Use NOT NULL, UNIQUE, FOREIGN KEY, and CHECK instead of relying only on app validation.',
      },
      why: {
        id: 'Race condition, script manual, atau bug bisa melewati validasi aplikasi. Constraint adalah penjaga terakhir yang selalu aktif.',
        en: 'Race conditions, manual scripts, or bugs can bypass app validation. Constraints are the last guard that is always on.',
      },
      how: {
        id: ['Contoh: UNIQUE (tenant_id, email), CHECK (amount >= 0).', 'Simpan uang sebagai integer/decimal, bukan float.'],
        en: ['Examples: UNIQUE (tenant_id, email), CHECK (amount >= 0).', 'Store money as integer/decimal, not float.'],
      },
      tags: ['constraint', 'unique', 'foreign key', 'integrity'],
    },
    {
      id: 'db-retention',
      priority: 'nice',
      title: { id: 'Atur retensi dan arsip data lama', en: 'Plan retention and archiving' },
      summary: {
        id: 'Tentukan berapa lama data disimpan, lalu arsipkan atau hapus data yang sudah lewat masa simpan.',
        en: 'Decide how long data is kept, then archive or delete data past that period.',
      },
      why: {
        id: 'Tabel yang terus membesar memperlambat query, backup, dan migrasi, serta menambah risiko kalau bocor.',
        en: 'Ever-growing tables slow queries, backups, and migrations, and increase exposure in a breach.',
      },
      how: {
        id: ['Pakai partisi berdasarkan waktu untuk tabel log/event.', 'Jalankan job pembersihan terjadwal dalam batch kecil.'],
        en: ['Use time-based partitions for log/event tables.', 'Run scheduled cleanup jobs in small batches.'],
      },
      tags: ['retention', 'archive', 'partition', 'cleanup'],
    },
  ],
};

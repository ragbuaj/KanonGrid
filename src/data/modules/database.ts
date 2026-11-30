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
      scenario: {
        id: 'Tim toko online menjalankan CREATE INDEX biasa pada tabel orders berisi 40 juta baris pukul 11.00. Index biasa mengunci tabel dari INSERT dan UPDATE selama proses berjalan, sehingga checkout gagal selama 25 menit di jam sibuk. CREATE INDEX CONCURRENTLY memakan waktu lebih lama, tapi tabel tetap bisa ditulis selama index dibangun.',
        en: 'An online store team ran a plain CREATE INDEX on a 40-million-row orders table at 11:00. A plain index build blocks INSERT and UPDATE on the table while it runs, so checkout failed for 25 minutes during peak hours. CREATE INDEX CONCURRENTLY takes longer, but the table stays writable while the index is built.',
      },
      references: [
        { label: 'PostgreSQL — CREATE INDEX (Building Indexes Concurrently)', url: 'https://www.postgresql.org/docs/current/sql-createindex.html' },
        { label: 'Martin Fowler — ParallelChange (expand–contract)', url: 'https://martinfowler.com/bliki/ParallelChange.html' },
      ],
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
      scenario: {
        id: 'Halaman "pesanan saya" di aplikasi food delivery mencari berdasarkan user_id tanpa index. Saat tabel masih 50.000 baris query-nya 20 ms, tapi setelah dua tahun dan 30 juta baris, query yang sama butuh 12 detik dan aplikasi terasa macet. EXPLAIN ANALYZE langsung menunjukkan Seq Scan, dan satu index (user_id, created_at) mengembalikannya ke beberapa milidetik.',
        en: 'The "my orders" page in a food delivery app searched by user_id with no index. At 50,000 rows the query took 20 ms, but two years and 30 million rows later the same query took 12 seconds and the app felt frozen. EXPLAIN ANALYZE immediately showed a Seq Scan, and one index on (user_id, created_at) brought it back to a few milliseconds.',
      },
      references: [
        { label: 'PostgreSQL — Using EXPLAIN', url: 'https://www.postgresql.org/docs/current/using-explain.html' },
        { label: 'Use The Index, Luke — SQL indexing guide', url: 'https://use-the-index-luke.com/' },
      ],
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
      scenario: {
        id: 'Dashboard admin aplikasi HR menampilkan 200 karyawan, lalu mengambil data departemen tiap karyawan satu per satu. Satu halaman memicu 201 query dan butuh 4 detik, padahal setiap query-nya cepat. Eager loading (satu query untuk karyawan, satu query WHERE id IN untuk departemen) membuatnya 2 query dan selesai di bawah 200 ms.',
        en: 'An HR app admin dashboard listed 200 employees, then fetched each employee\'s department one by one. One page triggered 201 queries and took 4 seconds, even though each query was fast. Eager loading (one query for employees, one WHERE id IN query for departments) makes it 2 queries, finishing in under 200 ms.',
      },
      references: [
        { label: 'GraphQL — DataLoader', url: 'https://github.com/graphql/dataloader' },
        { label: 'Rails Guides — Eager Loading Associations', url: 'https://guides.rubyonrails.org/active_record_querying.html' },
      ],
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
      scenario: {
        id: 'Proses checkout di toko online mengurangi stok, lalu membuat order, lalu memotong saldo dompet, sebagai tiga query terpisah. Server restart di antara langkah kedua dan ketiga, sehingga 120 order tercatat tanpa pembayaran dan stoknya ikut tertahan. Membungkus ketiganya dalam satu transaksi membuat semuanya berhasil bersama atau batal bersama.',
        en: 'An online store checkout reduced stock, created an order, then charged the wallet balance as three separate queries. The server restarted between the second and third steps, leaving 120 orders recorded without payment and their stock held. Wrapping all three in one transaction makes them succeed together or roll back together.',
      },
      references: [
        { label: 'PostgreSQL — Transactions (tutorial)', url: 'https://www.postgresql.org/docs/current/tutorial-transactions.html' },
        { label: 'PostgreSQL — Transaction Isolation', url: 'https://www.postgresql.org/docs/current/transaction-iso.html' },
      ],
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
      scenario: {
        id: 'Dua admin toko online membuka halaman edit produk yang sama. Admin A mengubah harga menjadi Rp150.000, lalu admin B yang masih memegang data lama menyimpan perubahan deskripsi, dan harga ikut kembali ke Rp120.000 tanpa ada yang sadar. Dengan kolom version, simpanan admin B ditolak dengan 409 dan ia diminta memuat ulang data terbaru.',
        en: 'Two online store admins opened the same product edit page. Admin A changed the price to Rp150,000, then admin B, still holding the old data, saved a description change, and the price silently reverted to Rp120,000. With a version column, admin B\'s save is rejected with 409 and they are asked to reload the latest data.',
      },
      references: [
        { label: 'Martin Fowler — Optimistic Offline Lock (PoEAA)', url: 'https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html' },
      ],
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
      scenario: {
        id: 'Saat promo gajian, autoscaler menaikkan API toko online dari 10 ke 40 pod, masing-masing dengan pool 25 koneksi. Total 1.000 koneksi melewati max_connections PostgreSQL yang hanya 500, dan pod baru gagal start sehingga trafik malah makin tertumpuk. PgBouncer di depan database, plus pool yang lebih kecil per pod, menjaga jumlah koneksi tetap di bawah batas.',
        en: 'During a payday promo, the autoscaler grew an online store API from 10 to 40 pods, each with a 25-connection pool. The total of 1,000 connections exceeded PostgreSQL\'s max_connections of 500, and new pods failed to start, piling traffic up even more. PgBouncer in front of the database, plus smaller per-pod pools, keeps the connection count under the limit.',
      },
      references: [
        { label: 'HikariCP Wiki — About Pool Sizing', url: 'https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing' },
        { label: 'PgBouncer — Lightweight connection pooler for PostgreSQL', url: 'https://www.pgbouncer.org/' },
      ],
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
      scenario: {
        id: 'Pada 31 Januari 2017, seorang engineer GitLab.com tanpa sengaja menghapus direktori data di server database utama. Saat mencoba restore, tim mendapati beberapa mekanisme backup ternyata tidak berjalan atau tidak bisa dipakai, sehingga data production sekitar 6 jam hilang dan dipulihkan dari snapshot yang kebetulan dibuat untuk staging. Latihan restore rutin akan membongkar backup yang rusak jauh sebelum dibutuhkan.',
        en: 'On 31 January 2017, a GitLab.com engineer accidentally deleted the data directory on the primary database server. When restoring, the team found several backup mechanisms were not running or not usable, so about 6 hours of production data was lost and recovered from a snapshot that happened to be made for staging. Regular restore drills would have exposed the broken backups long before they were needed.',
      },
      references: [
        { label: 'GitLab — Postmortem of database outage of January 31', url: 'https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/' },
        { label: 'PostgreSQL — Continuous Archiving and Point-in-Time Recovery', url: 'https://www.postgresql.org/docs/current/continuous-archiving.html' },
      ],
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
      scenario: {
        id: 'Aplikasi SaaS mengecek "email sudah dipakai?" di kode sebelum INSERT user. Saat dua tab pendaftaran dikirim hampir bersamaan, keduanya lolos pengecekan, lahir dua akun dengan email sama, dan login jadi kacau. UNIQUE (tenant_id, email) di database menolak insert kedua, apa pun yang terjadi di aplikasi.',
        en: 'A SaaS app checked "is this email taken?" in code before inserting a user. When two sign-up tabs submitted almost at the same time, both passed the check, two accounts with the same email were created, and logins became a mess. UNIQUE (tenant_id, email) in the database rejects the second insert no matter what happens in the app.',
      },
      references: [
        { label: 'PostgreSQL — Constraints', url: 'https://www.postgresql.org/docs/current/ddl-constraints.html' },
      ],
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
      scenario: {
        id: 'Tabel activity_log di aplikasi kasir tumbuh 2 juta baris per hari tanpa pernah dibersihkan, dan setelah 3 tahun ukurannya 900 GB. Backup harian butuh 7 jam dan migrasi sederhana tidak bisa dijalankan. Partisi per bulan plus kebijakan simpan 12 bulan membuat data lama cukup dihapus dengan DROP partisi dalam hitungan detik.',
        en: 'A point-of-sale app\'s activity_log table grew by 2 million rows a day and was never cleaned up, reaching 900 GB after 3 years. Daily backups took 7 hours and simple migrations could not run. Monthly partitions plus a 12-month retention policy let old data be removed by dropping a partition in seconds.',
      },
      references: [
        { label: 'PostgreSQL — Table Partitioning', url: 'https://www.postgresql.org/docs/current/ddl-partitioning.html' },
      ],
      tags: ['retention', 'archive', 'partition', 'cleanup'],
    },
  ],
};

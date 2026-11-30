import type { Module } from '../types';

export const concurrency: Module = {
  id: 'concurrency',
  code: 'CC',
  name: { id: 'Concurrency & Konsistensi Data', en: 'Concurrency & Data Consistency' },
  description: {
    id: 'Menjaga data tetap benar saat banyak request mengubah hal yang sama di waktu bersamaan: race condition, lost update, dan double booking.',
    en: 'Keeping data correct when many requests change the same thing at once: race conditions, lost updates, and double bookings.',
  },
  diagram: {
    title: { id: 'Lost update: dua request, stok tinggal 1', en: 'Lost update: two requests, 1 item left' },
    rows: [
      [
        { id: 'a1', label: { id: 'Request A baca stok', en: 'Request A reads stock' }, sub: { id: 'stok = 1', en: 'stock = 1' }, tone: 'primary' },
        { id: 'b1', label: { id: 'Request B baca stok', en: 'Request B reads stock' }, sub: { id: 'stok = 1', en: 'stock = 1' }, tone: 'accent' },
      ],
      [
        { id: 'a2', label: { id: 'A tulis stok = 0', en: 'A writes stock = 0' }, tone: 'primary' },
        { id: 'b2', label: { id: 'B tulis stok = 0', en: 'B writes stock = 0' }, tone: 'accent' },
      ],
      [{ id: 'bad', label: { id: '2 pesanan, barang cuma 1', en: '2 orders, only 1 item' }, sub: { id: 'cek dan tulis tidak atomik', en: 'check and write are not atomic' }, tone: 'danger' }],
    ],
    edges: [
      { from: 'a1', to: 'a2' },
      { from: 'b1', to: 'b2' },
      { from: 'a2', to: 'bad' },
      { from: 'b2', to: 'bad' },
    ],
  },
  practices: [
    {
      id: 'cc-atomic-update',
      priority: 'must',
      title: { id: 'Gabungkan cek dan ubah dalam satu operasi atomik', en: 'Combine check and change into one atomic operation' },
      summary: {
        id: 'Daripada baca dulu lalu tulis, biarkan database mengecek syaratnya di dalam UPDATE yang sama.',
        en: 'Instead of reading then writing, let the database check the condition inside the same UPDATE.',
      },
      why: {
        id: 'Pola "baca stok, kalau cukup kurangi" aman saat dites sendirian, tapi saat flash sale dua request bisa sama-sama melihat stok 1 dan dua-duanya berhasil.',
        en: 'The "read stock, decrement if enough" pattern works in solo tests, but during a flash sale two requests can both see stock 1 and both succeed.',
      },
      how: {
        id: ['Taruh syarat di klausa WHERE, lalu cek jumlah baris yang berubah.', 'Kalau 0 baris berubah, berarti syarat tidak terpenuhi: kembalikan error ke user.'],
        en: ['Put the condition in the WHERE clause, then check the affected row count.', 'If 0 rows changed, the condition failed: return an error to the user.'],
      },
      example: {
        lang: 'sql',
        code: `-- Aman dari race condition: cek dan kurangi dalam satu statement
UPDATE products
SET stock = stock - 1
WHERE id = $1 AND stock >= 1;
-- 1 baris berubah = berhasil, 0 baris = stok habis`,
      },
      scenario: {
        id: 'Flash sale 100 unit sepatu dibuka pukul 12.00. Kode membaca stok lalu menguranginya di langkah terpisah, sehingga 137 pesanan berhasil dibuat dan 37 pembeli harus dibatalkan sambil menerima permintaan maaf.',
        en: 'A flash sale for 100 pairs of shoes opened at noon. The code read stock and decremented it in separate steps, so 137 orders succeeded and 37 buyers had to be cancelled with an apology.',
      },
      references: [
        { label: 'PostgreSQL — UPDATE', url: 'https://www.postgresql.org/docs/current/sql-update.html' },
      ],
      tags: ['race condition', 'atomic', 'inventory', 'flash sale'],
    },
    {
      id: 'cc-constraints',
      priority: 'must',
      title: { id: 'Jaga aturan bisnis dengan constraint database', en: 'Enforce business rules with database constraints' },
      summary: {
        id: 'Pakai unique, check, dan exclusion constraint, bukan hanya pengecekan "sudah ada belum?" di aplikasi.',
        en: 'Use unique, check, and exclusion constraints, not just "does it exist yet?" checks in the app.',
      },
      why: {
        id: 'Pengecekan di aplikasi selalu punya jeda antara cek dan insert. Dua request bersamaan bisa lolos pengecekan dan membuat email dobel atau jadwal yang bentrok.',
        en: 'App-level checks always have a gap between check and insert. Two concurrent requests can both pass and create duplicate emails or overlapping bookings.',
      },
      how: {
        id: [
          'Unique constraint untuk email, nomor invoice, atau idempotency key.',
          'Di Postgres, exclusion constraint mencegah rentang waktu yang tumpang tindih (butuh extension btree_gist).',
          'Tangkap error pelanggaran constraint dan ubah jadi pesan yang jelas untuk user.',
        ],
        en: [
          'Unique constraints for emails, invoice numbers, or idempotency keys.',
          'In Postgres, exclusion constraints prevent overlapping time ranges (requires the btree_gist extension).',
          'Catch constraint violations and turn them into clear user-facing messages.',
        ],
      },
      example: {
        lang: 'sql',
        code: `CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE bookings ADD CONSTRAINT no_double_booking
  EXCLUDE USING gist (room_id WITH =, period WITH &&);
-- period bertipe tstzrange; dua booking ruangan sama yang waktunya
-- tumpang tindih akan ditolak database`,
      },
      scenario: {
        id: 'Aplikasi booking ruang rapat mengecek "apakah jadwal bentrok?" sebelum menyimpan. Dua orang menekan tombol pesan di detik yang sama, keduanya lolos pengecekan, dan ruangan yang sama terpesan dua kali. Exclusion constraint membuat database menolak booking kedua.',
        en: 'A meeting room app checked "is there a conflict?" before saving. Two people clicked book in the same second, both passed the check, and the room was double-booked. An exclusion constraint makes the database reject the second booking.',
      },
      references: [
        { label: 'PostgreSQL — Constraints (exclusion constraints)', url: 'https://www.postgresql.org/docs/current/ddl-constraints.html' },
        { label: 'PostgreSQL — btree_gist', url: 'https://www.postgresql.org/docs/current/btree-gist.html' },
      ],
      tags: ['unique constraint', 'exclusion constraint', 'double booking', 'postgres'],
    },
    {
      id: 'cc-optimistic-locking',
      priority: 'should',
      title: { id: 'Optimistic locking untuk form yang diedit lama', en: 'Optimistic locking for long-lived edits' },
      summary: {
        id: 'Simpan kolom version, dan UPDATE hanya berhasil kalau version belum berubah sejak data dibaca.',
        en: 'Keep a version column, and the UPDATE only succeeds if the version is unchanged since the data was read.',
      },
      why: {
        id: 'Dua admin membuka form produk yang sama. Yang menyimpan belakangan diam-diam menimpa perubahan yang pertama tanpa ada yang sadar.',
        en: "Two admins open the same product form. Whoever saves last silently overwrites the first one's changes without anyone noticing.",
      },
      how: {
        id: [
          'UPDATE ... SET version = version + 1 WHERE id = $1 AND version = $2.',
          'Kalau 0 baris berubah, balas 409 Conflict dan minta user memuat ulang data terbaru.',
          'Di API, pakai header ETag dan If-Match (412 kalau tidak cocok).',
        ],
        en: [
          'UPDATE ... SET version = version + 1 WHERE id = $1 AND version = $2.',
          'If 0 rows changed, respond 409 Conflict and ask the user to reload the latest data.',
          'In APIs, use ETag and If-Match headers (412 on mismatch).',
        ],
      },
      scenario: {
        id: 'Admin A mengubah harga produk, sementara admin B yang membuka form sejak 10 menit sebelumnya mengubah deskripsinya. B menyimpan belakangan dan harga kembali ke angka lama tanpa ada yang sadar, sampai pelanggan membeli dengan harga yang salah.',
        en: 'Admin A changed a product\'s price while admin B, whose form had been open for 10 minutes, edited the description. B saved last and the price silently reverted, until customers bought at the wrong price.',
      },
      references: [
        { label: 'MDN — If-Match', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match' },
      ],
      tags: ['optimistic locking', 'version', 'etag', 'lost update'],
    },
    {
      id: 'cc-pessimistic-locking',
      priority: 'should',
      title: { id: 'Lock baris secukupnya dan sesingkat mungkin', en: 'Lock rows sparingly and briefly' },
      summary: {
        id: 'Pakai SELECT ... FOR UPDATE untuk bagian kritis yang pendek, dengan urutan lock yang konsisten.',
        en: 'Use SELECT ... FOR UPDATE for short critical sections, with a consistent lock order.',
      },
      why: {
        id: 'Lock yang ditahan lama membuat request lain antre. Lock dengan urutan berbeda di dua tempat bisa saling menunggu selamanya (deadlock).',
        en: 'Locks held too long queue up other requests. Locks taken in a different order in two places can wait on each other forever (deadlock).',
      },
      how: {
        id: [
          'Jangan memanggil API eksternal atau mengirim email saat transaksi masih memegang lock.',
          'Kunci baris dalam urutan yang sama, misalnya transfer saldo selalu mengunci ID akun yang lebih kecil dulu.',
          'Untuk antrean job di database, pakai FOR UPDATE SKIP LOCKED supaya worker tidak saling menunggu.',
        ],
        en: [
          "Don't call external APIs or send emails while the transaction holds locks.",
          'Lock rows in the same order, e.g. balance transfers always lock the smaller account ID first.',
          "For database-backed job queues, use FOR UPDATE SKIP LOCKED so workers don't wait on each other.",
        ],
      },
      scenario: {
        id: 'Transfer saldo A→B mengunci akun A dulu, sementara transfer B→A di waktu yang sama mengunci akun B dulu. Keduanya saling menunggu sampai database membatalkan salah satunya karena deadlock. Mengunci berdasarkan urutan ID akun menghilangkan masalah ini.',
        en: 'A transfer A→B locked account A first while a concurrent B→A transfer locked B first. Each waited on the other until the database aborted one as a deadlock. Locking in account ID order removes the problem.',
      },
      references: [
        { label: 'PostgreSQL — Explicit Locking', url: 'https://www.postgresql.org/docs/current/explicit-locking.html' },
      ],
      tags: ['select for update', 'deadlock', 'skip locked', 'transactions'],
    },
    {
      id: 'cc-isolation-levels',
      priority: 'should',
      title: { id: 'Pahami isolation level yang dipakai', en: 'Know which isolation level you run on' },
      summary: {
        id: 'Default Postgres adalah Read Committed dan MySQL InnoDB adalah Repeatable Read. Keduanya masih mengizinkan anomali seperti write skew.',
        en: 'Postgres defaults to Read Committed and MySQL InnoDB to Repeatable Read. Both still allow anomalies such as write skew.',
      },
      why: {
        id: 'Contoh write skew: aturan "minimal satu dokter jaga". Dua dokter mengajukan libur bersamaan, masing-masing melihat masih ada satu dokter lain, lalu keduanya disetujui.',
        en: 'A write skew example: the rule "at least one doctor on call". Two doctors request leave at once, each sees another doctor remaining, and both are approved.',
      },
      how: {
        id: [
          'Untuk aturan yang melibatkan beberapa baris, pakai SERIALIZABLE atau lock eksplisit.',
          'Dengan SERIALIZABLE, siapkan retry otomatis saat transaksi gagal karena serialization failure (SQLSTATE 40001).',
        ],
        en: [
          'For rules spanning multiple rows, use SERIALIZABLE or explicit locks.',
          'With SERIALIZABLE, add automatic retries when transactions fail with a serialization failure (SQLSTATE 40001).',
        ],
      },
      scenario: {
        id: 'Aturan rumah sakit: minimal satu dokter jaga per shift. Dua dokter mengajukan cuti di detik yang sama. Masing-masing transaksi melihat masih ada satu dokter lain, keduanya disetujui, dan shift malam itu kosong. SERIALIZABLE akan menggagalkan salah satunya.',
        en: 'Hospital rule: at least one doctor on call per shift. Two doctors requested leave in the same second. Each transaction saw one other doctor remaining, both were approved, and the night shift was empty. SERIALIZABLE would have failed one of them.',
      },
      references: [
        { label: 'PostgreSQL — Transaction Isolation', url: 'https://www.postgresql.org/docs/current/transaction-iso.html' },
      ],
      tags: ['isolation level', 'serializable', 'write skew', 'retry'],
    },
    {
      id: 'cc-distributed-locks',
      priority: 'nice',
      title: { id: 'Hati-hati dengan distributed lock', en: 'Be careful with distributed locks' },
      summary: {
        id: 'Hindari kalau bisa. Kalau terpaksa, pakai lease dengan TTL dan fencing token, dan jangan andalkan lock Redis untuk kebenaran data.',
        en: "Avoid them if you can. If you must, use leases with TTLs and fencing tokens, and don't rely on Redis locks for correctness.",
      },
      why: {
        id: 'Proses yang memegang lock bisa berhenti sejenak (GC pause, jaringan lambat) sampai lock-nya kedaluwarsa, lalu tetap menulis seolah masih memegang lock.',
        en: 'A lock holder can pause (GC, slow network) until its lock expires, then keep writing as if it still held the lock.',
      },
      how: {
        id: [
          'Lebih baik andalkan constraint atau update atomik di database.',
          'Kalau butuh lock lintas layanan, setiap tulis membawa fencing token yang naik terus, dan storage menolak token yang lebih lama.',
        ],
        en: [
          'Prefer database constraints or atomic updates.',
          'If you need cross-service locks, every write carries an increasing fencing token and storage rejects older tokens.',
        ],
      },
      scenario: {
        id: 'Job pembuat invoice bulanan memakai lock Redis dengan TTL 30 detik. Satu worker berhenti sejenak karena GC selama 40 detik, lock-nya kedaluwarsa dan diambil worker lain, lalu keduanya menulis, sehingga ratusan pelanggan menerima invoice ganda.',
        en: 'A monthly invoicing job used a Redis lock with a 30-second TTL. One worker paused 40 seconds for GC, its lock expired and another worker took it, then both wrote, and hundreds of customers got duplicate invoices.',
      },
      references: [
        { label: 'Martin Kleppmann — How to do distributed locking', url: 'https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html' },
      ],
      tags: ['distributed lock', 'fencing token', 'redis', 'lease'],
    },
  ],
};

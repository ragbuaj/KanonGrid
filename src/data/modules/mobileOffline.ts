import type { Module } from '../types';

export const mobileOffline: Module = {
  id: 'mobile-offline',
  code: 'MO',
  name: { id: 'Mobile & Offline Sync', en: 'Mobile & Offline Sync' },
  description: {
    id: 'Backend dan aplikasi mobile yang tetap berfungsi dengan sinyal buruk, sinkron dengan aman, dan tidak rusak oleh versi aplikasi lama.',
    en: 'Backends and mobile apps that keep working on bad connections, sync safely, and survive old app versions.',
  },
  diagram: {
    title: { id: 'Antrian sinkronisasi offline', en: 'Offline sync queue' },
    rows: [
      [{ id: 'act', label: { id: 'User beraksi saat offline', en: 'User acts while offline' } }],
      [{ id: 'local', label: { id: 'Simpan ke DB lokal + antrian', en: 'Save to local DB + queue' }, sub: { id: 'UI langsung ter-update', en: 'UI updates immediately' }, tone: 'primary' }],
      [{ id: 'online', label: { id: 'Koneksi kembali', en: 'Back online' }, tone: 'accent' }],
      [{ id: 'send', label: { id: 'Kirim antrian berurutan', en: 'Send queue in order' }, sub: { id: 'dengan idempotency key', en: 'with idempotency keys' }, tone: 'warning' }],
      [
        { id: 'ok', label: { id: 'Diterima', en: 'Accepted' }, tone: 'success' },
        { id: 'conflict', label: { id: 'Konflik', en: 'Conflict' }, sub: { id: 'selesaikan sesuai aturan', en: 'resolve by policy' }, tone: 'danger' },
      ],
    ],
    edges: [
      { from: 'act', to: 'local' },
      { from: 'local', to: 'online' },
      { from: 'online', to: 'send' },
      { from: 'send', to: 'ok' },
      { from: 'send', to: 'conflict' },
    ],
  },
  practices: [
    {
      id: 'mo-old-versions',
      priority: 'must',
      title: { id: 'API harus mendukung versi aplikasi lama', en: 'APIs must support old app versions' },
      summary: {
        id: 'Aplikasi mobile tidak ter-update serentak. Jaga kompatibilitas mundur dan tetapkan versi minimum yang didukung.',
        en: 'Mobile apps do not update all at once. Stay backward compatible and set a minimum supported version.',
      },
      why: {
        id: 'Berbeda dengan web, kamu tidak bisa memaksa semua user langsung memakai versi terbaru. Mengubah API diam-diam membuat aplikasi lama crash.',
        en: 'Unlike the web, you cannot force everyone onto the latest version instantly. Silent API changes crash old apps.',
      },
      how: {
        id: [
          'Kirim versi aplikasi di setiap request (header) dan pantau distribusinya.',
          'Sediakan endpoint konfigurasi yang memberi tahu "versi minimum" dan "update disarankan".',
          'Tampilkan layar force update hanya untuk versi yang benar-benar tidak bisa didukung.',
        ],
        en: [
          'Send the app version on every request (header) and monitor the distribution.',
          'Provide a config endpoint that returns "minimum version" and "update recommended".',
          'Show a force-update screen only for versions you truly cannot support.',
        ],
      },
      scenario: {
        id: 'Backend aplikasi ojek online mengganti format respons tarif tanpa versi baru. Masih ada 25% user yang memakai aplikasi versi 3 bulan lalu, dan semuanya crash saat membuka halaman pemesanan selama akhir pekan. Kompatibilitas mundur ditambah pemantauan distribusi versi membuat perubahan seperti ini aman, dan force update hanya dipakai untuk versi yang benar-benar tidak bisa didukung.',
        en: 'A ride-hailing backend changed the fare response format without a new version. 25% of users were still on a 3-month-old app version, and all of them crashed on the booking screen over a weekend. Backward compatibility plus monitoring the version distribution make changes like this safe, with force update reserved for versions that truly cannot be supported.',
      },
      references: [
        { label: 'Android Developers — In-app updates', url: 'https://developer.android.com/guide/playcore/in-app-updates' },
      ],
      tags: ['backward compatibility', 'force update', 'app version', 'api versioning'],
    },
    {
      id: 'mo-offline-first',
      priority: 'should',
      title: { id: 'Offline-first untuk alur utama', en: 'Offline-first for core flows' },
      summary: {
        id: 'Simpan data dan aksi user secara lokal dulu, lalu sinkronkan saat koneksi tersedia.',
        en: 'Store data and user actions locally first, then sync when a connection is available.',
      },
      why: {
        id: 'Di lift, basement, atau daerah sinyal lemah, aplikasi yang bergantung penuh pada jaringan terasa rusak.',
        en: 'In elevators, basements, or weak-signal areas, apps that fully depend on the network feel broken.',
      },
      how: {
        id: [
          'Pakai database lokal (SQLite, Realm, IndexedDB) sebagai sumber data UI.',
          'Tampilkan status sinkronisasi dengan jelas (tersimpan lokal / sudah terkirim).',
        ],
        en: [
          'Use a local database (SQLite, Realm, IndexedDB) as the UI data source.',
          'Show sync status clearly (saved locally / synced).',
        ],
      },
      scenario: {
        id: 'Sales lapangan sebuah distributor mencatat pesanan dari toko-toko di daerah dengan sinyal putus-putus. Aplikasi lamanya menampilkan "Gagal terhubung" dan pesanan yang sudah diketik hilang, sehingga sales kembali mencatat di kertas. Versi offline-first menyimpan pesanan di SQLite lokal dan mengirimnya otomatis saat sinyal kembali.',
        en: 'A distributor\'s field sales reps take orders from shops in areas with patchy signal. The old app showed "Connection failed" and typed orders were lost, so the reps went back to paper. The offline-first version stores orders in local SQLite and sends them automatically when the signal returns.',
      },
      references: [
        { label: 'Android Developers — Build an offline-first app', url: 'https://developer.android.com/topic/architecture/data-layer/offline-first' },
        { label: 'web.dev — The Offline Cookbook', url: 'https://web.dev/articles/offline-cookbook' },
      ],
      tags: ['offline first', 'local database', 'sqlite', 'indexeddb'],
    },
    {
      id: 'mo-idempotent-sync',
      priority: 'must',
      title: { id: 'Sinkronisasi yang idempotent', en: 'Idempotent sync' },
      summary: {
        id: 'Setiap aksi di antrian punya ID unik dari client, supaya pengiriman ulang tidak membuat data dobel.',
        en: 'Every queued action carries a client-generated unique ID so resends never create duplicates.',
      },
      why: {
        id: 'Koneksi mobile sering putus tepat setelah server menerima request tapi sebelum respons sampai. Aplikasi akan mengirim ulang.',
        en: 'Mobile connections often drop right after the server accepts a request but before the response arrives, so the app resends.',
      },
      how: {
        id: [
          'Buat UUID di client saat aksi dibuat, dan pakai sebagai idempotency key.',
          'Server menyimpan ID yang sudah diproses dan membalas hasil yang sama untuk kiriman ulang.',
        ],
        en: [
          'Generate a UUID on the client when the action is created and use it as the idempotency key.',
          'The server records processed IDs and returns the same result for resends.',
        ],
      },
      scenario: {
        id: 'Kasir aplikasi POS menekan "Bayar" di dalam lift, server menerima transaksi, tapi respons tidak pernah sampai ke HP. Aplikasi mengirim ulang 3 kali saat sinyal kembali, dan laporan penjualan hari itu mencatat transaksi yang sama empat kali. UUID dari client sebagai idempotency key membuat server mengenali kiriman ulang dan membalas hasil yang sama.',
        en: 'A POS cashier pressed "Pay" inside an elevator; the server received the transaction, but the response never reached the phone. The app resent it 3 times once the signal came back, and that day\'s sales report recorded the same transaction four times. A client-generated UUID as the idempotency key lets the server recognize resends and return the same result.',
      },
      references: [
        { label: 'IETF — The Idempotency-Key HTTP Header Field (Internet-Draft)', url: 'https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/' },
        { label: 'Stripe API — Idempotent requests', url: 'https://docs.stripe.com/api/idempotent_requests' },
      ],
      tags: ['idempotency', 'sync', 'retry', 'uuid'],
    },
    {
      id: 'mo-conflict-resolution',
      priority: 'should',
      title: { id: 'Tentukan cara menyelesaikan konflik', en: 'Decide how conflicts are resolved' },
      summary: {
        id: 'Pilih aturan yang jelas saat data diubah di dua tempat: last-write-wins, versi/merge per field, atau CRDT.',
        en: 'Pick a clear rule for data edited in two places: last-write-wins, per-field versioning/merge, or CRDTs.',
      },
      why: {
        id: 'Tanpa aturan, perubahan user bisa hilang diam-diam saat dua perangkat sinkron bersamaan.',
        en: "Without a rule, a user's changes can silently disappear when two devices sync at once.",
      },
      how: {
        id: [
          'Last-write-wins cukup untuk data sederhana seperti preferensi.',
          'Data penting: pakai nomor versi dan tolak update yang berbasis versi lama (409), lalu minta user memilih.',
          'Kolaborasi real-time (dokumen bersama): pertimbangkan CRDT.',
        ],
        en: [
          'Last-write-wins is fine for simple data like preferences.',
          'Important data: use version numbers, reject updates based on stale versions (409), and let the user choose.',
          'Real-time collaboration (shared documents): consider CRDTs.',
        ],
      },
      scenario: {
        id: 'Seorang teknisi mengubah catatan servis di tablet saat offline, sementara admin di kantor mengubah alamat pelanggan di record yang sama. Saat tablet sinkron, last-write-wins menimpa seluruh record, sehingga perubahan alamat dari admin hilang tanpa jejak. Nomor versi atau merge per field akan menyimpan kedua perubahan, atau minimal meminta user memilih.',
        en: 'A technician edited service notes on a tablet while offline, while an office admin changed the customer\'s address on the same record. When the tablet synced, last-write-wins overwrote the whole record, so the admin\'s address change vanished without a trace. Version numbers or per-field merging would keep both changes, or at least ask the user to choose.',
      },
      references: [
        { label: 'RFC 9110 — HTTP Semantics (conditional requests, 409 and 412)', url: 'https://www.rfc-editor.org/rfc/rfc9110' },
        { label: 'crdt.tech — Conflict-free Replicated Data Types', url: 'https://crdt.tech/' },
      ],
      tags: ['conflict resolution', 'last write wins', 'crdt', 'versioning'],
    },
    {
      id: 'mo-secure-storage',
      priority: 'must',
      title: { id: 'Simpan token di secure storage', en: 'Keep tokens in secure storage' },
      summary: {
        id: 'Token dan secret di perangkat disimpan di Keychain (iOS) atau dienkripsi dengan kunci dari Android Keystore, bukan SharedPreferences/AsyncStorage biasa.',
        en: 'Tokens and secrets on device go into Keychain (iOS) or encrypted with an Android Keystore key, not plain SharedPreferences/AsyncStorage.',
      },
      why: {
        id: 'Storage biasa bisa dibaca di perangkat yang di-root/jailbreak atau dari backup, sehingga token bisa dicuri.',
        en: 'Plain storage can be read on rooted/jailbroken devices or from backups, letting tokens be stolen.',
      },
      how: {
        id: [
          'Jangan menanam API key rahasia di aplikasi; apa pun yang ada di aplikasi bisa diekstrak.',
          'Pakai refresh token rotation (lihat modul Authentication).',
        ],
        en: [
          'Never ship secret API keys in the app; anything in the binary can be extracted.',
          'Use refresh token rotation (see the Authentication module).',
        ],
      },
      scenario: {
        id: 'Sebuah aplikasi pinjaman menyimpan access token dan refresh token di AsyncStorage biasa. Malware di HP yang di-root membaca file itu dan memakai token untuk mengajukan pinjaman atas nama korban. Menyimpan token di Keychain atau mengenkripsinya dengan kunci dari Android Keystore membuat file yang dicuri tidak bisa dipakai.',
        en: 'A lending app kept its access and refresh tokens in plain AsyncStorage. Malware on a rooted phone read that file and used the tokens to apply for loans in the victim\'s name. Storing tokens in the Keychain or encrypting them with an Android Keystore key makes a stolen file useless.',
      },
      references: [
        { label: 'OWASP MASVS — MASVS-STORAGE', url: 'https://mas.owasp.org/MASVS/05-MASVS-STORAGE/' },
        { label: 'Android Developers — Android Keystore system', url: 'https://developer.android.com/privacy-and-security/keystore' },
      ],
      tags: ['keychain', 'keystore', 'secure storage', 'tokens'],
    },
    {
      id: 'mo-network-efficiency',
      priority: 'nice',
      title: { id: 'Hemat kuota dan baterai', en: 'Save data and battery' },
      summary: {
        id: 'Kirim data secukupnya, gabungkan request, dan hindari polling yang terlalu sering.',
        en: 'Send only what is needed, batch requests, and avoid frequent polling.',
      },
      why: {
        id: 'Banyak user memakai paket data terbatas. Aplikasi yang boros kuota dan baterai cepat dihapus.',
        en: 'Many users have limited data plans. Apps that drain data and battery get uninstalled.',
      },
      how: {
        id: [
          'Pakai push notification untuk update, bukan polling tiap beberapa detik.',
          'Kompres respons, pakai pagination, dan kirim gambar sesuai ukuran layar.',
          'Tunda sinkronisasi besar sampai terhubung Wi-Fi bila memungkinkan.',
        ],
        en: [
          'Use push notifications for updates instead of polling every few seconds.',
          'Compress responses, paginate, and send screen-sized images.',
          'Defer large syncs until on Wi-Fi when possible.',
        ],
      },
      scenario: {
        id: 'Aplikasi kurir melakukan polling status order setiap 5 detik, bahkan saat aplikasi di background. Kurir mengeluh baterai habis sebelum jam 2 siang dan kuota 2 GB habis dalam seminggu, lalu sebagian menghapus aplikasinya. Push notification untuk order baru dan sinkronisasi besar saat Wi-Fi memangkas pemakaian data dan baterai secara drastis.',
        en: 'A courier app polled order status every 5 seconds, even in the background. Couriers complained their battery died before 2 p.m. and a 2 GB data plan was gone within a week, and some uninstalled the app. Push notifications for new orders and large syncs on Wi-Fi cut data and battery use drastically.',
      },
      references: [
        { label: 'Android Developers — Optimize battery use for task scheduling APIs', url: 'https://developer.android.com/develop/background-work/background-tasks/optimize-battery' },
        { label: 'Firebase — Firebase Cloud Messaging', url: 'https://firebase.google.com/docs/cloud-messaging' },
      ],
      tags: ['battery', 'data usage', 'push', 'polling'],
    },
  ],
};

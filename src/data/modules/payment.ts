import type { Module } from '../types';

export const payment: Module = {
  id: 'payment',
  code: 'PY',
  name: { id: 'Payment & Transaksi', en: 'Payments & Transactions' },
  description: {
    id: 'Memproses uang dengan benar: tidak dobel, tidak hilang, bisa diaudit, dan cocok dengan laporan payment gateway.',
    en: 'Handling money correctly: no duplicates, nothing lost, auditable, and matching the payment gateway reports.',
  },
  diagram: {
    title: { id: 'State machine pembayaran', en: 'Payment state machine' },
    rows: [
      [{ id: 'created', label: { id: 'CREATED', en: 'CREATED' }, tone: 'neutral' }],
      [{ id: 'pending', label: { id: 'PENDING', en: 'PENDING' }, sub: { id: 'menunggu gateway', en: 'awaiting gateway' }, tone: 'warning' }],
      [
        { id: 'paid', label: { id: 'PAID', en: 'PAID' }, tone: 'success' },
        { id: 'failed', label: { id: 'FAILED', en: 'FAILED' }, tone: 'danger' },
        { id: 'expired', label: { id: 'EXPIRED', en: 'EXPIRED' }, tone: 'neutral' },
      ],
      [{ id: 'refunded', label: { id: 'REFUNDED', en: 'REFUNDED' }, sub: { id: 'sebagian / penuh', en: 'partial / full' }, tone: 'accent' }],
    ],
    edges: [
      { from: 'created', to: 'pending' },
      { from: 'pending', to: 'paid', label: { id: 'webhook', en: 'webhook' } },
      { from: 'pending', to: 'failed' },
      { from: 'pending', to: 'expired' },
      { from: 'paid', to: 'refunded' },
    ],
    caption: {
      id: 'Hanya transisi yang tergambar yang boleh terjadi. Contohnya, FAILED tidak boleh tiba-tiba menjadi PAID tanpa event baru yang valid.',
      en: 'Only the transitions shown are allowed. For example, FAILED must never jump to PAID without a new valid event.',
    },
  },
  practices: [
    {
      id: 'pay-money-type',
      priority: 'must',
      title: { id: 'Simpan uang sebagai integer atau decimal', en: 'Store money as integers or decimals' },
      summary: {
        id: 'Pakai satuan terkecil (sen/rupiah) dalam integer, atau tipe DECIMAL. Jangan pakai float.',
        en: 'Use the smallest unit (cents) as an integer, or a DECIMAL type. Never floats.',
      },
      why: {
        id: 'Float tidak bisa menyimpan angka desimal dengan tepat: 0.1 + 0.2 = 0.30000000000000004. Selisih kecil ini menumpuk di laporan keuangan.',
        en: 'Floats cannot represent decimals exactly: 0.1 + 0.2 = 0.30000000000000004. Tiny errors pile up in financial reports.',
      },
      how: {
        id: ['Simpan amount + currency (ISO 4217) bersamaan.', 'Tentukan aturan pembulatan secara eksplisit dan konsisten.'],
        en: ['Store amount + currency (ISO 4217) together.', 'Define rounding rules explicitly and consistently.'],
      },
      example: {
        lang: 'sql',
        code: `amount_minor BIGINT NOT NULL CHECK (amount_minor >= 0),
currency     CHAR(3) NOT NULL  -- 'IDR', 'USD'`,
      },
      scenario: {
        id: 'Aplikasi tabungan menghitung bunga harian dengan float lalu menjumlahkannya untuk 200.000 nasabah. Setelah setahun, total di sistem selisih beberapa ribu rupiah dari laporan bank, dan tim keuangan butuh berminggu-minggu mencari asal selisihnya. Dengan integer satuan terkecil dan aturan pembulatan tertulis, hasilnya selalu cocok sampai rupiah terakhir.',
        en: 'A savings app computed daily interest with floats and summed it across 200,000 customers. After a year the system total was off from the bank report by a few thousand rupiah, and finance spent weeks hunting the cause. With integer minor units and written rounding rules, the numbers always match to the last unit.',
      },
      references: [
        { label: 'Martin Fowler — Money (P of EAA)', url: 'https://martinfowler.com/eaaCatalog/money.html' },
        { label: 'Stripe Docs — Supported currencies and minor units', url: 'https://docs.stripe.com/currencies' },
      ],
      tags: ['money', 'decimal', 'float', 'currency'],
    },
    {
      id: 'pay-idempotency',
      priority: 'must',
      title: { id: 'Idempotency key di setiap charge', en: 'Idempotency key on every charge' },
      summary: {
        id: 'Setiap permintaan pembayaran ke gateway menyertakan key unik supaya retry tidak menagih dua kali.',
        en: 'Every payment request to the gateway carries a unique key so retries never charge twice.',
      },
      why: {
        id: 'Timeout saat memanggil gateway tidak berarti pembayaran gagal. Retry tanpa idempotency key bisa menagih pelanggan dua kali.',
        en: "A timeout calling the gateway doesn't mean the payment failed. Retrying without an idempotency key can double-charge the customer.",
      },
      how: {
        id: ['Turunkan key dari ID order/attempt, bukan dibuat acak di setiap retry.', 'Simpan key dan respons gateway di database.'],
        en: ['Derive the key from the order/attempt ID, not a fresh random value per retry.', 'Store the key and the gateway response in the database.'],
      },
      scenario: {
        id: 'Toko online memanggil API charge, lalu koneksinya timeout setelah 30 detik. Kode melakukan retry dengan key acak baru, padahal charge pertama sebenarnya berhasil, sehingga pelanggan ditagih Rp1.500.000 dua kali. Dengan key yang diturunkan dari ID order, gateway mengembalikan hasil charge pertama, bukan membuat charge baru.',
        en: 'An online store called the charge API and the connection timed out after 30 seconds. The code retried with a fresh random key even though the first charge had succeeded, so the customer was billed Rp1,500,000 twice. With a key derived from the order ID, the gateway returns the first charge\'s result instead of creating a new one.',
      },
      references: [
        { label: 'Stripe Docs — Idempotent requests', url: 'https://docs.stripe.com/api/idempotent_requests' },
        { label: 'Stripe Blog — Designing robust and predictable APIs with idempotency', url: 'https://stripe.com/blog/idempotency' },
      ],
      tags: ['idempotency', 'double charge', 'retry', 'gateway'],
    },
    {
      id: 'pay-verify-webhook',
      priority: 'must',
      title: { id: 'Verifikasi signature webhook', en: 'Verify webhook signatures' },
      summary: {
        id: 'Pastikan webhook benar-benar dari payment gateway sebelum mengubah status jadi PAID.',
        en: 'Make sure a webhook really comes from the payment gateway before marking anything PAID.',
      },
      why: {
        id: 'Tanpa verifikasi, siapa pun bisa mengirim request palsu "pembayaran sukses" ke endpoint webhook kamu.',
        en: 'Without verification, anyone can send a fake "payment succeeded" request to your webhook endpoint.',
      },
      how: {
        id: [
          'Verifikasi HMAC/signature dan timestamp sesuai dokumentasi gateway.',
          'Proses webhook secara idempotent karena gateway bisa mengirim ulang.',
          'Untuk nominal besar, konfirmasi ulang status ke API gateway.',
        ],
        en: [
          "Verify the HMAC/signature and timestamp per the gateway's docs.",
          'Process webhooks idempotently because gateways resend them.',
          'For large amounts, double-check the status with the gateway API.',
        ],
      },
      diagram: {
        title: { id: 'Menerima webhook pembayaran', en: 'Receiving a payment webhook' },
        rows: [
          [{ id: 'in', label: { id: 'Webhook masuk', en: 'Webhook arrives' } }],
          [{ id: 'sig', label: { id: 'Signature valid?', en: 'Signature valid?' }, tone: 'warning' }],
          [
            { id: 'dup', label: { id: 'Event sudah diproses?', en: 'Event already handled?' }, tone: 'accent' },
            { id: 'rej', label: { id: 'Tolak 401', en: 'Reject 401' }, tone: 'danger' },
          ],
          [
            { id: 'apply', label: { id: 'Update status + 200', en: 'Update status + 200' }, tone: 'success' },
            { id: 'skip', label: { id: 'Abaikan + 200', en: 'Ignore + 200' }, tone: 'neutral' },
          ],
        ],
        edges: [
          { from: 'in', to: 'sig' },
          { from: 'sig', to: 'dup', label: { id: 'ya', en: 'yes' } },
          { from: 'sig', to: 'rej', label: { id: 'tidak', en: 'no' } },
          { from: 'dup', to: 'apply', label: { id: 'belum', en: 'no' } },
          { from: 'dup', to: 'skip', label: { id: 'sudah', en: 'yes' } },
        ],
      },
      scenario: {
        id: 'Endpoint webhook sebuah toko voucher game langsung menandai order PAID dari isi JSON yang masuk. Seseorang menemukan URL-nya, mengirim request palsu berisi status "success", dan mendapat voucher senilai jutaan rupiah tanpa membayar. Verifikasi signature akan menolak request itu dengan 401.',
        en: 'A game voucher store\'s webhook endpoint marked orders PAID straight from the incoming JSON. Someone found the URL, sent a fake request with status "success", and got vouchers worth millions of rupiah without paying. Signature verification would reject that request with a 401.',
      },
      references: [
        { label: 'Stripe Docs — Receive Stripe events in your webhook endpoint', url: 'https://docs.stripe.com/webhooks' },
      ],
      tags: ['webhook', 'signature', 'hmac', 'verification'],
    },
    {
      id: 'pay-state-machine',
      priority: 'must',
      title: { id: 'Status pembayaran sebagai state machine', en: 'Payment status as a state machine' },
      summary: {
        id: 'Definisikan status dan transisi yang sah, lalu tolak transisi lainnya.',
        en: 'Define valid statuses and transitions, and reject everything else.',
      },
      why: {
        id: 'Webhook bisa datang terlambat atau tidak urut. Tanpa aturan transisi, order yang sudah di-refund bisa kembali jadi PAID.',
        en: 'Webhooks arrive late or out of order. Without transition rules, a refunded order can flip back to PAID.',
      },
      how: {
        id: ['Update dengan syarat status lama: UPDATE ... WHERE status = \'PENDING\'.', 'Catat setiap perubahan status di tabel riwayat.'],
        en: ["Update conditionally on the old status: UPDATE ... WHERE status = 'PENDING'.", 'Record every status change in a history table.'],
      },
      scenario: {
        id: 'Pelanggan me-refund pesanannya, lalu webhook "payment succeeded" yang tertunda dari gateway baru tiba 10 menit kemudian. Kode yang langsung menulis status = PAID membuat pesanan itu dikirim ulang ke gudang. Dengan UPDATE ... WHERE status = \'PENDING\', webhook yang terlambat itu tidak mengubah apa pun.',
        en: 'A customer refunded an order, then a delayed "payment succeeded" webhook from the gateway arrived 10 minutes later. Code that blindly wrote status = PAID sent the order to the warehouse again. With UPDATE ... WHERE status = \'PENDING\', the late webhook changes nothing.',
      },
      references: [
        { label: 'Stripe Docs — How PaymentIntents work', url: 'https://docs.stripe.com/payments/paymentintents/lifecycle' },
      ],
      tags: ['state machine', 'status', 'transition', 'webhook ordering'],
    },
    {
      id: 'pay-reconciliation',
      priority: 'should',
      title: { id: 'Rekonsiliasi harian dengan gateway', en: 'Daily reconciliation with the gateway' },
      summary: {
        id: 'Bandingkan transaksi di sistem kamu dengan laporan settlement gateway setiap hari.',
        en: "Compare your system's transactions with the gateway's settlement report every day.",
      },
      why: {
        id: 'Webhook bisa hilang, dan bug bisa membuat status tidak sinkron. Rekonsiliasi menangkap selisih sebelum menjadi masalah keuangan.',
        en: 'Webhooks get lost and bugs desync statuses. Reconciliation catches gaps before they become financial problems.',
      },
      how: {
        id: ['Otomatiskan pencocokan dan buat laporan selisih.', 'Siapkan alur penanganan untuk transaksi yang tidak cocok.'],
        en: ['Automate matching and produce a discrepancy report.', 'Have a defined process to resolve mismatched transactions.'],
      },
      scenario: {
        id: 'Selama satu akhir pekan, endpoint webhook sebuah marketplace error karena sertifikat TLS-nya kedaluwarsa, dan sebagian webhook tidak pernah berhasil diterima. Ada 312 pembayaran sukses yang tetap PENDING, lalu pesanannya dibatalkan otomatis. Rekonsiliasi harian dengan laporan settlement akan menemukan selisih ini pada Senin pagi.',
        en: 'Over one weekend a marketplace\'s webhook endpoint failed because its TLS certificate had expired, and some webhooks were never received. 312 successful payments stayed PENDING and their orders were auto-cancelled. Daily reconciliation against the settlement report would have caught the gap on Monday morning.',
      },
      references: [
        { label: 'Stripe Docs — Payout reconciliation report', url: 'https://docs.stripe.com/reports/payout-reconciliation' },
      ],
      tags: ['reconciliation', 'settlement', 'finance', 'audit'],
    },
    {
      id: 'pay-no-card-data',
      priority: 'must',
      title: { id: 'Jangan simpan data kartu', en: 'Never store card data' },
      summary: {
        id: 'Pakai tokenisasi atau hosted payment page dari gateway, jadi nomor kartu tidak pernah menyentuh server kamu.',
        en: "Use the gateway's tokenization or hosted payment page so card numbers never touch your servers.",
      },
      why: {
        id: 'Menyimpan atau memproses nomor kartu membuat kamu wajib memenuhi PCI DSS penuh, yang mahal dan berisiko tinggi.',
        en: 'Storing or processing card numbers puts you in full PCI DSS scope, which is expensive and high risk.',
      },
      how: {
        id: ['Simpan hanya token, 4 digit terakhir, dan merek kartu.', 'Jangan pernah log body request yang berisi data kartu.'],
        en: ['Store only the token, last 4 digits, and card brand.', 'Never log request bodies containing card data.'],
      },
      scenario: {
        id: 'Sebuah toko online menyimpan nomor kartu di database supaya pelanggan bisa "bayar sekali klik". Saat backup database bocor, ribuan kartu harus diblokir bank dan toko itu masuk cakupan audit PCI DSS penuh serta berisiko kena denda. Dengan tokenisasi dari gateway, yang bocor hanya token yang tidak berguna di luar gateway itu.',
        en: 'An online store saved card numbers in its database for "one-click pay". When a database backup leaked, thousands of cards had to be blocked by banks, and the store fell into full PCI DSS audit scope and risked fines. With gateway tokenization, the leak would only expose tokens that are useless outside that gateway.',
      },
      references: [
        { label: 'PCI Security Standards Council — Document Library (PCI DSS)', url: 'https://www.pcisecuritystandards.org/document_library/' },
        { label: 'Stripe Docs — Integration security guide', url: 'https://docs.stripe.com/security/guide' },
      ],
      tags: ['pci dss', 'tokenization', 'card data', 'compliance'],
    },
    {
      id: 'pay-ledger',
      priority: 'should',
      title: { id: 'Ledger double-entry yang append-only', en: 'Append-only double-entry ledger' },
      summary: {
        id: 'Catat setiap pergerakan uang sebagai entri debit dan kredit yang tidak pernah diedit atau dihapus.',
        en: 'Record every money movement as debit and credit entries that are never edited or deleted.',
      },
      why: {
        id: 'Saldo yang hanya disimpan sebagai satu angka tidak bisa diaudit. Ledger memungkinkan kamu menjelaskan dari mana setiap rupiah berasal.',
        en: 'A balance stored as one number cannot be audited. A ledger explains where every cent came from.',
      },
      how: {
        id: [
          'Total debit dan kredit setiap transaksi harus sama (seimbang).',
          'Koreksi dilakukan dengan entri pembalik, bukan UPDATE.',
          'Saldo dihitung dari ledger (boleh di-cache).',
        ],
        en: [
          'Each transaction’s debits and credits must balance.',
          'Corrections are reversing entries, never UPDATEs.',
          'Balances are derived from the ledger (cache them if needed).',
        ],
      },
      scenario: {
        id: 'Aplikasi dompet digital menyimpan saldo sebagai satu kolom yang langsung di-UPDATE. Seorang user komplain saldonya kurang Rp250.000, dan tim tidak bisa membuktikan transaksi mana yang mengubahnya. Dengan ledger append-only, setiap perubahan saldo punya pasangan debit-kredit dan bisa ditelusuri baris per baris.',
        en: 'A digital wallet app stored balances in one column that was UPDATEd directly. A user complained their balance was Rp250,000 short, and the team could not prove which transaction changed it. With an append-only ledger, every balance change has a debit-credit pair and can be traced row by row.',
      },
      references: [
        { label: 'Martin Fowler — Accounting Transaction', url: 'https://martinfowler.com/eaaDev/AccountingTransaction.html' },
      ],
      tags: ['ledger', 'double entry', 'accounting', 'audit trail'],
    },
  ],
};

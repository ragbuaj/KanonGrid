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
      tags: ['ledger', 'double entry', 'accounting', 'audit trail'],
    },
  ],
};

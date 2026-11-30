import type { Module } from '../types';

export const workflow: Module = {
  id: 'workflow',
  code: 'WF',
  name: { id: 'Workflow & State Machine', en: 'Workflows & State Machines' },
  description: {
    id: 'Mengelola proses bisnis bertahap yang bisa berlangsung berjam-jam sampai berhari-hari, dengan status yang jelas, timeout, dan langkah yang aman diulang.',
    en: 'Managing multi-step business processes that can run for hours or days, with explicit states, timeouts, and safely retryable steps.',
  },
  diagram: {
    title: { id: 'Contoh state machine pesanan', en: 'Example order state machine' },
    rows: [
      [{ id: 'created', label: { id: 'Dibuat', en: 'Created' }, tone: 'neutral' }],
      [
        { id: 'paid', label: { id: 'Dibayar', en: 'Paid' }, tone: 'primary' },
        { id: 'cancelled', label: { id: 'Dibatalkan', en: 'Cancelled' }, sub: { id: 'tidak dibayar dalam 24 jam', en: 'unpaid after 24 hours' }, tone: 'danger' },
      ],
      [{ id: 'shipped', label: { id: 'Dikirim', en: 'Shipped' }, tone: 'accent' }],
      [{ id: 'delivered', label: { id: 'Diterima', en: 'Delivered' }, tone: 'success' }],
    ],
    edges: [
      { from: 'created', to: 'paid' },
      { from: 'created', to: 'cancelled', label: { id: 'timeout', en: 'timeout' } },
      { from: 'paid', to: 'shipped' },
      { from: 'shipped', to: 'delivered' },
    ],
  },
  practices: [
    {
      id: 'wf-explicit-states',
      priority: 'must',
      title: { id: 'Status dan transisi yang eksplisit', en: 'Explicit states and transitions' },
      summary: {
        id: 'Daftarkan status yang ada dan transisi yang diizinkan di satu tempat, lalu tolak transisi lain.',
        en: 'List the states and allowed transitions in one place, and reject every other transition.',
      },
      why: {
        id: 'Tanpa aturan transisi, bug atau request ganda bisa membuat pesanan yang sudah dibatalkan berubah jadi "dikirim".',
        en: 'Without transition rules, a bug or duplicate request can turn a cancelled order into "shipped".',
      },
      how: {
        id: [
          'Simpan aturan transisi di kode sebagai tabel, bukan if-else yang tersebar.',
          'Saat mengubah status, sertakan status lama di WHERE supaya dua request bersamaan tidak sama-sama berhasil (lihat modul Concurrency).',
        ],
        en: [
          'Keep transition rules in code as a table, not scattered if-else blocks.',
          "When changing status, include the old status in the WHERE clause so two concurrent requests can't both succeed (see the Concurrency module).",
        ],
      },
      example: {
        lang: 'ts',
        code: `const transitions: Record<OrderStatus, OrderStatus[]> = {
  created: ['paid', 'cancelled'],
  paid: ['shipped', 'refunded'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
  refunded: [],
};

function assertTransition(from: OrderStatus, to: OrderStatus) {
  if (!transitions[from].includes(to)) {
    throw new InvalidTransitionError(from, to);
  }
}
// UPDATE orders SET status = 'paid' WHERE id = $1 AND status = 'created'`,
      },
      scenario: {
        id: 'Webhook "pembayaran berhasil" dari payment gateway tiba terlambat, setelah pesanan dibatalkan otomatis karena timeout. Kode langsung mengubah status ke "dibayar", gudang mengirim barang, dan stoknya ternyata sudah dijual ke pembeli lain.',
        en: 'A "payment succeeded" webhook arrived late, after the order had auto-cancelled on timeout. The code set the status straight to "paid", the warehouse shipped it, and the stock had already been sold to someone else.',
      },
      references: [
        { label: 'Stately — State machines and statecharts', url: 'https://stately.ai/docs/state-machines-and-statecharts' },
      ],
      tags: ['state machine', 'status', 'transitions', 'invariants'],
    },
    {
      id: 'wf-timeouts',
      priority: 'must',
      title: { id: 'Setiap status menunggu punya timeout', en: 'Every waiting state has a timeout' },
      summary: {
        id: 'Tentukan berapa lama sebuah status boleh menunggu dan apa yang terjadi setelahnya, misalnya batal otomatis dan stok dikembalikan.',
        en: 'Define how long a state may wait and what happens next, e.g. auto-cancel and release reserved stock.',
      },
      why: {
        id: 'Proses yang menunggu tanpa batas menumpuk diam-diam: stok tertahan oleh pesanan yang tidak pernah dibayar, atau permintaan approval yang terlupakan.',
        en: 'Processes that wait forever pile up silently: stock held by orders never paid, or approval requests nobody remembers.',
      },
      how: {
        id: [
          'Simpan batas waktu (deadline) di data, lalu proses dengan job terjadwal atau timer di workflow engine.',
          'Kirim pengingat sebelum timeout, misalnya 1 jam sebelum pesanan dibatalkan.',
          'Untuk langkah approval manusia, tentukan eskalasi kalau tidak ada respons.',
        ],
        en: [
          'Store deadlines in the data, then process them with scheduled jobs or workflow engine timers.',
          'Send reminders before the timeout, e.g. 1 hour before the order is cancelled.',
          'For human approval steps, define escalation when nobody responds.',
        ],
      },
      scenario: {
        id: 'Sebuah toko online menahan stok untuk pesanan yang menunggu transfer bank. Tanpa batas waktu, ratusan pesanan yang tidak pernah dibayar menahan stok berminggu-minggu, sehingga produk terlihat habis padahal barangnya ada di gudang.',
        en: 'An online store reserved stock for orders awaiting bank transfer. With no deadline, hundreds of unpaid orders held stock for weeks, so products showed as sold out while the goods sat in the warehouse.',
      },
      references: [
        { label: 'Temporal — Durable timers (TypeScript)', url: 'https://docs.temporal.io/develop/typescript/timers' },
      ],
      tags: ['timeout', 'deadline', 'reminder', 'approval'],
    },
    {
      id: 'wf-idempotent-steps',
      priority: 'must',
      title: { id: 'Setiap langkah aman diulang', en: 'Every step is safe to retry' },
      summary: {
        id: 'Workflow engine dan job runner akan mengulang langkah yang gagal, jadi setiap langkah harus idempoten.',
        en: 'Workflow engines and job runners retry failed steps, so every step must be idempotent.',
      },
      why: {
        id: 'Langkah "tagih kartu" yang terulang karena timeout jaringan bisa menagih pelanggan dua kali.',
        en: 'A "charge card" step retried after a network timeout can charge the customer twice.',
      },
      how: {
        id: [
          'Kirim idempotency key ke layanan eksternal, misalnya ID workflow ditambah nama langkah.',
          'Di Temporal, kode workflow harus deterministik; panggilan ke luar (API, database) diletakkan di activity.',
        ],
        en: [
          'Send an idempotency key to external services, e.g. the workflow ID plus the step name.',
          'In Temporal, workflow code must be deterministic; external calls (APIs, databases) belong in activities.',
        ],
      },
      scenario: {
        id: 'Langkah "tagih kartu" timeout setelah 30 detik, padahal tagihan sebenarnya sudah berhasil di sisi payment gateway. Workflow mengulang langkah itu dan pelanggan ditagih dua kali. Dengan idempotency key, request kedua mengembalikan hasil tagihan yang pertama.',
        en: 'A "charge card" step timed out at 30 seconds although the charge had already succeeded at the gateway. The workflow retried and the customer was charged twice. With an idempotency key, the second request returns the first charge\'s result.',
      },
      references: [
        { label: 'Stripe — Idempotent requests', url: 'https://docs.stripe.com/api/idempotent_requests' },
        { label: 'Temporal — Workflow definition (deterministic constraints)', url: 'https://docs.temporal.io/workflow-definition' },
      ],
      tags: ['idempotency', 'retry', 'temporal', 'activities'],
    },
    {
      id: 'wf-durable-execution',
      priority: 'should',
      title: { id: 'Proses panjang disimpan, bukan ditunggu di memori', en: 'Persist long processes, never wait in memory' },
      summary: {
        id: 'Untuk proses yang berlangsung lama, pakai workflow engine (Temporal, AWS Step Functions) atau status yang disimpan di database plus scheduler.',
        en: 'For long-running processes, use a workflow engine (Temporal, AWS Step Functions) or persisted state plus a scheduler.',
      },
      why: {
        id: 'Proses yang "tidur 3 hari" di memori server akan hilang saat deploy atau restart, dan tidak ada yang tahu sampai pelanggan komplain.',
        en: 'A process that "sleeps 3 days" in server memory disappears on deploy or restart, and nobody notices until a customer complains.',
      },
      how: {
        id: ['Simpan posisi langkah saat ini di storage yang tahan restart.', 'Sediakan tampilan untuk melihat proses yang macet dan menjalankannya ulang.'],
        en: ['Store the current step in durable storage.', 'Provide a view to find stuck processes and resume them.'],
      },
      scenario: {
        id: 'Email pengingat "trial berakhir 3 hari lagi" dijadwalkan dengan setTimeout di server. Setiap deploy membuat semua jadwal itu hilang, sehingga sebagian besar user tidak pernah menerima pengingat dan langsung kehilangan akses.',
        en: 'A "trial ends in 3 days" reminder was scheduled with setTimeout on the server. Every deploy wiped those timers, so most users never got the reminder and simply lost access.',
      },
      references: [
        { label: 'Temporal — Understanding Temporal', url: 'https://docs.temporal.io/evaluate/understanding-temporal' },
        { label: 'AWS — What is Step Functions?', url: 'https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html' },
      ],
      tags: ['durable execution', 'temporal', 'step functions', 'long-running'],
    },
    {
      id: 'wf-history',
      priority: 'should',
      title: { id: 'Catat riwayat transisi', en: 'Record transition history' },
      summary: {
        id: 'Simpan setiap perpindahan status: dari mana, ke mana, siapa yang memicu, alasannya, dan kapan.',
        en: 'Store every state change: from, to, who triggered it, why, and when.',
      },
      why: {
        id: 'Tim support perlu menjawab "kenapa pesanan saya dibatalkan?" tanpa harus membaca log server.',
        en: 'Support needs to answer "why was my order cancelled?" without digging through server logs.',
      },
      how: {
        id: ['Tulis riwayat di transaksi yang sama dengan perubahan status.', 'Tampilkan timeline ini di halaman admin.'],
        en: ['Write history in the same transaction as the status change.', 'Show this timeline in the admin panel.'],
      },
      scenario: {
        id: 'Pelanggan komplain pesanannya dibatalkan tanpa alasan. Dengan riwayat transisi, tim support langsung melihat: "dibatalkan oleh sistem, alasan: pembayaran tidak diterima dalam 24 jam", lalu bisa menjelaskan dan menawarkan pemesanan ulang.',
        en: 'A customer complained their order was cancelled for no reason. With transition history, support immediately saw "cancelled by system, reason: no payment within 24 hours", explained it, and offered to reorder.',
      },
      references: [
        { label: 'Martin Fowler — Event Sourcing', url: 'https://martinfowler.com/eaaDev/EventSourcing.html' },
      ],
      tags: ['history', 'timeline', 'support', 'audit'],
    },
    {
      id: 'wf-versioning',
      priority: 'nice',
      title: { id: 'Versi workflow saat definisinya berubah', en: 'Version workflows when definitions change' },
      summary: {
        id: 'Proses yang sedang berjalan tetap memakai definisi lamanya, sedangkan proses baru memakai versi baru.',
        en: 'Running processes keep their old definition while new ones use the new version.',
      },
      why: {
        id: 'Menambah atau mengubah urutan langkah saat ribuan proses sedang berjalan bisa membuat proses lama macet di langkah yang sudah tidak ada.',
        en: 'Adding or reordering steps while thousands of processes are running can leave old ones stuck on steps that no longer exist.',
      },
      how: {
        id: ['Simpan versi definisi di setiap instance proses.', 'Hapus kode versi lama setelah semua instance-nya selesai.'],
        en: ['Store the definition version on every process instance.', 'Remove old version code once all its instances finish.'],
      },
      scenario: {
        id: 'Tim menambahkan langkah "verifikasi KYC" di tengah proses onboarding lalu deploy. Sebanyak 2.000 onboarding yang sedang berjalan mencoba melanjutkan dari langkah yang urutannya sudah bergeser, dan semuanya macet dengan error.',
        en: 'The team inserted a "KYC verification" step mid-onboarding and deployed. About 2,000 in-flight onboardings tried to resume from steps whose order had shifted, and all got stuck with errors.',
      },
      references: [
        { label: 'Temporal — Versioning (TypeScript)', url: 'https://docs.temporal.io/develop/typescript/versioning' },
      ],
      tags: ['versioning', 'migration', 'long-running', 'deploy'],
    },
  ],
};

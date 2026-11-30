import type { Module } from '../types';

export const distributedTransactions: Module = {
  id: 'distributed-transactions',
  code: 'DT',
  name: { id: 'Distributed Transactions (Saga)', en: 'Distributed Transactions (Saga)' },
  description: {
    id: 'Menjaga konsistensi proses bisnis yang melibatkan beberapa service, saat transaksi database biasa tidak bisa dipakai.',
    en: 'Keeping multi-service business processes consistent when a regular database transaction is not an option.',
  },
  diagram: {
    title: { id: 'Saga: pesan → bayar → kirim', en: 'Saga: order → pay → ship' },
    rows: [
      [{ id: 'o', label: { id: '1. Buat order', en: '1. Create order' }, sub: { id: 'status PENDING', en: 'status PENDING' }, tone: 'primary' }],
      [{ id: 's', label: { id: '2. Reservasi stok', en: '2. Reserve stock' }, tone: 'primary' }],
      [{ id: 'p', label: { id: '3. Tagih pembayaran', en: '3. Charge payment' }, tone: 'primary' }],
      [
        { id: 'ok', label: { id: '4. Konfirmasi order', en: '4. Confirm order' }, tone: 'success' },
        { id: 'fail', label: { id: 'Pembayaran gagal', en: 'Payment failed' }, tone: 'danger' },
      ],
      [{ id: 'comp', label: { id: 'Kompensasi', en: 'Compensate' }, sub: { id: 'lepas stok, batalkan order', en: 'release stock, cancel order' }, tone: 'warning' }],
    ],
    edges: [
      { from: 'o', to: 's' },
      { from: 's', to: 'p' },
      { from: 'p', to: 'ok', label: { id: 'sukses', en: 'success' } },
      { from: 'p', to: 'fail', label: { id: 'gagal', en: 'failure' } },
      { from: 'fail', to: 'comp' },
    ],
    caption: {
      id: 'Setiap langkah punya pasangan "kompensasi" yang membatalkan efeknya kalau langkah berikutnya gagal.',
      en: 'Every step has a compensating action that undoes its effect if a later step fails.',
    },
  },
  practices: [
    {
      id: 'dt-avoid-2pc',
      priority: 'should',
      title: { id: 'Hindari two-phase commit lintas service', en: 'Avoid two-phase commit across services' },
      summary: {
        id: 'Pakai saga (rangkaian transaksi lokal + kompensasi) daripada 2PC yang mengunci banyak service sekaligus.',
        en: 'Use sagas (local transactions + compensation) instead of 2PC, which locks many services at once.',
      },
      why: {
        id: '2PC membuat semua service saling menunggu. Kalau satu koordinator atau peserta macet, kunci data ikut tertahan dan sistem melambat.',
        en: 'With 2PC every service waits on the others. If the coordinator or a participant stalls, data locks are held and the system slows down.',
      },
      how: {
        id: [
          'Pastikan batas service masuk akal dulu. Kalau dua data selalu harus konsisten seketika, mungkin keduanya seharusnya ada di service yang sama.',
          'Terima konsistensi akhir (eventual consistency) dan tunjukkan status sementara ke user, misalnya "Pembayaran sedang diproses".',
        ],
        en: [
          'Check service boundaries first. If two pieces of data must always be instantly consistent, they may belong in the same service.',
          'Accept eventual consistency and show interim states to users, like "Payment processing".',
        ],
      },
      tags: ['2pc', 'saga', 'eventual consistency', 'service boundaries'],
    },
    {
      id: 'dt-compensation',
      priority: 'must',
      title: { id: 'Setiap langkah punya aksi kompensasi', en: 'Every step has a compensating action' },
      summary: {
        id: 'Untuk setiap langkah yang mengubah data, definisikan cara membatalkannya secara bisnis.',
        en: 'For every step that changes data, define how to undo it in business terms.',
      },
      why: {
        id: 'Tanpa kompensasi, kegagalan di tengah proses meninggalkan stok tertahan, uang tertagih tanpa order, atau order tanpa pembayaran.',
        en: 'Without compensation, a mid-process failure leaves stock held, money charged without an order, or orders without payment.',
      },
      how: {
        id: [
          'Kompensasi tidak selalu "hapus": bisa berupa refund, membatalkan reservasi, atau mengirim notifikasi.',
          'Kompensasi juga harus idempotent dan bisa di-retry.',
          'Urutkan langkah yang sulit dibatalkan (misalnya kirim email) di bagian akhir.',
        ],
        en: [
          'Compensation is not always "delete": it can be a refund, releasing a reservation, or sending a notice.',
          'Compensations must also be idempotent and retryable.',
          'Put hard-to-undo steps (like sending email) at the end.',
        ],
      },
      tags: ['compensation', 'rollback', 'refund', 'saga'],
    },
    {
      id: 'dt-orchestration-vs-choreography',
      priority: 'should',
      title: { id: 'Pilih orkestrasi atau koreografi dengan sadar', en: 'Choose orchestration or choreography deliberately' },
      summary: {
        id: 'Koreografi: service saling bereaksi lewat event. Orkestrasi: satu koordinator mengatur urutan langkah.',
        en: 'Choreography: services react to each other’s events. Orchestration: one coordinator drives the steps.',
      },
      why: {
        id: 'Koreografi sederhana untuk 2–3 langkah, tapi alurnya jadi sulit dilacak saat langkah bertambah. Orkestrasi lebih mudah dipantau tapi menambah satu komponen.',
        en: 'Choreography is simple for 2–3 steps but hard to follow as steps grow. Orchestration is easier to observe but adds a component.',
      },
      how: {
        id: [
          'Proses panjang atau penting (onboarding, pembayaran): pertimbangkan orkestrator atau workflow engine seperti Temporal.',
          'Apa pun pilihannya, dokumentasikan alur lengkapnya dalam satu diagram.',
        ],
        en: [
          'For long or critical processes (onboarding, payments), consider an orchestrator or workflow engine such as Temporal.',
          'Whichever you choose, document the full flow in one diagram.',
        ],
      },
      diagram: {
        title: { id: 'Orkestrasi vs koreografi', en: 'Orchestration vs choreography' },
        rows: [
          [
            { id: 'orch', label: { id: 'Orkestrator', en: 'Orchestrator' }, sub: { id: 'satu pengatur', en: 'one coordinator' }, tone: 'accent' },
            { id: 'bus', label: { id: 'Event bus', en: 'Event bus' }, sub: { id: 'tanpa pengatur', en: 'no coordinator' }, tone: 'warning' },
          ],
          [
            { id: 'a1', label: { id: 'Order → Stok → Bayar', en: 'Order → Stock → Pay' }, sub: { id: 'dipanggil berurutan', en: 'called in sequence' }, tone: 'primary' },
            { id: 'b1', label: { id: 'Tiap service bereaksi', en: 'Each service reacts' }, sub: { id: 'ke event sebelumnya', en: 'to the previous event' }, tone: 'primary' },
          ],
          [
            { id: 'a2', label: { id: 'Mudah dilacak', en: 'Easy to trace' }, tone: 'success' },
            { id: 'b2', label: { id: 'Lebih longgar, sulit dilacak', en: 'Looser, harder to trace' }, tone: 'neutral' },
          ],
        ],
        edges: [
          { from: 'orch', to: 'a1' },
          { from: 'bus', to: 'b1' },
          { from: 'a1', to: 'a2' },
          { from: 'b1', to: 'b2' },
        ],
      },
      tags: ['orchestration', 'choreography', 'temporal', 'workflow engine'],
    },
    {
      id: 'dt-idempotent-steps',
      priority: 'must',
      title: { id: 'Semua langkah idempotent', en: 'All steps are idempotent' },
      summary: {
        id: 'Setiap langkah dan kompensasi aman dijalankan lebih dari sekali dengan ID saga/langkah yang sama.',
        en: 'Every step and compensation is safe to run more than once with the same saga/step ID.',
      },
      why: {
        id: 'Saga bergantung pada retry dan pesan at-least-once. Langkah yang tidak idempotent bisa menagih atau mengurangi stok dua kali.',
        en: 'Sagas rely on retries and at-least-once messages. Non-idempotent steps can charge or deduct stock twice.',
      },
      how: {
        id: ['Teruskan saga_id ke semua service dan pakai sebagai idempotency key.', 'Simpan hasil setiap langkah supaya retry bisa mengembalikan hasil yang sama.'],
        en: ['Pass a saga_id to every service and use it as the idempotency key.', 'Store each step’s result so retries return the same outcome.'],
      },
      tags: ['idempotency', 'saga id', 'retry'],
    },
    {
      id: 'dt-state-persisted',
      priority: 'must',
      title: { id: 'Simpan state saga secara persisten', en: 'Persist saga state' },
      summary: {
        id: 'Catat langkah mana yang sudah selesai, sedang berjalan, atau gagal, supaya proses bisa dilanjutkan setelah crash.',
        en: 'Record which steps are done, running, or failed so the process can resume after a crash.',
      },
      why: {
        id: 'Kalau state hanya ada di memori, restart server di tengah saga membuat proses berhenti di keadaan setengah jadi tanpa ada yang tahu.',
        en: 'If state lives only in memory, a restart mid-saga leaves the process half-finished with nobody noticing.',
      },
      how: {
        id: ['Pakai tabel saga atau workflow engine yang menyimpan state otomatis.', 'Siapkan job yang mencari saga macet (melewati batas waktu) dan melanjutkan atau mengompensasinya.'],
        en: ['Use a saga table or a workflow engine that persists state for you.', 'Run a job that finds stuck sagas (past their deadline) and resumes or compensates them.'],
      },
      tags: ['state machine', 'persistence', 'recovery', 'timeout'],
    },
    {
      id: 'dt-observability',
      priority: 'should',
      title: { id: 'Lacak saga dari awal sampai akhir', en: 'Trace sagas end to end' },
      summary: {
        id: 'Tampilkan status setiap saga dan langkahnya, dan hubungkan dengan trace ID.',
        en: 'Show the status of each saga and its steps, linked to trace IDs.',
      },
      why: {
        id: 'Saat user bertanya "kenapa order saya belum dikonfirmasi?", tim support harus bisa melihat langkah mana yang tertahan.',
        en: 'When a user asks "why isn’t my order confirmed?", support must be able to see which step is stuck.',
      },
      how: {
        id: ['Alert untuk saga yang terlalu lama di satu status atau sering masuk kompensasi.', 'Sediakan alat admin untuk retry atau kompensasi manual dengan audit log.'],
        en: ['Alert on sagas stuck in one status too long or compensating too often.', 'Provide admin tools for manual retry or compensation, with an audit log.'],
      },
      tags: ['observability', 'tracing', 'support', 'admin tools'],
    },
  ],
};

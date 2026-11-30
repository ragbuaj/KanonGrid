import type { Module } from '../types';

export const messaging: Module = {
  id: 'messaging',
  code: 'MQ',
  name: { id: 'Messaging & Event', en: 'Messaging & Events' },
  description: {
    id: 'Komunikasi asinkron lewat queue dan event: aman dari pesan dobel, pesan hilang, dan pesan rusak.',
    en: 'Asynchronous communication through queues and events, safe against duplicate, lost, and malformed messages.',
  },
  diagram: {
    title: { id: 'Transactional outbox', en: 'Transactional outbox' },
    rows: [
      [{ id: 'svc', label: { id: 'Service', en: 'Service' }, sub: { id: 'buat order', en: 'create order' } }],
      [{ id: 'tx', label: { id: 'Satu transaksi DB', en: 'One DB transaction' }, sub: { id: 'INSERT orders + INSERT outbox', en: 'INSERT orders + INSERT outbox' }, tone: 'primary' }],
      [{ id: 'relay', label: { id: 'Outbox relay', en: 'Outbox relay' }, sub: { id: 'baca outbox, publish', en: 'read outbox, publish' }, tone: 'accent' }],
      [{ id: 'broker', label: { id: 'Message broker', en: 'Message broker' }, sub: { id: 'Kafka / RabbitMQ / SQS', en: 'Kafka / RabbitMQ / SQS' }, tone: 'warning' }],
      [
        { id: 'c1', label: { id: 'Consumer A', en: 'Consumer A' }, sub: { id: 'idempotent', en: 'idempotent' }, tone: 'success' },
        { id: 'c2', label: { id: 'Consumer B', en: 'Consumer B' }, sub: { id: 'idempotent', en: 'idempotent' }, tone: 'success' },
      ],
    ],
    edges: [
      { from: 'svc', to: 'tx' },
      { from: 'tx', to: 'relay' },
      { from: 'relay', to: 'broker' },
      { from: 'broker', to: 'c1' },
      { from: 'broker', to: 'c2' },
    ],
    caption: {
      id: 'Data dan event tersimpan dalam transaksi yang sama, jadi tidak mungkin ada order tanpa event (atau sebaliknya).',
      en: 'Data and event are saved in the same transaction, so you never get an order without its event, or vice versa.',
    },
  },
  practices: [
    {
      id: 'mq-idempotent-consumer',
      priority: 'must',
      title: { id: 'Consumer harus idempotent', en: 'Consumers must be idempotent' },
      summary: {
        id: 'Anggap setiap pesan bisa datang lebih dari sekali, dan pastikan memprosesnya dua kali tidak merusak data.',
        en: 'Assume every message may arrive more than once, and make processing it twice harmless.',
      },
      why: {
        id: 'Hampir semua broker menjamin "at-least-once". Tanpa idempotensi, satu pesan dobel bisa mengirim dua email atau menambah saldo dua kali.',
        en: 'Almost every broker guarantees "at-least-once". Without idempotency, one duplicate can send two emails or credit a balance twice.',
      },
      how: {
        id: [
          'Simpan message ID yang sudah diproses (tabel processed_messages dengan unique key).',
          'Atau buat operasinya alami idempotent, misalnya "set status = PAID" alih-alih "tambah saldo".',
        ],
        en: [
          'Record processed message IDs (a processed_messages table with a unique key).',
          'Or make the operation naturally idempotent, e.g. "set status = PAID" instead of "add to balance".',
        ],
      },
      example: {
        lang: 'sql',
        code: `INSERT INTO processed_messages (message_id) VALUES ($1)
ON CONFLICT DO NOTHING;
-- 0 baris tersisip = pesan dobel, lewati`,
      },
      tags: ['idempotent', 'at least once', 'duplicate', 'consumer'],
    },
    {
      id: 'mq-outbox',
      priority: 'should',
      title: { id: 'Pakai outbox pattern', en: 'Use the outbox pattern' },
      summary: {
        id: 'Simpan event di tabel outbox dalam transaksi yang sama dengan data, lalu publish secara terpisah.',
        en: 'Save events in an outbox table in the same transaction as the data, then publish separately.',
      },
      why: {
        id: 'Menulis ke database lalu publish ke broker adalah dua langkah. Kalau langkah kedua gagal, sistem lain tidak pernah tahu ada perubahan (dual write problem).',
        en: "Writing to the database then publishing to the broker is two steps. If the second fails, other systems never learn about the change (the dual write problem).",
      },
      how: {
        id: ['Relay membaca outbox (polling atau CDC seperti Debezium) dan publish.', 'Tandai baris outbox setelah terkirim, dan bersihkan secara berkala.'],
        en: ['A relay reads the outbox (polling or CDC like Debezium) and publishes.', 'Mark outbox rows once sent and clean them up periodically.'],
      },
      tags: ['outbox', 'dual write', 'cdc', 'debezium'],
    },
    {
      id: 'mq-dlq',
      priority: 'must',
      title: { id: 'Dead letter queue untuk pesan gagal', en: 'Dead letter queues for failed messages' },
      summary: {
        id: 'Setelah beberapa kali retry gagal, pindahkan pesan ke DLQ supaya tidak memblokir antrian.',
        en: 'After several failed retries, move the message to a DLQ so it does not block the queue.',
      },
      why: {
        id: 'Satu pesan rusak (poison message) yang terus di-retry bisa menghentikan pemrosesan semua pesan di belakangnya.',
        en: 'One malformed (poison) message retried forever can halt everything queued behind it.',
      },
      how: {
        id: [
          'Batasi jumlah retry dan beri jeda bertahap.',
          'Pasang alert saat DLQ terisi, dan siapkan alat untuk memeriksa lalu memproses ulang pesan.',
        ],
        en: [
          'Cap retries and use increasing delays.',
          'Alert when the DLQ fills, and have tooling to inspect and replay messages.',
        ],
      },
      diagram: {
        title: { id: 'Alur retry ke DLQ', en: 'Retry flow into a DLQ' },
        rows: [
          [{ id: 'm', label: { id: 'Pesan diproses', en: 'Message processed' } }],
          [{ id: 'ok', label: { id: 'Berhasil?', en: 'Succeeded?' }, tone: 'accent' }],
          [
            { id: 'ack', label: { id: 'Ack', en: 'Ack' }, tone: 'success' },
            { id: 'retry', label: { id: 'Retry < 5?', en: 'Retries < 5?' }, tone: 'warning' },
          ],
          [
            { id: 'again', label: { id: 'Antre lagi + jeda', en: 'Requeue + delay' }, tone: 'primary' },
            { id: 'dlq', label: { id: 'Pindah ke DLQ', en: 'Move to DLQ' }, sub: { id: '+ alert', en: '+ alert' }, tone: 'danger' },
          ],
        ],
        edges: [
          { from: 'm', to: 'ok' },
          { from: 'ok', to: 'ack', label: { id: 'ya', en: 'yes' } },
          { from: 'ok', to: 'retry', label: { id: 'tidak', en: 'no' } },
          { from: 'retry', to: 'again', label: { id: 'ya', en: 'yes' } },
          { from: 'retry', to: 'dlq', label: { id: 'tidak', en: 'no' } },
        ],
      },
      tags: ['dlq', 'dead letter', 'poison message', 'retry'],
    },
    {
      id: 'mq-schema-versioning',
      priority: 'should',
      title: { id: 'Versioning skema pesan', en: 'Version your message schemas' },
      summary: {
        id: 'Perlakukan format pesan sebagai kontrak publik: tambah field boleh, hapus atau ubah arti tidak.',
        en: 'Treat message formats as a public contract: adding fields is fine, removing or changing meaning is not.',
      },
      why: {
        id: 'Producer dan consumer di-deploy terpisah. Perubahan yang tidak kompatibel membuat consumer lama crash.',
        en: 'Producers and consumers deploy independently. Incompatible changes crash older consumers.',
      },
      how: {
        id: [
          'Sertakan versi atau tipe event di setiap pesan.',
          'Pakai schema registry (Avro/Protobuf/JSON Schema) dan cek kompatibilitasnya di CI.',
        ],
        en: [
          'Include a version or event type in every message.',
          'Use a schema registry (Avro/Protobuf/JSON Schema) and check compatibility in CI.',
        ],
      },
      tags: ['schema', 'versioning', 'avro', 'protobuf', 'contract'],
    },
    {
      id: 'mq-ordering',
      priority: 'should',
      title: { id: 'Jaga urutan hanya di tempat yang perlu', en: 'Preserve ordering only where needed' },
      summary: {
        id: 'Pakai partition/message group key (misalnya order_id) supaya event untuk entitas yang sama diproses berurutan.',
        en: 'Use a partition/message group key (e.g. order_id) so events for one entity are processed in order.',
      },
      why: {
        id: 'Urutan global membuat sistem tidak bisa di-scale. Biasanya yang penting hanya urutan per entitas, misalnya "dibuat" sebelum "dibayar".',
        en: 'Global ordering kills scalability. Usually only per-entity order matters, like "created" before "paid".',
      },
      how: {
        id: ['Pilih key yang membagi beban merata.', 'Tetap siapkan consumer untuk menangani event yang datang tidak urut, misalnya dengan nomor versi.'],
        en: ['Pick a key that spreads load evenly.', 'Still handle out-of-order events in consumers, e.g. with version numbers.'],
      },
      tags: ['ordering', 'partition key', 'kafka', 'fifo'],
    },
    {
      id: 'mq-consumer-lag',
      priority: 'should',
      title: { id: 'Pantau consumer lag', en: 'Monitor consumer lag' },
      summary: {
        id: 'Ukur seberapa jauh consumer tertinggal dari pesan terbaru, dan beri alert.',
        en: 'Measure how far consumers lag behind the newest messages, and alert on it.',
      },
      why: {
        id: 'Antrian yang menumpuk diam-diam baru ketahuan saat user komplain notifikasi atau status terlambat berjam-jam.',
        en: 'A silently growing backlog is only noticed when users complain about notifications or statuses being hours late.',
      },
      how: {
        id: ['Pantau jumlah pesan tertunda dan umur pesan tertua.', 'Autoscale consumer berdasarkan lag.'],
        en: ['Track pending message count and the age of the oldest message.', 'Autoscale consumers on lag.'],
      },
      tags: ['consumer lag', 'monitoring', 'backlog', 'autoscaling'],
    },
    {
      id: 'mq-event-design',
      priority: 'nice',
      title: { id: 'Desain event yang jelas', en: 'Design clear events' },
      summary: {
        id: 'Beri nama event dengan bentuk lampau (OrderPaid), dan sertakan ID, waktu, serta data secukupnya.',
        en: 'Name events in the past tense (OrderPaid), and include an ID, timestamp, and just enough data.',
      },
      why: {
        id: 'Event yang terlalu tipis membuat consumer harus memanggil balik service asal. Event yang terlalu gemuk sulit diubah dan bisa membocorkan data.',
        en: 'Too-thin events force consumers to call back the source service. Too-fat events are hard to change and may leak data.',
      },
      how: {
        id: ['Wajib ada: event_id, event_type, occurred_at, dan entity ID.', 'Jangan masukkan data sensitif yang tidak dibutuhkan consumer.'],
        en: ['Required: event_id, event_type, occurred_at, and the entity ID.', "Don't include sensitive data that consumers don't need."],
      },
      tags: ['event design', 'domain event', 'naming'],
    },
  ],
};

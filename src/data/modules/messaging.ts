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
      scenario: {
        id: 'Consumer top-up saldo di sebuah e-wallet crash setelah menambah saldo tapi sebelum mengirim ack ke broker. Broker mengirim ulang pesan yang sama, dan 1.500 user mendapat saldo dobel dengan total kerugian ratusan juta rupiah. Tabel processed_messages dengan unique key membuat pesan kedua langsung dilewati.',
        en: 'An e-wallet\'s top-up consumer crashed after crediting the balance but before acking the broker. The broker redelivered the same message, and 1,500 users got double credit, costing hundreds of millions of rupiah. A processed_messages table with a unique key makes the second message get skipped immediately.',
      },
      references: [
        { label: 'microservices.io — Pattern: Idempotent Consumer', url: 'https://microservices.io/patterns/communication-style/idempotent-consumer.html' },
        { label: 'AWS — Amazon SQS at-least-once delivery', url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html' },
      ],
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
      scenario: {
        id: 'Service order sebuah toko online menyimpan pesanan ke database lalu publish event "OrderCreated" ke Kafka. Saat Kafka gangguan 10 menit, 900 pesanan tersimpan tanpa event, sehingga gudang tidak pernah mengemas barangnya dan pelanggan menunggu berhari-hari. Dengan outbox, event tersimpan di transaksi yang sama dan terkirim otomatis begitu Kafka pulih.',
        en: 'An online store\'s order service saved orders to the database and then published an "OrderCreated" event to Kafka. When Kafka had a 10-minute outage, 900 orders were saved without events, so the warehouse never packed them and customers waited for days. With an outbox, the event is saved in the same transaction and sent automatically once Kafka recovers.',
      },
      references: [
        { label: 'microservices.io — Pattern: Transactional outbox', url: 'https://microservices.io/patterns/data/transactional-outbox.html' },
        { label: 'Debezium — Outbox Event Router', url: 'https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html' },
      ],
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
      scenario: {
        id: 'Satu pesan notifikasi berisi karakter emoji yang membuat parser consumer error. Pesan itu di-retry terus-menerus selama 6 jam dan 200 ribu notifikasi OTP di belakangnya ikut tertahan, sehingga user tidak bisa login. Dengan batas 5 retry lalu pindah ke DLQ, pesan rusak itu disisihkan dan antrian langsung jalan lagi.',
        en: 'One notification message contained an emoji that made the consumer\'s parser fail. It was retried endlessly for 6 hours and 200 thousand OTP notifications behind it were stuck, so users could not log in. With a cap of 5 retries before moving to a DLQ, the bad message is set aside and the queue keeps flowing.',
      },
      references: [
        { label: 'AWS — Using dead-letter queues in Amazon SQS', url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html' },
        { label: 'RabbitMQ — Dead Letter Exchanges', url: 'https://www.rabbitmq.com/docs/dlx' },
      ],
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
      scenario: {
        id: 'Tim pembayaran mengganti field amount dari angka (150000) menjadi objek ({ value, currency }) di event PaymentCompleted. Service loyalty dan akuntansi yang belum di-update langsung crash, dan poin pelanggan tidak bertambah selama 2 hari. Schema registry dengan cek kompatibilitas di CI akan menolak perubahan itu, dan tim cukup menambah field baru tanpa mengubah yang lama.',
        en: 'The payments team changed the amount field in the PaymentCompleted event from a number (150000) to an object ({ value, currency }). The loyalty and accounting services, not yet updated, crashed immediately, and customer points stopped accruing for 2 days. A schema registry with a compatibility check in CI would have rejected the change, and the team could simply add a new field without altering the old one.',
      },
      references: [
        { label: 'Confluent — Schema Evolution and Compatibility', url: 'https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html' },
        { label: 'CloudEvents — A specification for describing event data', url: 'https://cloudevents.io/' },
      ],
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
      scenario: {
        id: 'Event "OrderPaid" dan "OrderCancelled" untuk pesanan yang sama dikirim ke partisi Kafka yang berbeda karena key-nya acak. Consumer memproses pembatalan lebih dulu, lalu pembayaran, sehingga pesanan yang sudah dibatalkan tetap dikirim ke pelanggan. Memakai order_id sebagai partition key menjamin semua event satu pesanan diproses berurutan.',
        en: 'The "OrderPaid" and "OrderCancelled" events for the same order went to different Kafka partitions because the key was random. The consumer processed the cancellation first, then the payment, so an order that had been cancelled still shipped to the customer. Using order_id as the partition key guarantees all events for one order are processed in order.',
      },
      references: [
        { label: 'Apache Kafka — Documentation (topics, partitions and ordering)', url: 'https://kafka.apache.org/documentation/' },
        { label: 'AWS — Amazon SQS FIFO queues (message groups)', url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues.html' },
      ],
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
      scenario: {
        id: 'Consumer pengirim email konfirmasi tiket kereta melambat setelah sebuah deploy, dan antrian menumpuk sampai 300 ribu pesan. Tidak ada alert, jadi masalahnya baru ketahuan 5 jam kemudian saat penumpang komplain belum menerima e-ticket menjelang berangkat. Alert pada umur pesan tertua (misalnya lebih dari 5 menit) akan memberi tahu tim dalam hitungan menit.',
        en: 'The consumer sending train ticket confirmation emails slowed down after a deploy, and the queue piled up to 300 thousand messages. There was no alert, so it was only noticed 5 hours later when passengers complained they had no e-ticket just before departure. An alert on the age of the oldest message (e.g. over 5 minutes) would have told the team within minutes.',
      },
      references: [
        { label: 'AWS — Available CloudWatch metrics for Amazon SQS (ApproximateAgeOfOldestMessage)', url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-available-cloudwatch-metrics.html' },
        { label: 'Apache Kafka — Documentation (monitoring)', url: 'https://kafka.apache.org/documentation/' },
      ],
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
      scenario: {
        id: 'Event "UserUpdated" sebuah aplikasi hanya berisi user_id, sehingga 7 consumer memanggil balik API user service setiap kali ada event, dan saat migrasi data 2 juta user, user service tumbang karena banjir request. Di sisi lain, event lain berisi seluruh profil termasuk NIK yang tidak dibutuhkan consumer. Event dengan data secukupnya menghindari kedua masalah itu.',
        en: 'An app\'s "UserUpdated" event carried only a user_id, so 7 consumers called back the user service API for every event, and during a 2-million-user data migration the user service collapsed under the flood. Meanwhile another event carried the entire profile, including national ID numbers no consumer needed. Events with just enough data avoid both problems.',
      },
      references: [
        { label: 'Martin Fowler — What do you mean by "Event-Driven"?', url: 'https://martinfowler.com/articles/201701-event-driven.html' },
        { label: 'CloudEvents — A specification for describing event data', url: 'https://cloudevents.io/' },
      ],
      tags: ['event design', 'domain event', 'naming'],
    },
  ],
};

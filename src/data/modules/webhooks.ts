import type { Module } from '../types';

export const webhooks: Module = {
  id: 'webhooks',
  code: 'WH',
  name: { id: 'Webhook & Integrasi Pihak Ketiga', en: 'Webhooks & Third-party Integrations' },
  description: {
    id: 'Mengirim webhook ke partner dan memanggil API pihak ketiga secara aman, andal, dan mudah di-debug oleh kedua pihak.',
    en: 'Sending webhooks to partners and calling third-party APIs safely, reliably, and in a way both sides can debug.',
  },
  diagram: {
    title: { id: 'Pengiriman webhook dengan retry', en: 'Webhook delivery with retries' },
    rows: [
      [{ id: 'ev', label: { id: 'Event terjadi', en: 'Event occurs' }, sub: { id: 'simpan di outbox', en: 'saved to outbox' } }],
      [{ id: 'sign', label: { id: 'Tanda tangani payload', en: 'Sign the payload' }, sub: { id: 'HMAC + timestamp + event id', en: 'HMAC + timestamp + event id' }, tone: 'primary' }],
      [{ id: 'post', label: { id: 'POST ke URL partner', en: 'POST to partner URL' }, sub: { id: 'timeout 10 detik', en: '10 second timeout' }, tone: 'accent' }],
      [
        { id: 'ok', label: { id: '2xx: selesai', en: '2xx: delivered' }, tone: 'success' },
        { id: 'retry', label: { id: 'Gagal: jadwalkan ulang', en: 'Failed: reschedule' }, sub: { id: '1m, 5m, 30m, 2j, …', en: '1m, 5m, 30m, 2h, …' }, tone: 'warning' },
      ],
      [{ id: 'off', label: { id: 'Gagal terus: nonaktifkan endpoint', en: 'Keeps failing: disable endpoint' }, sub: { id: '+ email ke partner', en: '+ email the partner' }, tone: 'danger' }],
    ],
    edges: [
      { from: 'ev', to: 'sign' },
      { from: 'sign', to: 'post' },
      { from: 'post', to: 'ok' },
      { from: 'post', to: 'retry' },
      { from: 'retry', to: 'post', dashed: true },
      { from: 'retry', to: 'off', label: { id: 'batas habis', en: 'limit reached' } },
    ],
  },
  practices: [
    {
      id: 'wh-sign-payload',
      priority: 'must',
      title: { id: 'Tanda tangani setiap webhook', en: 'Sign every webhook' },
      summary: {
        id: 'Sertakan signature HMAC atas timestamp + body, supaya partner bisa memastikan webhook benar dari kamu dan tidak diubah.',
        en: 'Include an HMAC signature over timestamp + body so partners can verify it came from you and was not altered.',
      },
      why: {
        id: 'URL webhook partner bisa diketahui orang lain. Tanpa signature, siapa pun bisa mengirim event palsu atas nama sistem kamu.',
        en: "A partner's webhook URL can leak. Without a signature, anyone can send fake events in your name.",
      },
      how: {
        id: [
          'Secret unik per endpoint, bisa dirotasi tanpa downtime (dukung dua secret aktif sementara).',
          'Sertakan timestamp di bagian yang ditandatangani supaya partner bisa menolak replay lama (misalnya lebih dari 5 menit).',
          'Dokumentasikan cara verifikasi beserta contoh kode.',
        ],
        en: [
          'Use a unique secret per endpoint that can be rotated without downtime (support two active secrets briefly).',
          'Include a timestamp in the signed content so partners can reject old replays (e.g. older than 5 minutes).',
          'Document how to verify, with code samples.',
        ],
      },
      example: {
        lang: 'ts',
        code: `const ts = Math.floor(Date.now() / 1000);
const sig = createHmac('sha256', secret).update(\`\${ts}.\${body}\`).digest('hex');

headers['Webhook-Id'] = eventId;
headers['Webhook-Timestamp'] = String(ts);
headers['Webhook-Signature'] = \`v1=\${sig}\`;`,
      },
      tags: ['webhook', 'hmac', 'signature', 'replay'],
      references: [{ label: 'Standard Webhooks specification', url: 'https://www.standardwebhooks.com/' }],
    },
    {
      id: 'wh-retry-schedule',
      priority: 'must',
      title: { id: 'Retry dengan jadwal bertahap', en: 'Retry on an increasing schedule' },
      summary: {
        id: 'Kalau endpoint partner gagal atau timeout, kirim ulang dengan jeda yang makin panjang selama beberapa jam sampai hari.',
        en: 'When a partner endpoint fails or times out, resend with growing delays over hours to days.',
      },
      why: {
        id: 'Server partner bisa sedang deploy atau gangguan sebentar. Tanpa retry, event penting seperti "pembayaran berhasil" hilang begitu saja.',
        en: 'Partner servers may be deploying or briefly down. Without retries, important events like "payment succeeded" are simply lost.',
      },
      how: {
        id: [
          'Kirim dari worker/queue, bukan dari request user.',
          'Anggap hanya 2xx sebagai sukses; 4xx/5xx/timeout dijadwalkan ulang.',
          'Setelah batas percobaan, nonaktifkan endpoint dan beri tahu partner.',
        ],
        en: [
          'Send from a worker/queue, not from the user request.',
          'Treat only 2xx as success; schedule retries for 4xx/5xx/timeouts.',
          'After the retry limit, disable the endpoint and notify the partner.',
        ],
      },
      tags: ['retry', 'backoff', 'delivery', 'queue'],
    },
    {
      id: 'wh-event-id',
      priority: 'must',
      title: { id: 'Event ID unik untuk deduplikasi', en: 'Unique event IDs for deduplication' },
      summary: {
        id: 'Setiap webhook membawa ID event yang sama di setiap percobaan, supaya partner bisa mengabaikan kiriman dobel.',
        en: 'Every webhook carries the same event ID across attempts so partners can ignore duplicates.',
      },
      why: {
        id: 'Retry pasti menghasilkan kiriman dobel, misalnya saat partner sudah memproses tapi respons 200-nya timeout.',
        en: "Retries inevitably cause duplicates, e.g. when the partner processed the event but its 200 response timed out.",
      },
      how: {
        id: ['Dokumentasikan bahwa delivery bersifat at-least-once.', 'Sertakan juga waktu event terjadi supaya partner bisa mengurutkan.'],
        en: ['Document that delivery is at-least-once.', 'Include when the event occurred so partners can order events.'],
      },
      tags: ['idempotency', 'event id', 'at least once', 'dedupe'],
    },
    {
      id: 'wh-ssrf-safe-urls',
      priority: 'must',
      title: { id: 'Validasi URL tujuan webhook', en: 'Validate webhook destination URLs' },
      summary: {
        id: 'URL yang didaftarkan partner wajib HTTPS dan tidak boleh mengarah ke jaringan internal.',
        en: 'Partner-registered URLs must be HTTPS and must not point to internal networks.',
      },
      why: {
        id: 'Fitur webhook adalah jalur SSRF klasik: penyerang mendaftarkan URL internal supaya server kamu memanggil sistem di dalam jaringan.',
        en: 'Webhooks are a classic SSRF path: attackers register internal URLs so your server calls systems inside your network.',
      },
      how: {
        id: [
          'Resolve DNS di setiap pengiriman (bukan hanya saat registrasi) dan tolak IP privat.',
          'Kirim lewat egress proxy dengan IP tetap, supaya partner juga bisa allowlist.',
          'Jangan ikuti redirect otomatis.',
        ],
        en: [
          'Resolve DNS on every send (not just at registration) and reject private IPs.',
          'Send through an egress proxy with fixed IPs so partners can allowlist them.',
          "Don't follow redirects automatically.",
        ],
      },
      tags: ['ssrf', 'https', 'egress', 'allowlist'],
    },
    {
      id: 'wh-delivery-log',
      priority: 'should',
      title: { id: 'Log pengiriman yang bisa dilihat partner', en: 'Delivery logs partners can see' },
      summary: {
        id: 'Tampilkan riwayat pengiriman, status, dan respons di dashboard, plus tombol kirim ulang.',
        en: 'Show delivery history, statuses, and responses in a dashboard, plus a resend button.',
      },
      why: {
        id: 'Tanpa ini, setiap "webhook-nya nggak masuk" berubah jadi tiket support yang harus diselidiki manual oleh engineer.',
        en: 'Without it, every "the webhook never arrived" becomes a support ticket an engineer must investigate by hand.',
      },
      how: {
        id: ['Simpan status code, durasi, dan potongan respons (tanpa data sensitif).', 'Sediakan endpoint test untuk mengirim event contoh.'],
        en: ['Store status code, duration, and a response snippet (no sensitive data).', 'Offer a test endpoint that sends a sample event.'],
      },
      tags: ['developer experience', 'logs', 'replay', 'dashboard'],
    },
    {
      id: 'wh-thin-payload',
      priority: 'should',
      title: { id: 'Payload versioned dan secukupnya', en: 'Versioned, minimal payloads' },
      summary: {
        id: 'Kirim tipe event, versi, ID, dan data inti. Data sensitif lebih baik diambil partner lewat API yang terautentikasi.',
        en: 'Send event type, version, ID, and core data. Sensitive data is better fetched by partners through an authenticated API.',
      },
      why: {
        id: 'Payload yang terlalu gemuk sulit diubah tanpa merusak partner, dan menyebarkan data pribadi ke banyak sistem.',
        en: 'Overly fat payloads are hard to change without breaking partners, and they spread personal data to many systems.',
      },
      how: {
        id: ['Perlakukan payload sebagai kontrak publik: tambah field boleh, hapus/ubah arti tidak.', 'Umumkan perubahan breaking dengan versi baru dan masa transisi.'],
        en: ['Treat payloads as a public contract: adding fields is fine, removing or changing meaning is not.', 'Ship breaking changes as a new version with a transition period.'],
      },
      tags: ['payload', 'versioning', 'contract', 'privacy'],
    },
    {
      id: 'wh-outbound-api-calls',
      priority: 'should',
      title: { id: 'Bungkus panggilan API pihak ketiga', en: 'Wrap third-party API calls' },
      summary: {
        id: 'Akses setiap API eksternal lewat satu client/adapter dengan timeout, retry, circuit breaker, dan metrik.',
        en: 'Reach every external API through one client/adapter with timeouts, retries, circuit breaking, and metrics.',
      },
      why: {
        id: 'Panggilan langsung yang tersebar di banyak tempat sulit dipantau, dan saat API partner berubah semuanya harus diubah satu per satu.',
        en: 'Direct calls scattered everywhere are hard to monitor, and when the partner API changes you must fix them one by one.',
      },
      how: {
        id: [
          'Hormati rate limit partner (baca header 429/Retry-After).',
          'Simpan kredensial di secret manager dan rotasi berkala.',
          'Uji dengan sandbox partner atau fake server di CI.',
        ],
        en: [
          "Respect the partner's rate limits (read 429/Retry-After).",
          'Keep credentials in a secret manager and rotate them regularly.',
          "Test with the partner's sandbox or a fake server in CI.",
        ],
      },
      tags: ['adapter', 'third party', 'circuit breaker', 'sandbox'],
    },
  ],
};

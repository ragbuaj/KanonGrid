import type { Module } from '../types';

export const reliability: Module = {
  id: 'reliability',
  code: 'RE',
  name: { id: 'Reliability & Resilience', en: 'Reliability & Resilience' },
  description: {
    id: 'Membuat sistem tetap berjalan (walau terbatas) saat ada komponen yang lambat, error, atau mati.',
    en: 'Keeping the system running, even in a reduced mode, when components are slow, failing, or down.',
  },
  diagram: {
    title: { id: 'State circuit breaker', en: 'Circuit breaker states' },
    rows: [
      [{ id: 'closed', label: { id: 'Closed', en: 'Closed' }, sub: { id: 'request lewat normal', en: 'requests flow normally' }, tone: 'success' }],
      [{ id: 'open', label: { id: 'Open', en: 'Open' }, sub: { id: 'langsung gagal / fallback', en: 'fail fast / fallback' }, tone: 'danger' }],
      [{ id: 'half', label: { id: 'Half-open', en: 'Half-open' }, sub: { id: 'coba beberapa request', en: 'try a few requests' }, tone: 'warning' }],
    ],
    edges: [
      { from: 'closed', to: 'open', label: { id: 'error > batas', en: 'errors > threshold' } },
      { from: 'open', to: 'half', label: { id: 'setelah jeda', en: 'after cooldown' } },
      { from: 'half', to: 'closed', label: { id: 'sukses', en: 'success' } },
    ],
    caption: {
      id: 'Kalau percobaan di half-open gagal, breaker kembali ke open.',
      en: 'If the half-open trial fails, the breaker goes back to open.',
    },
  },
  practices: [
    {
      id: 'rel-timeouts',
      priority: 'must',
      title: { id: 'Timeout di setiap panggilan keluar', en: 'Timeouts on every outbound call' },
      summary: {
        id: 'HTTP client, query database, dan panggilan antar service wajib punya timeout yang eksplisit.',
        en: 'HTTP clients, database queries, and service calls all need explicit timeouts.',
      },
      why: {
        id: 'Banyak library default-nya menunggu tanpa batas. Satu dependency yang hang bisa menahan semua thread dan menjatuhkan service kamu.',
        en: 'Many libraries wait forever by default. One hanging dependency can hold every thread and take your service down.',
      },
      how: {
        id: [
          'Tetapkan timeout berdasarkan p99 latency normal dependency, ditambah sedikit cadangan.',
          'Teruskan deadline/context dari request awal supaya panggilan turunan ikut berhenti.',
        ],
        en: [
          "Set timeouts from the dependency's normal p99 latency plus some headroom.",
          'Propagate the deadline/context from the original request so downstream calls stop too.',
        ],
      },
      example: {
        lang: 'go',
        code: `ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
defer cancel()
req, _ := http.NewRequestWithContext(ctx, "GET", url, nil)
resp, err := client.Do(req)`,
      },
      tags: ['timeout', 'deadline', 'context', 'hang'],
    },
    {
      id: 'rel-retry-backoff',
      priority: 'must',
      title: { id: 'Retry dengan exponential backoff + jitter', en: 'Retries with exponential backoff + jitter' },
      summary: {
        id: 'Ulangi hanya error sementara, beri jeda yang makin panjang dan acak, dan batasi jumlah percobaan.',
        en: 'Retry only transient errors, with growing randomized delays and a capped number of attempts.',
      },
      why: {
        id: 'Retry langsung tanpa jeda dari ribuan client bisa menjatuhkan service yang sebenarnya hampir pulih (retry storm).',
        en: 'Immediate retries from thousands of clients can knock over a service that was about to recover (retry storm).',
      },
      how: {
        id: [
          'Retry hanya untuk 5xx, 429, dan timeout. Jangan retry 4xx lainnya.',
          'Retry hanya operasi yang idempotent, atau pakai idempotency key.',
          'Contoh jeda: 100ms, 200ms, 400ms (+ acak), maksimal 3 kali.',
        ],
        en: [
          'Retry only 5xx, 429, and timeouts. Never retry other 4xx.',
          'Retry only idempotent operations, or use an idempotency key.',
          'Example delays: 100ms, 200ms, 400ms (+ random), at most 3 attempts.',
        ],
      },
      tags: ['retry', 'backoff', 'jitter', 'retry storm'],
      references: [{ label: 'AWS — Exponential backoff and jitter', url: 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/' }],
    },
    {
      id: 'rel-circuit-breaker',
      priority: 'should',
      title: { id: 'Circuit breaker untuk dependency yang bermasalah', en: 'Circuit breakers for failing dependencies' },
      summary: {
        id: 'Berhenti sementara memanggil dependency yang terus gagal, lalu coba lagi secara bertahap.',
        en: 'Temporarily stop calling a dependency that keeps failing, then retry gradually.',
      },
      why: {
        id: 'Terus memanggil service yang mati hanya membuang waktu user dan memperparah beban service tersebut.',
        en: 'Calling a dead service keeps wasting user time and makes its overload worse.',
      },
      how: {
        id: ['Pakai library (resilience4j, gobreaker, opossum).', 'Siapkan fallback saat breaker terbuka, misalnya data cache atau pesan yang jelas.'],
        en: ['Use a library (resilience4j, gobreaker, opossum).', 'Prepare a fallback for when the breaker is open, like cached data or a clear message.'],
      },
      tags: ['circuit breaker', 'fail fast', 'fallback'],
    },
    {
      id: 'rel-graceful-degradation',
      priority: 'should',
      title: { id: 'Graceful degradation', en: 'Graceful degradation' },
      summary: {
        id: 'Saat fitur pendukung gagal, fitur utama tetap jalan.',
        en: 'When a supporting feature fails, the core feature keeps working.',
      },
      why: {
        id: 'User lebih memilih halaman produk tanpa rekomendasi daripada halaman error.',
        en: 'Users would rather see a product page without recommendations than an error page.',
      },
      how: {
        id: [
          'Tentukan mana fitur inti dan mana pelengkap.',
          'Bungkus panggilan pelengkap dengan timeout pendek dan fallback kosong.',
          'Sediakan feature flag untuk mematikan fitur berat saat darurat.',
        ],
        en: [
          'Decide which features are core and which are nice-to-have.',
          'Wrap nice-to-have calls in short timeouts with empty fallbacks.',
          'Keep feature flags to turn off heavy features in an emergency.',
        ],
      },
      tags: ['degradation', 'fallback', 'feature flag'],
    },
    {
      id: 'rel-bulkhead',
      priority: 'nice',
      title: { id: 'Bulkhead: pisahkan sumber daya', en: 'Bulkheads: isolate resources' },
      summary: {
        id: 'Beri pool koneksi/thread terpisah per dependency supaya satu yang lambat tidak menghabiskan semuanya.',
        en: 'Give each dependency its own connection/thread pool so one slow dependency cannot drain them all.',
      },
      why: {
        id: 'Seperti sekat di kapal: kalau satu ruang bocor, kapal tidak ikut tenggelam.',
        en: "Like the compartments in a ship: one leaking section doesn't sink the whole vessel.",
      },
      how: {
        id: ['Batasi konkurensi per dependency (semaphore).', 'Pisahkan worker untuk job kritis dan job berat.'],
        en: ['Cap concurrency per dependency (semaphore).', 'Separate workers for critical jobs and heavy jobs.'],
      },
      tags: ['bulkhead', 'isolation', 'semaphore'],
    },
    {
      id: 'rel-health-checks',
      priority: 'must',
      title: { id: 'Health check liveness dan readiness', en: 'Liveness and readiness health checks' },
      summary: {
        id: 'Pisahkan "proses masih hidup?" (liveness) dari "siap menerima trafik?" (readiness).',
        en: 'Separate "is the process alive?" (liveness) from "ready for traffic?" (readiness).',
      },
      why: {
        id: 'Kalau liveness ikut mengecek database, gangguan database membuat semua pod di-restart bersamaan dan memperparah keadaan.',
        en: 'If liveness checks the database, a database blip restarts every pod at once and makes things worse.',
      },
      how: {
        id: [
          'Liveness: cukup cek proses merespons.',
          'Readiness: cek dependency penting dan selesainya warm-up.',
          'Buat health endpoint ringan dan tanpa autentikasi, tapi jangan membocorkan detail internal.',
        ],
        en: [
          'Liveness: just check that the process responds.',
          'Readiness: check critical dependencies and that warm-up has finished.',
          "Keep health endpoints light and unauthenticated, but don't leak internal details.",
        ],
      },
      tags: ['health check', 'liveness', 'readiness', 'kubernetes'],
    },
    {
      id: 'rel-graceful-shutdown',
      priority: 'must',
      title: { id: 'Graceful shutdown', en: 'Graceful shutdown' },
      summary: {
        id: 'Saat menerima SIGTERM, berhenti menerima request baru, selesaikan yang berjalan, lalu keluar.',
        en: 'On SIGTERM, stop accepting new requests, finish in-flight work, then exit.',
      },
      why: {
        id: 'Tanpa ini, setiap deploy memutus request dan job yang sedang berjalan, sehingga user melihat error.',
        en: 'Without it, every deploy cuts off in-flight requests and jobs and users see errors.',
      },
      how: {
        id: [
          'Tandai readiness gagal dulu supaya load balancer berhenti mengirim trafik.',
          'Beri batas waktu (misalnya 30 detik) sebelum dipaksa berhenti.',
          'Untuk worker, kembalikan job yang belum selesai ke antrian.',
        ],
        en: [
          'Fail readiness first so the load balancer stops sending traffic.',
          'Allow a deadline (e.g. 30 seconds) before a forced stop.',
          'For workers, return unfinished jobs to the queue.',
        ],
      },
      tags: ['graceful shutdown', 'sigterm', 'deploy'],
    },
    {
      id: 'rel-slo',
      priority: 'should',
      title: { id: 'Tetapkan SLO dan error budget', en: 'Define SLOs and an error budget' },
      summary: {
        id: 'Sepakati target keandalan yang terukur, misalnya 99,9% request sukses di bawah 300 ms.',
        en: 'Agree on measurable reliability targets, e.g. 99.9% of requests succeed under 300 ms.',
      },
      why: {
        id: 'Tanpa target, tim tidak tahu kapan harus fokus ke fitur baru dan kapan harus berhenti untuk memperbaiki keandalan.',
        en: 'Without targets, teams cannot tell when to ship features and when to stop and fix reliability.',
      },
      how: {
        id: [
          '99,9% per bulan berarti jatah gangguan sekitar 43 menit.',
          'Kalau error budget habis, prioritaskan pekerjaan keandalan.',
        ],
        en: [
          '99.9% per month means about 43 minutes of allowed downtime.',
          'When the error budget runs out, prioritize reliability work.',
        ],
      },
      tags: ['slo', 'sla', 'sli', 'error budget'],
      references: [{ label: 'Google SRE Book — Service Level Objectives', url: 'https://sre.google/sre-book/service-level-objectives/' }],
    },
    {
      id: 'rel-no-spof',
      priority: 'should',
      title: { id: 'Hilangkan single point of failure', en: 'Remove single points of failure' },
      summary: {
        id: 'Komponen penting berjalan minimal dua dan tersebar di beberapa availability zone.',
        en: 'Critical components run at least twice and across multiple availability zones.',
      },
      why: {
        id: 'Satu mesin, satu zona, atau satu orang yang memegang akses adalah titik yang suatu saat pasti gagal.',
        en: 'One machine, one zone, or one person holding access will eventually fail.',
      },
      how: {
        id: [
          'Database dengan failover otomatis (multi-AZ).',
          'Latih failover dan disaster recovery secara berkala (game day).',
        ],
        en: [
          'Use databases with automatic failover (multi-AZ).',
          'Practice failover and disaster recovery regularly (game days).',
        ],
      },
      tags: ['spof', 'multi-az', 'failover', 'disaster recovery'],
    },
  ],
};

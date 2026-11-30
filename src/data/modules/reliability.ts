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
      scenario: {
        id: 'Service checkout memanggil API ongkir tanpa timeout. Saat API itu hang, setiap request checkout menunggu tanpa batas, worker pool habis dalam 3 menit, dan halaman produk yang tidak berhubungan ikut down. Timeout 2 detik membuat checkout gagal cepat atau memakai tarif cadangan, sementara bagian lain tetap hidup.',
        en: 'The checkout service called a shipping-rate API with no timeout. When that API hung, every checkout request waited forever, the worker pool ran out in 3 minutes, and unrelated product pages went down too. A 2-second timeout makes checkout fail fast or use a fallback rate while everything else stays up.',
      },
      references: [
        { label: 'AWS Builders\' Library — Timeouts, retries, and backoff with jitter', url: 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/' },
      ],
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
      scenario: {
        id: 'Database sempat terputus 5 detik. Ribuan worker langsung retry tanpa jeda, masing-masing 10 kali per detik, sehingga database yang baru pulih langsung kewalahan lagi dan gangguan memanjang jadi 40 menit. Backoff dengan jitter menyebarkan retry sehingga database bisa pulih dalam hitungan detik.',
        en: 'The database dropped for 5 seconds. Thousands of workers retried immediately, each 10 times a second, so the freshly recovered database was overwhelmed again and the outage stretched to 40 minutes. Backoff with jitter spreads retries out so the database can recover within seconds.',
      },
      references: [
        { label: 'AWS — Exponential backoff and jitter', url: 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/' },
        { label: 'AWS Builders\' Library — Timeouts, retries, and backoff with jitter', url: 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/' },
      ],
      tags: ['retry', 'backoff', 'jitter', 'retry storm'],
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
      scenario: {
        id: 'Layanan rekomendasi produk mati total. Tanpa circuit breaker, halaman produk tetap memanggilnya dan menunggu timeout 3 detik di setiap request, jadi seluruh toko terasa lambat. Dengan breaker, setelah beberapa kegagalan panggilan itu langsung dilewati dan halaman tampil normal tanpa rekomendasi.',
        en: 'The product recommendation service went completely down. Without a circuit breaker, product pages kept calling it and waited for a 3-second timeout on every request, so the whole store felt slow. With a breaker, after a few failures the call is skipped and the page renders normally without recommendations.',
      },
      references: [
        { label: 'Martin Fowler — CircuitBreaker', url: 'https://martinfowler.com/bliki/CircuitBreaker.html' },
      ],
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
      scenario: {
        id: 'Saat promo 12.12, service ulasan produk sebuah toko online kewalahan. Karena halaman produk menganggap ulasan wajib ada, error ulasan membuat seluruh halaman produk menampilkan error 500 dan penjualan berhenti satu jam. Kalau ulasan diperlakukan sebagai pelengkap, halaman tetap tampil dengan tulisan "Ulasan sedang tidak tersedia".',
        en: 'During a 12.12 sale, an online store\'s review service was overwhelmed. Because product pages treated reviews as required, review errors turned every product page into a 500 and sales stopped for an hour. Treating reviews as optional keeps the page up with a "Reviews are temporarily unavailable" note.',
      },
      references: [
        { label: 'Google SRE Book — Addressing Cascading Failures', url: 'https://sre.google/sre-book/addressing-cascading-failures/' },
      ],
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
      scenario: {
        id: 'Aplikasi HR memakai satu connection pool berisi 50 koneksi untuk semua fitur. Ekspor laporan bulanan yang lambat memakai 48 koneksi sekaligus, sehingga karyawan tidak bisa absen pagi itu. Pool terpisah, misalnya 10 koneksi khusus laporan, membuat fitur absen tetap punya jatahnya sendiri.',
        en: 'An HR app used one 50-connection pool for every feature. A slow monthly report export grabbed 48 connections at once, so employees could not check in that morning. Separate pools, e.g. 10 connections reserved for reports, keep attendance with its own share.',
      },
      references: [
        { label: 'Microsoft Azure Architecture Center — Bulkhead pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead' },
      ],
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
      scenario: {
        id: 'Liveness probe sebuah API ikut mengecek koneksi database. Saat database failover selama 30 detik, Kubernetes menganggap semua pod rusak dan me-restart-nya bersamaan, sehingga API butuh 5 menit untuk kembali, jauh lebih lama dari gangguan database-nya. Kalau cek database hanya ada di readiness, pod cukup berhenti menerima trafik sebentar.',
        en: 'An API\'s liveness probe also checked the database connection. During a 30-second database failover, Kubernetes decided every pod was broken and restarted them all at once, so the API took 5 minutes to come back, far longer than the database blip. With the database check only in readiness, pods would just stop taking traffic briefly.',
      },
      references: [
        { label: 'Kubernetes Docs — Configure liveness, readiness and startup probes', url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/' },
      ],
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
      scenario: {
        id: 'Setiap kali aplikasi pemesanan tiket di-deploy, sekitar 200 user mendapat error 502 di tengah pembayaran karena pod langsung dimatikan. Dengan graceful shutdown, pod berhenti menerima request baru, menyelesaikan pembayaran yang sedang berjalan, lalu keluar dengan rapi.',
        en: 'Every time a ticketing app was deployed, about 200 users got a 502 in the middle of payment because pods were killed instantly. With graceful shutdown, a pod stops taking new requests, finishes in-flight payments, then exits cleanly.',
      },
      references: [
        { label: 'Kubernetes Docs — Pod lifecycle: termination of Pods', url: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/' },
      ],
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
      scenario: {
        id: 'Tim produk ingin rilis fitur setiap hari, sementara tim infra ingin membekukan rilis karena "sering error". Dengan SLO 99,9% per bulan, keputusannya jadi berbasis data: bulan ini gangguan baru 10 menit dari jatah 43 menit, jadi rilis boleh jalan; kalau jatahnya habis, tim fokus ke perbaikan.',
        en: 'The product team wanted daily releases while the infra team wanted a freeze because things "break a lot". With a 99.9% monthly SLO, the decision becomes data-driven: this month has used 10 of the 43 allowed minutes, so releases go ahead; once the budget is gone, the team focuses on fixes.',
      },
      references: [
        { label: 'Google SRE Book — Service Level Objectives', url: 'https://sre.google/sre-book/service-level-objectives/' },
        { label: 'Google SRE Workbook — Implementing SLOs', url: 'https://sre.google/workbook/implementing-slos/' },
      ],
      tags: ['slo', 'sla', 'sli', 'error budget'],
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
      scenario: {
        id: 'Seluruh database aplikasi koperasi simpan pinjam berjalan di satu server di satu zona. Saat data center zona itu mati listrik selama 4 jam, aplikasi ikut mati total. Dengan database multi-AZ dan failover otomatis, perpindahan ke zona lain biasanya selesai dalam hitungan menit.',
        en: 'A savings-and-loan cooperative app ran its whole database on one server in one zone. When that zone\'s data center lost power for 4 hours, the app was down the entire time. With a multi-AZ database and automatic failover, switching to another zone usually takes minutes.',
      },
      references: [
        { label: 'AWS Well-Architected — Reliability Pillar', url: 'https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html' },
      ],
      tags: ['spof', 'multi-az', 'failover', 'disaster recovery'],
    },
  ],
};

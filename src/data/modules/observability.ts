import type { Module } from '../types';

export const observability: Module = {
  id: 'observability',
  code: 'OB',
  name: { id: 'Observability', en: 'Observability' },
  description: {
    id: 'Log, metrik, dan tracing supaya tim bisa tahu apa yang terjadi di production dan menemukan penyebab masalah dengan cepat.',
    en: 'Logs, metrics, and traces so the team knows what happens in production and finds root causes fast.',
  },
  diagram: {
    title: { id: 'Tiga pilar observability', en: 'The three pillars of observability' },
    rows: [
      [{ id: 'svc', label: { id: 'Service', en: 'Service' }, sub: { id: 'OpenTelemetry SDK', en: 'OpenTelemetry SDK' } }],
      [
        { id: 'm', label: { id: 'Metrik', en: 'Metrics' }, sub: { id: 'ada masalah?', en: 'is something wrong?' }, tone: 'primary' },
        { id: 't', label: { id: 'Trace', en: 'Traces' }, sub: { id: 'di mana?', en: 'where?' }, tone: 'accent' },
        { id: 'l', label: { id: 'Log', en: 'Logs' }, sub: { id: 'kenapa?', en: 'why?' }, tone: 'warning' },
      ],
      [{ id: 'dash', label: { id: 'Dashboard + alert', en: 'Dashboards + alerts' }, sub: { id: 'dihubungkan lewat trace_id', en: 'linked by trace_id' }, tone: 'success' }],
    ],
    edges: [
      { from: 'svc', to: 'm' },
      { from: 'svc', to: 't' },
      { from: 'svc', to: 'l' },
      { from: 'm', to: 'dash' },
      { from: 't', to: 'dash' },
      { from: 'l', to: 'dash' },
    ],
  },
  practices: [
    {
      id: 'obs-structured-logging',
      priority: 'must',
      title: { id: 'Structured logging', en: 'Structured logging' },
      summary: {
        id: 'Tulis log dalam format JSON dengan field yang konsisten, bukan kalimat bebas.',
        en: 'Write logs as JSON with consistent fields, not free-form sentences.',
      },
      why: {
        id: 'Log terstruktur bisa difilter dan dihitung, misalnya "semua error untuk user_id=42 dalam 1 jam terakhir".',
        en: 'Structured logs can be filtered and aggregated, like "all errors for user_id=42 in the last hour".',
      },
      how: {
        id: [
          'Field wajib: timestamp, level, service, trace_id, dan pesan.',
          'Pakai level dengan disiplin: ERROR untuk yang perlu ditindaklanjuti, INFO untuk kejadian penting, DEBUG dimatikan di production.',
        ],
        en: [
          'Required fields: timestamp, level, service, trace_id, and message.',
          'Use levels with discipline: ERROR for actionable issues, INFO for key events, DEBUG off in production.',
        ],
      },
      example: {
        lang: 'json',
        code: `{"ts":"2026-11-30T10:00:00Z","level":"error","service":"checkout",
 "trace_id":"4bf92f3577b34da6","order_id":"ord_91","msg":"payment declined",
 "reason":"insufficient_funds"}`,
      },
      scenario: {
        id: 'Tim aplikasi kasir menerima laporan "pembayaran gagal" dari satu merchant. Lognya berupa kalimat bebas seperti "Error saat bayar untuk toko X", jadi butuh 2 jam grep manual. Dengan log JSON yang punya field merchant_id dan level, query level=error AND merchant_id=88 menjawabnya dalam hitungan detik.',
        en: 'A point-of-sale team got a "payment failed" report from one merchant. The logs were free-form sentences like "Error paying for store X", so it took 2 hours of manual grep. With JSON logs that have merchant_id and level fields, the query level=error AND merchant_id=88 answers it in seconds.',
      },
      references: [
        { label: 'OpenTelemetry — Logs', url: 'https://opentelemetry.io/docs/concepts/signals/logs/' },
        { label: 'OWASP — Logging Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html' },
      ],
      tags: ['logging', 'json', 'structured', 'log level'],
    },
    {
      id: 'obs-correlation-id',
      priority: 'must',
      title: { id: 'Correlation / trace ID di setiap request', en: 'Correlation / trace ID on every request' },
      summary: {
        id: 'Buat ID unik per request dan teruskan ke semua service, log, dan respons error.',
        en: 'Create a unique ID per request and pass it to every service, log line, and error response.',
      },
      why: {
        id: 'Tanpa ID ini, melacak satu keluhan user di antara jutaan baris log dari puluhan service hampir mustahil.',
        en: 'Without it, tracing one user complaint through millions of log lines across dozens of services is nearly impossible.',
      },
      how: {
        id: ['Pakai standar W3C traceparent.', 'Tampilkan trace ID di pesan error ke user supaya tim support bisa langsung mencarinya.'],
        en: ['Use the W3C traceparent standard.', 'Show the trace ID in user-facing errors so support can look it up directly.'],
      },
      scenario: {
        id: 'User aplikasi travel mengirim screenshot "Terjadi kesalahan" saat memesan tiket. Request itu melewati 6 service, dan tanpa ID bersama, tim support harus mencocokkan log berdasarkan jam dan tebakan. Kalau pesan error menampilkan trace ID, support cukup menempelkannya di pencarian log dan langsung melihat service yang gagal.',
        en: 'A travel app user sent a screenshot of "Something went wrong" while booking a ticket. The request crossed 6 services, and without a shared ID, support had to match logs by timestamp and guesswork. If the error shows a trace ID, support just pastes it into log search and sees the failing service right away.',
      },
      references: [
        { label: 'W3C — Trace Context', url: 'https://www.w3.org/TR/trace-context/' },
      ],
      tags: ['trace id', 'correlation id', 'traceparent', 'w3c'],
    },
    {
      id: 'obs-no-secrets-in-logs',
      priority: 'must',
      title: { id: 'Jangan log secret dan data pribadi', en: "Don't log secrets or personal data" },
      summary: {
        id: 'Password, token, nomor kartu, dan data pribadi harus disamarkan sebelum ditulis ke log.',
        en: 'Passwords, tokens, card numbers, and personal data must be masked before logging.',
      },
      why: {
        id: 'Log biasanya diakses lebih banyak orang dan disimpan lebih lama daripada database. Kebocoran dari log sering terjadi.',
        en: 'Logs are usually readable by more people and kept longer than the database. Leaks through logs are common.',
      },
      how: {
        id: [
          'Pakai redaction otomatis di logger untuk field seperti password, authorization, dan token.',
          'Jangan log seluruh body request/response.',
          'Batasi akses dan masa simpan log.',
        ],
        en: [
          'Use automatic redaction in the logger for fields like password, authorization, and token.',
          "Don't log whole request/response bodies.",
          'Restrict access to logs and how long they are kept.',
        ],
      },
      scenario: {
        id: 'Sebuah fintech mencatat seluruh body request login untuk debugging. Log itu dikirim ke layanan log pihak ketiga yang bisa diakses 40 engineer, dan berisi password asli user selama berbulan-bulan. Redaction otomatis di logger akan menulis password sebagai [REDACTED] sejak awal.',
        en: 'A fintech logged full login request bodies for debugging. Those logs went to a third-party log service that 40 engineers could access, and held users\' real passwords for months. Automatic redaction in the logger would have written the password as [REDACTED] from day one.',
      },
      references: [
        { label: 'OWASP — Logging Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html' },
      ],
      tags: ['pii', 'redaction', 'secret', 'privacy'],
    },
    {
      id: 'obs-red-use-metrics',
      priority: 'must',
      title: { id: 'Metrik RED dan USE', en: 'RED and USE metrics' },
      summary: {
        id: 'Untuk service: Rate, Errors, Duration. Untuk resource: Utilization, Saturation, Errors.',
        en: 'For services: Rate, Errors, Duration. For resources: Utilization, Saturation, Errors.',
      },
      why: {
        id: 'Dua kerangka ini memberi daftar metrik minimum yang cukup untuk menjawab "ada yang salah atau tidak?".',
        en: 'These two frameworks give a minimal metric set that answers "is something wrong?".',
      },
      how: {
        id: [
          'Ukur latency sebagai histogram (p50, p95, p99), bukan hanya rata-rata.',
          'Hindari label dengan kardinalitas tinggi seperti user_id di metrik.',
        ],
        en: [
          'Measure latency as a histogram (p50, p95, p99), not just averages.',
          'Avoid high-cardinality labels like user_id in metrics.',
        ],
      },
      scenario: {
        id: 'Dashboard API toko online menunjukkan rata-rata latency 120 ms, jadi semuanya tampak normal. Padahal p99 sudah 8 detik: 1 dari 100 pembeli, biasanya yang keranjangnya besar, menunggu lama lalu batal. Histogram dengan p95/p99 langsung memperlihatkan masalah yang disembunyikan angka rata-rata.',
        en: 'An online store\'s API dashboard showed an average latency of 120 ms, so everything looked fine. But p99 was already 8 seconds: 1 in 100 shoppers, usually those with big carts, waited ages and gave up. A histogram with p95/p99 immediately shows what the average was hiding.',
      },
      references: [
        { label: 'Brendan Gregg — The USE Method', url: 'https://www.brendangregg.com/usemethod.html' },
        { label: 'Prometheus — Histograms and summaries', url: 'https://prometheus.io/docs/practices/histograms/' },
      ],
      tags: ['metrics', 'red', 'use', 'prometheus', 'percentile'],
    },
    {
      id: 'obs-tracing',
      priority: 'should',
      title: { id: 'Distributed tracing', en: 'Distributed tracing' },
      summary: {
        id: 'Lacak satu request yang melewati banyak service untuk melihat di mana waktu habis.',
        en: 'Follow one request across many services to see where time is spent.',
      },
      why: {
        id: 'Saat request lambat melewati 8 service, trace langsung menunjukkan service mana yang menjadi penyebab.',
        en: 'When a slow request crosses 8 services, a trace shows exactly which one is to blame.',
      },
      how: {
        id: ['Pakai OpenTelemetry supaya tidak terkunci ke satu vendor.', 'Pakai sampling: simpan semua trace yang error, ambil sebagian dari yang sukses.'],
        en: ['Use OpenTelemetry to avoid vendor lock-in.', 'Sample: keep every error trace and a fraction of successful ones.'],
      },
      scenario: {
        id: 'Halaman checkout tiba-tiba butuh 4 detik, dan tim saling tunjuk antara service keranjang, promo, dan ongkir selama sehari penuh. Trace OpenTelemetry memperlihatkan 3,5 detik habis di API ongkir pihak ketiga yang ternyata dipanggil berulang di dalam loop.',
        en: 'The checkout page suddenly took 4 seconds, and the team spent a whole day blaming the cart, promo, and shipping services. An OpenTelemetry trace showed 3.5 seconds spent in a third-party shipping-rate API that was being called repeatedly inside a loop.',
      },
      references: [
        { label: 'OpenTelemetry — Traces', url: 'https://opentelemetry.io/docs/concepts/signals/traces/' },
        { label: 'OpenTelemetry — Sampling', url: 'https://opentelemetry.io/docs/concepts/sampling/' },
      ],
      tags: ['tracing', 'opentelemetry', 'jaeger', 'span', 'sampling'],
    },
    {
      id: 'obs-symptom-alerts',
      priority: 'should',
      title: { id: 'Alert berdasarkan gejala yang dirasakan user', en: 'Alert on user-facing symptoms' },
      summary: {
        id: 'Alert untuk error rate dan latency yang melanggar SLO, bukan untuk setiap CPU yang sempat 80%.',
        en: 'Alert on error rates and latency that breach SLOs, not on every CPU spike to 80%.',
      },
      why: {
        id: 'Terlalu banyak alert yang tidak penting membuat tim kebal (alert fatigue), lalu melewatkan alert yang benar-benar penting.',
        en: 'Too many unimportant alerts numb the team (alert fatigue) until they miss the one that matters.',
      },
      how: {
        id: [
          'Setiap alert harus bisa ditindaklanjuti dan punya runbook.',
          'Pakai burn rate alert berdasarkan SLO.',
          'Tinjau dan hapus alert yang sering berbunyi tanpa tindakan.',
        ],
        en: [
          'Every alert must be actionable and link to a runbook.',
          'Use SLO-based burn rate alerts.',
          'Review and delete alerts that fire often with no action taken.',
        ],
      },
      scenario: {
        id: 'Tim on-call sebuah aplikasi HR menerima 200 alert per minggu, kebanyakan "CPU > 80%" yang hilang sendiri. Saat error login benar-benar naik ke 30% pada Senin pagi, alert itu tenggelam di antara alert lain dan baru ditangani 2 jam kemudian. Alert berbasis burn rate SLO hanya berbunyi saat user benar-benar terdampak.',
        en: 'An HR app\'s on-call team got 200 alerts a week, mostly "CPU > 80%" that cleared on their own. When login errors really jumped to 30% on a Monday morning, that alert drowned among the rest and was handled 2 hours later. SLO burn rate alerts only fire when users are actually affected.',
      },
      references: [
        { label: 'Google SRE Workbook — Alerting on SLOs', url: 'https://sre.google/workbook/alerting-on-slos/' },
      ],
      tags: ['alerting', 'slo', 'burn rate', 'runbook', 'on-call'],
    },
    {
      id: 'obs-dashboards',
      priority: 'nice',
      title: { id: 'Dashboard per service', en: 'A dashboard per service' },
      summary: {
        id: 'Setiap service punya dashboard standar: trafik, error, latency, saturasi, dan dependency.',
        en: 'Each service has a standard dashboard: traffic, errors, latency, saturation, and dependencies.',
      },
      why: {
        id: 'Saat insiden, tim butuh satu tempat untuk melihat kondisi tanpa harus menyusun query dari nol.',
        en: 'During incidents, the team needs one place to see the state without writing queries from scratch.',
      },
      how: {
        id: ['Simpan dashboard sebagai kode (Grafana JSON, Terraform).', 'Tandai waktu deploy di grafik supaya mudah melihat hubungan deploy dengan error.'],
        en: ['Keep dashboards as code (Grafana JSON, Terraform).', 'Annotate deploys on graphs to correlate releases with errors.'],
      },
      scenario: {
        id: 'Error rate service pembayaran naik pukul 14.05. Karena dashboard menandai ada deploy pukul 14.03, tim langsung mencurigai rilis itu, melakukan rollback, dan masalah selesai dalam 10 menit, bukan sejam menebak-nebak.',
        en: 'The payment service\'s error rate jumped at 14:05. Because the dashboard marked a deploy at 14:03, the team suspected that release right away, rolled back, and fixed it in 10 minutes instead of an hour of guessing.',
      },
      references: [
        { label: 'Grafana — Dashboard best practices', url: 'https://grafana.com/docs/grafana/latest/dashboards/build-dashboards/best-practices/' },
        { label: 'Google SRE Book — Monitoring Distributed Systems', url: 'https://sre.google/sre-book/monitoring-distributed-systems/' },
      ],
      tags: ['dashboard', 'grafana', 'deploy annotation'],
    },
  ],
};

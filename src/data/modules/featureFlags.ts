import type { Module } from '../types';

export const featureFlags: Module = {
  id: 'feature-flags',
  code: 'FF',
  name: { id: 'Feature Flags & Experimentation', en: 'Feature Flags & Experimentation' },
  description: {
    id: 'Mengendalikan siapa melihat fitur apa tanpa deploy ulang, dan menguji perubahan dengan eksperimen yang jujur.',
    en: 'Controlling who sees which feature without redeploying, and testing changes with honest experiments.',
  },
  diagram: {
    title: { id: 'Siklus hidup sebuah flag', en: 'Lifecycle of a flag' },
    rows: [
      [{ id: 'create', label: { id: 'Buat flag', en: 'Create flag' }, sub: { id: 'pemilik + tanggal kedaluwarsa', en: 'owner + expiry date' }, tone: 'neutral' }],
      [{ id: 'internal', label: { id: 'Aktif untuk tim internal', en: 'On for internal team' }, tone: 'primary' }],
      [{ id: 'ramp', label: { id: 'Naik bertahap', en: 'Ramp up' }, sub: { id: '1% → 10% → 50% → 100%', en: '1% → 10% → 50% → 100%' }, tone: 'accent' }],
      [{ id: 'cleanup', label: { id: 'Hapus flag dari kode', en: 'Remove flag from code' }, sub: { id: 'jangan biarkan menumpuk', en: "don't let flags pile up" }, tone: 'success' }],
    ],
    edges: [
      { from: 'create', to: 'internal' },
      { from: 'internal', to: 'ramp' },
      { from: 'ramp', to: 'cleanup' },
    ],
  },
  practices: [
    {
      id: 'ff-flag-types',
      priority: 'should',
      title: { id: 'Bedakan jenis flag', en: 'Distinguish flag types' },
      summary: {
        id: 'Flag rilis (sementara), kill switch operasional (jangka panjang), flag eksperimen, dan flag izin/paket punya aturan berbeda.',
        en: 'Release flags (temporary), ops kill switches (long-lived), experiment flags, and permission/plan flags follow different rules.',
      },
      why: {
        id: 'Mencampur semuanya membuat flag rilis yang seharusnya dihapus bertahan bertahun-tahun, sementara kill switch penting malah ikut terhapus.',
        en: 'Mixing them means release flags that should be removed live for years, while important kill switches get deleted by mistake.',
      },
      how: {
        id: ['Tandai tipe flag saat dibuat.', 'Flag izin/paket langganan sebaiknya ada di sistem otorisasi, bukan di flag service.'],
        en: ['Tag the flag type at creation.', 'Permission/plan flags belong in your authorization system, not the flag service.'],
      },
      scenario: {
        id: 'Saat membersihkan flag lama, seorang developer menghapus "disable-payment-retry" karena mengira itu flag rilis yang sudah selesai. Padahal itu kill switch untuk mematikan retry saat payment gateway bermasalah, dan saat gateway gangguan bulan berikutnya, tim tidak punya cara cepat untuk menghentikan retry yang membanjiri gateway. Tipe flag yang jelas membuat kill switch tidak ikut masuk daftar pembersihan.',
        en: 'While cleaning up old flags, a developer deleted "disable-payment-retry", thinking it was a finished release flag. It was actually a kill switch for turning off retries when the payment gateway misbehaves, and when the gateway failed the next month, the team had no quick way to stop retries from flooding it. Clear flag types keep kill switches off the cleanup list.',
      },
      references: [
        { label: 'Pete Hodgson (martinfowler.com) — Feature Toggles (categories of toggles)', url: 'https://martinfowler.com/articles/feature-toggles.html' },
      ],
      tags: ['feature flags', 'kill switch', 'release toggle', 'flag types'],
    },
    {
      id: 'ff-safe-defaults',
      priority: 'must',
      title: { id: 'Default yang aman saat flag service gagal', en: 'Safe defaults when the flag service fails' },
      summary: {
        id: 'Setiap flag punya nilai default di kode, dan aplikasi tetap jalan kalau flag service lambat atau mati.',
        en: 'Every flag has a default in code, and the app keeps working if the flag service is slow or down.',
      },
      why: {
        id: 'Flag service bisa menjadi titik kegagalan tunggal: kalau setiap request menunggu flag, gangguan flag service menjatuhkan seluruh aplikasi.',
        en: 'A flag service can become a single point of failure: if every request waits on flags, a flag outage takes down the whole app.',
      },
      how: {
        id: [
          'Evaluasi flag dari cache lokal yang diperbarui di background, bukan memanggil API di setiap request.',
          'Default fitur baru = mati; default kill switch = fitur tetap jalan.',
        ],
        en: [
          'Evaluate flags from a local cache refreshed in the background, not an API call per request.',
          'Default for new features = off; default for kill switches = feature stays on.',
        ],
      },
      scenario: {
        id: 'Aplikasi e-learning memanggil API flag service di setiap request tanpa timeout. Saat flag service mati 15 menit, semua halaman ikut menunggu sampai habis waktu dan seluruh aplikasi tidak bisa dipakai, padahal hanya 2 fitur yang memakai flag. Dengan cache lokal dan nilai default di kode, aplikasi tetap jalan dengan nilai flag terakhir yang diketahui.',
        en: 'An e-learning app called the flag service API on every request with no timeout. When the flag service went down for 15 minutes, every page waited until it timed out and the whole app was unusable, although only 2 features used flags. With a local cache and in-code defaults, the app keeps running on the last known flag values.',
      },
      references: [
        { label: 'OpenFeature — Specification: Flag Evaluation API', url: 'https://openfeature.dev/specification/sections/flag-evaluation' },
        { label: 'Pete Hodgson (martinfowler.com) — Feature Toggles', url: 'https://martinfowler.com/articles/feature-toggles.html' },
      ],
      tags: ['defaults', 'resilience', 'flag service', 'cache'],
    },
    {
      id: 'ff-consistent-assignment',
      priority: 'should',
      title: { id: 'Pembagian user yang konsisten', en: 'Consistent user assignment' },
      summary: {
        id: 'Untuk rollout persentase, hash ID user (atau tenant) supaya user yang sama selalu mendapat variasi yang sama.',
        en: 'For percentage rollouts, hash the user (or tenant) ID so the same user always gets the same variation.',
      },
      why: {
        id: 'Pembagian acak per request membuat fitur muncul-hilang setiap kali halaman dimuat ulang, membingungkan user dan merusak data eksperimen.',
        en: 'Random per-request assignment makes features flicker on reload, confusing users and ruining experiment data.',
      },
      how: {
        id: ['Pakai hash(flagKey + userId) mod 100.', 'Untuk B2B, bagi per tenant supaya satu tim melihat hal yang sama.'],
        en: ['Use hash(flagKey + userId) mod 100.', 'For B2B, assign per tenant so one team sees the same thing.'],
      },
      example: {
        lang: 'ts',
        code: `function inRollout(flagKey: string, userId: string, percent: number) {
  const bucket = murmurhash(\`\${flagKey}:\${userId}\`) % 100;
  return bucket < percent;
}`,
      },
      scenario: {
        id: 'Tampilan checkout baru di toko online diaktifkan untuk 20% request secara acak. User yang me-refresh halaman melihat tampilan berganti-ganti, sebagian keranjangnya terlihat kosong, dan tiket support naik 3 kali lipat. Dengan hash ID user, setiap user tetap melihat tampilan yang sama di setiap kunjungan.',
        en: 'A new checkout layout in an online store was enabled for a random 20% of requests. Users who refreshed saw the layout switch back and forth, some saw an empty cart, and support tickets tripled. Hashing the user ID keeps each user on the same layout on every visit.',
      },
      references: [
        { label: 'Unleash — Activation strategies (gradual rollout and stickiness)', url: 'https://docs.getunleash.io/reference/activation-strategies' },
        { label: 'LaunchDarkly — Percentage rollouts', url: 'https://launchdarkly.com/docs/home/releases/percentage-rollouts' },
      ],
      tags: ['rollout', 'bucketing', 'hashing', 'consistency'],
    },
    {
      id: 'ff-cleanup',
      priority: 'should',
      title: { id: 'Hapus flag yang sudah selesai', en: 'Remove finished flags' },
      summary: {
        id: 'Flag rilis yang sudah 100% aktif dihapus dari kode dan dari flag service dalam waktu yang ditentukan.',
        en: 'Release flags at 100% are removed from code and the flag service within a set time.',
      },
      why: {
        id: 'Flag yang menumpuk membuat kode penuh cabang mati, kombinasi yang sulit diuji, dan risiko seseorang mematikan flag lama tanpa sengaja.',
        en: 'Accumulated flags leave dead branches, untestable combinations, and the risk of someone flipping an old flag by accident.',
      },
      how: {
        id: ['Wajibkan pemilik dan tanggal kedaluwarsa saat membuat flag.', 'Buat tiket pembersihan otomatis saat flag mencapai 100%.'],
        en: ['Require an owner and expiry date when creating a flag.', 'Auto-create a cleanup ticket when a flag reaches 100%.'],
      },
      scenario: {
        id: 'Setelah 2 tahun, sebuah aplikasi SaaS punya 340 flag dan tidak ada yang tahu separuhnya untuk apa. Seorang admin mematikan flag lama yang ternyata masih mengatur perhitungan pajak, sehingga invoice satu hari salah hitung. Pemilik dan tanggal kedaluwarsa wajib untuk setiap flag membuat jumlah flag aktif tetap kecil dan jelas pemiliknya.',
        en: 'After 2 years, a SaaS app had 340 flags and nobody knew what half of them did. An admin switched off an old flag that, as it turned out, still controlled tax calculation, so a whole day of invoices was miscalculated. A mandatory owner and expiry date for every flag keeps the number of live flags small and clearly owned.',
      },
      references: [
        { label: 'Pete Hodgson (martinfowler.com) — Feature Toggles (managing the carrying cost)', url: 'https://martinfowler.com/articles/feature-toggles.html' },
        { label: 'Unleash — Technical debt', url: 'https://docs.getunleash.io/reference/technical-debt' },
      ],
      tags: ['technical debt', 'cleanup', 'expiry', 'ownership'],
    },
    {
      id: 'ff-experiment-design',
      priority: 'should',
      title: { id: 'Rancang eksperimen sebelum menjalankannya', en: 'Design experiments before running them' },
      summary: {
        id: 'Tentukan metrik utama, metrik pengaman (guardrail), dan ukuran sampel sebelum A/B test dimulai.',
        en: 'Define the primary metric, guardrail metrics, and sample size before an A/B test starts.',
      },
      why: {
        id: 'Mengintip hasil setiap hari lalu berhenti saat terlihat "menang" menghasilkan banyak kemenangan palsu.',
        en: 'Peeking daily and stopping when it looks like a win produces many false winners.',
      },
      how: {
        id: [
          'Hitung ukuran sampel dan durasi minimal (biasanya minimal satu siklus mingguan penuh).',
          'Pantau guardrail seperti error rate, latency, dan refund; hentikan kalau memburuk.',
          'Catat hipotesis dan hasilnya, termasuk eksperimen yang gagal.',
        ],
        en: [
          'Compute sample size and minimum duration (usually at least one full weekly cycle).',
          'Watch guardrails like error rate, latency, and refunds; stop if they degrade.',
          'Record the hypothesis and outcome, including failed experiments.',
        ],
      },
      scenario: {
        id: 'Tim growth menguji tombol "Beli Sekarang" berwarna oranye, mengintip hasilnya setiap hari, dan menghentikan tes di hari ke-3 saat konversi terlihat naik 12%. Setelah dirilis ke semua user, konversi kembali seperti semula, karena kenaikan tadi hanya kebetulan dari sampel yang kecil. Ukuran sampel dan durasi yang ditentukan di awal (misalnya 2 minggu penuh) mencegah kemenangan palsu seperti ini.',
        en: 'A growth team tested an orange "Buy Now" button, peeked at results daily, and stopped the test on day 3 when conversion looked 12% higher. After rolling it out to everyone, conversion went back to where it was, because the lift was just noise from a small sample. A sample size and duration fixed up front (e.g. 2 full weeks) prevents false wins like this.',
      },
      references: [
        { label: 'Evan Miller — How Not To Run an A/B Test', url: 'https://www.evanmiller.org/how-not-to-run-an-ab-test.html' },
        { label: 'Kohavi, Tang & Xu — Trustworthy Online Controlled Experiments', url: 'https://experimentguide.com/' },
      ],
      tags: ['a/b testing', 'experiment', 'statistics', 'guardrail metrics'],
    },
    {
      id: 'ff-audit-test',
      priority: 'nice',
      title: { id: 'Audit perubahan flag dan uji kedua jalur', en: 'Audit flag changes and test both paths' },
      summary: {
        id: 'Catat siapa mengubah flag kapan, dan pastikan test mencakup kondisi flag aktif maupun mati.',
        en: 'Log who changed which flag and when, and make sure tests cover both flag-on and flag-off.',
      },
      why: {
        id: 'Mengubah flag sama dengan deploy perubahan perilaku. Saat insiden, tim perlu tahu flag apa yang baru saja diubah.',
        en: 'Flipping a flag is effectively deploying a behavior change. During incidents, teams need to know which flags just changed.',
      },
      how: {
        id: ['Tampilkan perubahan flag di dashboard bersama penanda deploy.', 'Batasi siapa yang boleh mengubah flag production.'],
        en: ['Show flag changes on dashboards alongside deploy markers.', 'Restrict who can change production flags.'],
      },
      scenario: {
        id: 'Pukul 14.05 error rate API naik 5 kali lipat, dan tim on-call menghabiskan 40 menit memeriksa deploy terakhir yang ternyata tidak berhubungan. Penyebabnya adalah flag yang dinyalakan seorang PM pukul 14.04, dan jalur kode "flag aktif" itu tidak pernah dites. Audit log flag yang tampil di dashboard dan test untuk kedua kondisi flag akan memangkas investigasi menjadi beberapa menit.',
        en: 'At 14:05 the API error rate rose fivefold, and on-call spent 40 minutes inspecting the last deploy, which turned out to be unrelated. The cause was a flag a PM switched on at 14:04, and that "flag on" code path had never been tested. A flag audit log shown on dashboards, plus tests for both flag states, would have cut the investigation to minutes.',
      },
      references: [
        { label: 'Pete Hodgson (martinfowler.com) — Feature Toggles (testing toggled code)', url: 'https://martinfowler.com/articles/feature-toggles.html' },
        { label: 'OWASP — Logging Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html' },
      ],
      tags: ['audit', 'testing', 'observability', 'access control'],
    },
  ],
};

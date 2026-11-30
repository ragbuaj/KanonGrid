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
      tags: ['audit', 'testing', 'observability', 'access control'],
    },
  ],
};

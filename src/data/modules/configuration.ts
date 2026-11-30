import type { Module } from '../types';

export const configuration: Module = {
  id: 'configuration',
  code: 'CM',
  name: { id: 'Configuration Management', en: 'Configuration Management' },
  description: {
    id: 'Mengelola konfigurasi aplikasi supaya tervalidasi, terlacak, bisa di-rollback, dan tidak tercampur dengan secret.',
    en: 'Managing app configuration so it is validated, tracked, revertible, and kept separate from secrets.',
  },
  diagram: {
    title: { id: 'Urutan prioritas konfigurasi', en: 'Configuration precedence' },
    rows: [
      [{ id: 'def', label: { id: 'Default di kode', en: 'Defaults in code' }, sub: { id: 'aman dan masuk akal', en: 'safe and sensible' }, tone: 'neutral' }],
      [{ id: 'file', label: { id: 'File konfigurasi per environment', en: 'Per-environment config file' }, sub: { id: 'di-review lewat PR', en: 'reviewed via PR' }, tone: 'primary' }],
      [{ id: 'env', label: { id: 'Environment variable', en: 'Environment variables' }, tone: 'accent' }],
      [{ id: 'dyn', label: { id: 'Konfigurasi dinamis', en: 'Dynamic config' }, sub: { id: 'berubah tanpa deploy', en: 'changes without deploy' }, tone: 'warning' }],
      [{ id: 'val', label: { id: 'Validasi skema saat startup', en: 'Schema validation at startup' }, sub: { id: 'gagal cepat kalau salah', en: 'fail fast if invalid' }, tone: 'success' }],
    ],
    edges: [
      { from: 'def', to: 'file', label: { id: 'ditimpa oleh', en: 'overridden by' } },
      { from: 'file', to: 'env', label: { id: 'ditimpa oleh', en: 'overridden by' } },
      { from: 'env', to: 'dyn', label: { id: 'ditimpa oleh', en: 'overridden by' } },
      { from: 'dyn', to: 'val' },
    ],
  },
  practices: [
    {
      id: 'cm-validate-startup',
      priority: 'must',
      title: { id: 'Validasi konfigurasi saat aplikasi start', en: 'Validate configuration at startup' },
      summary: {
        id: 'Baca semua konfigurasi di satu tempat, validasi dengan skema, dan gagalkan startup kalau ada yang salah.',
        en: 'Load all configuration in one place, validate it with a schema, and fail startup if anything is wrong.',
      },
      why: {
        id: 'Konfigurasi yang salah ketik baru ketahuan berjam-jam kemudian saat fitur tertentu dipakai, misalnya timeout "30s" yang terbaca sebagai 30 milidetik.',
        en: 'A typo in config may only surface hours later when a feature is used, like a "30s" timeout read as 30 milliseconds.',
      },
      how: {
        id: ['Definisikan skema bertipe (misalnya Zod, envconfig) dengan satuan yang jelas.', 'Readiness gagal kalau konfigurasi tidak valid, sehingga deploy rusak tidak menerima trafik.'],
        en: ['Define a typed schema (e.g. Zod, envconfig) with explicit units.', 'Fail readiness on invalid config so a bad deploy never receives traffic.'],
      },
      example: {
        lang: 'ts',
        code: `const Config = z.object({
  DATABASE_URL: z.string().url(),
  HTTP_TIMEOUT_MS: z.coerce.number().int().min(100).max(60_000),
  FEATURE_X_ENABLED: z.enum(['true', 'false']).transform((v) => v === 'true'),
});

export const config = Config.parse(process.env); // crash di awal kalau salah`,
      },
      tags: ['validation', 'schema', 'fail fast', 'startup'],
    },
    {
      id: 'cm-separate-secrets',
      priority: 'must',
      title: { id: 'Pisahkan konfigurasi dari secret', en: 'Separate configuration from secrets' },
      summary: {
        id: 'Nilai biasa (timeout, URL publik) boleh di repo; password dan API key hanya dari secret manager.',
        en: 'Plain values (timeouts, public URLs) can live in the repo; passwords and API keys come only from a secret manager.',
      },
      why: {
        id: 'Kalau konfigurasi dan secret dicampur dalam satu file, file itu tidak bisa di-review terbuka di repo dan secret mudah bocor.',
        en: "When config and secrets share one file, it can't be openly reviewed in the repo and secrets leak easily.",
      },
      how: {
        id: ['Konfigurasi non-rahasia disimpan di repo dan berubah lewat PR.', 'Secret diinjeksi saat runtime dan tidak pernah dicetak ke log.'],
        en: ['Keep non-secret config in the repo and change it through PRs.', 'Inject secrets at runtime and never print them to logs.'],
      },
      tags: ['secrets', 'configuration', 'secret manager', 'review'],
    },
    {
      id: 'cm-as-code',
      priority: 'should',
      title: { id: 'Konfigurasi sebagai kode yang di-review', en: 'Configuration as reviewed code' },
      summary: {
        id: 'Perubahan konfigurasi production melewati PR dan pipeline yang sama dengan kode.',
        en: 'Production config changes go through the same PRs and pipeline as code.',
      },
      why: {
        id: 'Banyak insiden besar dipicu perubahan konfigurasi, bukan perubahan kode, dan perubahan manual sulit dilacak saat investigasi.',
        en: 'Many major incidents are triggered by config changes, not code changes, and manual edits are hard to trace during investigation.',
      },
      how: {
        id: ['Simpan konfigurasi per environment di repo (atau repo GitOps).', 'Tampilkan perubahan konfigurasi di timeline deploy.'],
        en: ['Keep per-environment config in the repo (or a GitOps repo).', 'Show config changes on the deploy timeline.'],
      },
      tags: ['gitops', 'config as code', 'audit', 'review'],
    },
    {
      id: 'cm-dynamic-rollout',
      priority: 'should',
      title: { id: 'Konfigurasi dinamis diluncurkan bertahap', en: 'Roll out dynamic config gradually' },
      summary: {
        id: 'Konfigurasi yang bisa berubah tanpa deploy tetap divalidasi, diluncurkan bertahap, dan bisa dikembalikan dengan cepat.',
        en: 'Config that changes without a deploy is still validated, rolled out gradually, and quickly revertible.',
      },
      why: {
        id: 'Konfigurasi dinamis menyebar ke semua server dalam hitungan detik. Nilai yang salah bisa menjatuhkan semuanya sekaligus, lebih cepat daripada deploy buruk.',
        en: 'Dynamic config spreads to every server in seconds. A bad value can take everything down at once, faster than a bad deploy.',
      },
      how: {
        id: [
          'Validasi nilai sebelum disimpan, dan tolak yang di luar rentang aman.',
          'Simpan riwayat versi dan sediakan rollback satu klik.',
          'Kalau nilai baru tidak valid di sisi aplikasi, tetap pakai nilai terakhir yang valid.',
        ],
        en: [
          'Validate values before saving and reject anything outside safe ranges.',
          'Keep version history and offer one-click rollback.',
          'If a new value is invalid on the app side, keep using the last valid value.',
        ],
      },
      tags: ['dynamic config', 'rollout', 'rollback', 'last known good'],
    },
    {
      id: 'cm-documented-keys',
      priority: 'nice',
      title: { id: 'Dokumentasikan setiap kunci konfigurasi', en: 'Document every configuration key' },
      summary: {
        id: 'Setiap kunci punya penjelasan, satuan, nilai default, dan contoh di .env.example atau README.',
        en: 'Every key has a description, unit, default, and example in .env.example or the README.',
      },
      why: {
        id: 'Developer baru dan tim operasional sering menebak arti konfigurasi, dan tebakan yang salah berakhir jadi insiden.',
        en: 'New developers and ops teams often guess what config means, and wrong guesses end up as incidents.',
      },
      how: {
        id: ['Hasilkan dokumentasi dari skema konfigurasi kalau memungkinkan.', 'Hapus kunci yang sudah tidak dipakai.'],
        en: ['Generate documentation from the config schema when possible.', 'Remove keys that are no longer used.'],
      },
      tags: ['documentation', 'env example', 'onboarding'],
    },
    {
      id: 'cm-drift-detection',
      priority: 'nice',
      title: { id: 'Deteksi drift konfigurasi', en: 'Detect configuration drift' },
      summary: {
        id: 'Bandingkan konfigurasi yang berjalan dengan yang ada di repo, dan beri alert saat berbeda.',
        en: 'Compare running configuration with what is in the repo, and alert when they differ.',
      },
      why: {
        id: 'Perubahan manual darurat yang lupa dicatat membuat environment berbeda dari yang tertulis, dan deploy berikutnya bisa menimpanya tanpa sengaja.',
        en: "Emergency manual edits that nobody recorded make environments diverge from what's written, and the next deploy may overwrite them by accident.",
      },
      how: {
        id: ['Pakai GitOps (Argo CD, Flux) atau terraform plan terjadwal untuk mendeteksi perbedaan.', 'Setelah perubahan darurat, segera masukkan ke repo.'],
        en: ['Use GitOps (Argo CD, Flux) or scheduled terraform plan to detect differences.', 'After an emergency change, commit it to the repo promptly.'],
      },
      tags: ['drift', 'gitops', 'terraform', 'argo cd'],
    },
  ],
};

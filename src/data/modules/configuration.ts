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
      scenario: {
        id: 'Seorang engineer mengisi PAYMENT_TIMEOUT=30 dengan maksud 30 detik, padahal kode membacanya sebagai milidetik. Aplikasi start normal, tapi setiap panggilan ke payment gateway langsung timeout, dan 2 jam kemudian baru ketahuan dari keluhan pembeli. Skema dengan nama PAYMENT_TIMEOUT_MS dan batas minimal 100 akan menggagalkan startup, jadi deploy itu tidak pernah menerima trafik.',
        en: 'An engineer set PAYMENT_TIMEOUT=30 meaning 30 seconds, but the code read it as milliseconds. The app started normally, yet every call to the payment gateway timed out at once, and it was only noticed 2 hours later from buyer complaints. A schema with the name PAYMENT_TIMEOUT_MS and a minimum of 100 would have failed startup, so that deploy would never have received traffic.',
      },
      references: [
        { label: 'The Twelve-Factor App — Config', url: 'https://12factor.net/config' },
        { label: 'Zod — Documentation', url: 'https://zod.dev/' },
      ],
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
      scenario: {
        id: 'Tim aplikasi logistik menyimpan file config.yaml berisi timeout, URL publik, dan API key payment gateway dalam satu file di repo. Repo itu kemudian dibuka ke vendor outsourcing, dan API key ikut terbaca oleh puluhan orang di luar perusahaan. Memisahkan secret ke secret manager membuat config.yaml aman dibagikan dan di-review terbuka.',
        en: 'A logistics app team kept a config.yaml with timeouts, public URLs, and the payment gateway API key in one file in the repo. That repo was later opened to an outsourcing vendor, and the API key became readable by dozens of people outside the company. Moving secrets to a secret manager makes config.yaml safe to share and review openly.',
      },
      references: [
        { label: 'OWASP — Secrets Management Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html' },
        { label: 'The Twelve-Factor App — Config', url: 'https://12factor.net/config' },
      ],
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
      scenario: {
        id: 'Pada Jumat sore, seseorang mengubah batas koneksi database langsung di panel cloud dari 200 menjadi 20 untuk "uji coba", lalu lupa mengembalikannya. Senin pagi aplikasi kasir melambat, dan tim butuh 4 jam karena tidak ada deploy kode yang bisa disalahkan. Kalau perubahan itu wajib lewat PR, ia akan muncul di timeline deploy dan bisa dikembalikan dalam beberapa menit.',
        en: 'On a Friday afternoon, someone changed the database connection limit directly in the cloud console from 200 to 20 "as a test", then forgot to revert it. On Monday morning the point-of-sale app slowed down, and the team needed 4 hours because there was no code deploy to blame. Had the change been required to go through a PR, it would have shown on the deploy timeline and been reverted within minutes.',
      },
      references: [
        { label: 'Google SRE Workbook — Configuration Design and Best Practices', url: 'https://sre.google/workbook/configuration-design/' },
      ],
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
      scenario: {
        id: 'Pada 19 Juli 2024, CrowdStrike mendorong pembaruan konten konfigurasi (Channel File 291) untuk sensor Falcon ke semua pelanggan sekaligus. File itu memicu crash, dan Microsoft memperkirakan sekitar 8,5 juta perangkat Windows gagal booting, termasuk sistem maskapai, rumah sakit, dan bank. Peluncuran bertahap (canary dulu, baru diperluas) akan menghentikan masalah itu di sebagian kecil perangkat.',
        en: 'On 19 July 2024, CrowdStrike pushed a content configuration update (Channel File 291) for its Falcon sensor to all customers at once. The file triggered crashes, and Microsoft estimated about 8.5 million Windows devices failed to boot, including systems at airlines, hospitals, and banks. A staged rollout (canary first, then wider) would have stopped the problem on a small slice of devices.',
      },
      references: [
        { label: 'CrowdStrike — Preliminary Post Incident Review', url: 'https://www.crowdstrike.com/en-us/blog/falcon-content-update-preliminary-post-incident-report/' },
        { label: 'Google SRE Workbook — Canarying Releases', url: 'https://sre.google/workbook/canarying-releases/' },
      ],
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
      scenario: {
        id: 'Aplikasi HR punya kunci RETRY_LIMIT tanpa penjelasan. Engineer on-call menaikkannya dari 3 ke 50 saat insiden karena mengira itu batas retry email, padahal itu batas retry ke API bank, dan bank memblokir IP perusahaan karena dianggap spam. Satu baris dokumentasi di .env.example ("retry ke API bank, maksimal 5") akan mencegah tebakan itu.',
        en: 'An HR app had a RETRY_LIMIT key with no description. An on-call engineer raised it from 3 to 50 during an incident, thinking it was the email retry limit, but it was actually the retry limit for the bank API, and the bank blocked the company\'s IP as spam. One line of documentation in .env.example ("retries to bank API, max 5") would have prevented that guess.',
      },
      references: [
        { label: 'The Twelve-Factor App — Config', url: 'https://12factor.net/config' },
      ],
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
      scenario: {
        id: 'Saat insiden, engineer menambah replika service pembayaran dari 3 ke 10 langsung lewat kubectl dan lupa mencatatnya. Deploy rutin minggu berikutnya mengembalikan replika ke 3 di tengah jam sibuk, dan pembayaran mulai timeout. Argo CD yang menandai service sebagai "OutOfSync" akan mengingatkan tim untuk memasukkan perubahan itu ke repo sebelum ditimpa.',
        en: 'During an incident, an engineer scaled the payment service from 3 to 10 replicas directly with kubectl and forgot to record it. The routine deploy the next week set replicas back to 3 in the middle of peak hours, and payments started timing out. Argo CD flagging the service as "OutOfSync" would have reminded the team to commit that change to the repo before it was overwritten.',
      },
      references: [
        { label: 'Argo CD — Documentation', url: 'https://argo-cd.readthedocs.io/en/stable/' },
        { label: 'HashiCorp — Manage resource drift (Terraform)', url: 'https://developer.hashicorp.com/terraform/tutorials/state/resource-drift' },
      ],
      tags: ['drift', 'gitops', 'terraform', 'argo cd'],
    },
  ],
};

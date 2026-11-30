import type { Module } from '../types';

export const privacy: Module = {
  id: 'privacy',
  code: 'PV',
  name: { id: 'Privacy & Perlindungan Data', en: 'Privacy & Data Protection' },
  description: {
    id: 'Mengelola data pribadi sesuai UU PDP (UU 27/2022) dan GDPR: kumpulkan seperlunya, lindungi, dan hormati hak pemilik data.',
    en: "Handling personal data under laws like Indonesia's PDP Law and GDPR: collect only what you need, protect it, and honor data subject rights.",
  },
  diagram: {
    title: { id: 'Siklus hidup data pribadi', en: 'Personal data lifecycle' },
    rows: [
      [{ id: 'collect', label: { id: 'Kumpulkan', en: 'Collect' }, sub: { id: 'seperlunya + consent', en: 'minimal + consent' }, tone: 'primary' }],
      [{ id: 'store', label: { id: 'Simpan', en: 'Store' }, sub: { id: 'klasifikasi + enkripsi', en: 'classify + encrypt' }, tone: 'accent' }],
      [{ id: 'use', label: { id: 'Pakai', en: 'Use' }, sub: { id: 'sesuai tujuan, akses terbatas', en: 'for stated purpose, limited access' }, tone: 'accent' }],
      [
        { id: 'export', label: { id: 'Ekspor', en: 'Export' }, sub: { id: 'permintaan user', en: 'user request' }, tone: 'success' },
        { id: 'delete', label: { id: 'Hapus', en: 'Delete' }, sub: { id: 'retensi habis / diminta', en: 'retention ends / requested' }, tone: 'warning' },
      ],
    ],
    edges: [
      { from: 'collect', to: 'store' },
      { from: 'store', to: 'use' },
      { from: 'use', to: 'export' },
      { from: 'use', to: 'delete' },
    ],
  },
  practices: [
    {
      id: 'priv-minimization',
      priority: 'must',
      title: { id: 'Minimalisasi data', en: 'Data minimization' },
      summary: {
        id: 'Kumpulkan dan simpan hanya data yang benar-benar dibutuhkan untuk tujuan yang jelas.',
        en: 'Collect and keep only the data you truly need for a clear purpose.',
      },
      why: {
        id: 'Data yang tidak pernah dikumpulkan tidak bisa bocor. Setiap field tambahan menambah risiko dan kewajiban hukum.',
        en: "Data you never collect can't leak. Every extra field adds risk and legal obligations.",
      },
      how: {
        id: [
          'Untuk setiap field data pribadi, tulis alasan bisnisnya.',
          'Contoh: cukup simpan tahun lahir kalau hanya perlu cek umur, bukan tanggal lahir lengkap.',
        ],
        en: [
          'Write down the business reason for every personal data field.',
          'Example: store just the birth year if you only need an age check, not the full birth date.',
        ],
      },
      tags: ['minimization', 'pii', 'uu pdp', 'gdpr'],
    },
    {
      id: 'priv-classification',
      priority: 'should',
      title: { id: 'Klasifikasi data', en: 'Data classification' },
      summary: {
        id: 'Beri label tiap data: publik, internal, rahasia, atau sangat sensitif, lalu terapkan kontrol sesuai labelnya.',
        en: 'Label data as public, internal, confidential, or highly sensitive, and apply controls accordingly.',
      },
      why: {
        id: 'Tanpa klasifikasi, semua data diperlakukan sama: terlalu ketat untuk data biasa, atau terlalu longgar untuk data sensitif.',
        en: 'Without classification, all data is treated the same: too strict for ordinary data or too loose for sensitive data.',
      },
      how: {
        id: [
          'UU PDP Pasal 4 menggolongkan data kesehatan, biometrik, genetika, catatan kejahatan, data anak, dan data keuangan pribadi sebagai data spesifik. Data ini butuh enkripsi field dan akses yang lebih ketat.',
          'Identitas seperti NIK atau nomor paspor memang bukan data spesifik menurut UU PDP, tapi tetap perlakukan sebagai rahasia karena sering dipakai untuk penipuan.',
          'Tandai kolom sensitif di skema atau katalog data.',
        ],
        en: [
          "Indonesia's PDP Law (Art. 4) classes health, biometric, genetic, criminal record, children's, and personal financial data as specific data; GDPR has similar special categories. These need field encryption and stricter access.",
          'National ID or passport numbers are not "specific data" under the PDP Law, but still treat them as confidential because they are often used for fraud.',
          'Tag sensitive columns in the schema or data catalog.',
        ],
      },
      tags: ['classification', 'sensitive data', 'data catalog'],
    },
    {
      id: 'priv-retention',
      priority: 'must',
      title: { id: 'Kebijakan retensi dan penghapusan', en: 'Retention and deletion policy' },
      summary: {
        id: 'Tentukan berapa lama setiap jenis data disimpan, lalu hapus atau anonimkan secara otomatis.',
        en: 'Define how long each data type is kept, then delete or anonymize it automatically.',
      },
      why: {
        id: 'Menyimpan data pribadi lebih lama dari yang dibutuhkan melanggar prinsip perlindungan data dan memperbesar dampak kebocoran.',
        en: 'Keeping personal data longer than needed violates data protection principles and widens breach impact.',
      },
      how: {
        id: ['Jalankan job pembersihan terjadwal.', 'Ingat juga salinan di backup, log, data warehouse, dan cache.'],
        en: ['Run scheduled cleanup jobs.', "Don't forget copies in backups, logs, data warehouses, and caches."],
      },
      tags: ['retention', 'deletion', 'anonymization'],
    },
    {
      id: 'priv-subject-rights',
      priority: 'must',
      title: { id: 'Dukung hak pemilik data', en: 'Support data subject rights' },
      summary: {
        id: 'User bisa meminta salinan datanya, memperbaikinya, dan meminta datanya dihapus.',
        en: 'Users can request a copy of their data, correct it, and ask for deletion.',
      },
      why: {
        id: 'UU PDP dan GDPR mewajibkan permintaan ini dipenuhi dalam batas waktu tertentu. Proses manual sulit dijalankan saat jumlah user bertambah.',
        en: 'Laws like the PDP Law and GDPR require these requests to be fulfilled within set deadlines. Manual processes do not scale.',
      },
      how: {
        id: [
          'Sediakan fitur ekspor data (JSON/CSV) dan hapus akun di aplikasi.',
          'Petakan semua tempat data user disimpan, termasuk layanan pihak ketiga.',
          'Verifikasi identitas sebelum memproses permintaan.',
        ],
        en: [
          'Offer data export (JSON/CSV) and account deletion in the app.',
          'Map every place user data lives, including third-party services.',
          'Verify identity before processing a request.',
        ],
      },
      tags: ['data subject rights', 'right to erasure', 'export', 'dsar'],
    },
    {
      id: 'priv-mask-nonprod',
      priority: 'must',
      title: { id: 'Masking data di environment non-production', en: 'Mask data in non-production environments' },
      summary: {
        id: 'Jangan salin data production apa adanya ke staging, development, atau laptop.',
        en: "Don't copy production data as-is to staging, development, or laptops.",
      },
      why: {
        id: 'Environment non-production biasanya lebih longgar keamanannya, jadi data asli di sana mudah bocor.',
        en: 'Non-production environments are usually less secure, so real data there leaks easily.',
      },
      how: {
        id: ['Pakai data sintetis atau hasil anonimisasi/masking.', 'Kalau terpaksa memakai data asli, batasi akses dan hapus setelah selesai.'],
        en: ['Use synthetic or anonymized/masked data.', 'If real data is unavoidable, restrict access and delete it afterwards.'],
      },
      tags: ['masking', 'staging', 'synthetic data', 'anonymization'],
    },
    {
      id: 'priv-consent',
      priority: 'should',
      title: { id: 'Consent yang jelas dan tercatat', en: 'Clear, recorded consent' },
      summary: {
        id: 'Minta persetujuan untuk tujuan spesifik, simpan buktinya, dan izinkan user menariknya kapan saja.',
        en: 'Ask consent for specific purposes, keep proof, and let users withdraw it at any time.',
      },
      why: {
        id: 'Persetujuan yang tidak tercatat tidak bisa dibuktikan saat audit atau sengketa.',
        en: 'Unrecorded consent cannot be proven in an audit or dispute.',
      },
      how: {
        id: ['Catat siapa, kapan, versi kebijakan, dan tujuan yang disetujui.', 'Jangan centang otomatis kotak persetujuan marketing.'],
        en: ['Record who, when, policy version, and the purposes agreed to.', "Don't pre-tick marketing consent boxes."],
      },
      tags: ['consent', 'cookie', 'marketing', 'audit'],
    },
    {
      id: 'priv-breach-response',
      priority: 'should',
      title: { id: 'Rencana respons kebocoran data', en: 'Data breach response plan' },
      summary: {
        id: 'Siapkan prosedur untuk mendeteksi, menahan, menyelidiki, dan melaporkan kebocoran sesuai tenggat hukum.',
        en: 'Prepare procedures to detect, contain, investigate, and report breaches within legal deadlines.',
      },
      why: {
        id: 'UU PDP Pasal 46 mewajibkan pemberitahuan tertulis paling lambat 3 x 24 jam kepada subjek data dan lembaga pengawas (GDPR: 72 jam ke otoritas pengawas). Tanpa rencana, waktu itu habis untuk kebingungan.',
        en: "Indonesia's PDP Law (Art. 46) requires written notice to data subjects and the supervisory agency within 3 × 24 hours (GDPR: 72 hours to the supervisory authority). Without a plan, that time goes to confusion.",
      },
      how: {
        id: ['Tentukan penanggung jawab, kontak, dan template pemberitahuan.', 'Latih skenario kebocoran minimal setahun sekali.'],
        en: ['Assign owners, contacts, and notification templates.', 'Rehearse a breach scenario at least once a year.'],
      },
      tags: ['breach', 'incident response', 'notification', 'uu pdp'],
    },
  ],
};

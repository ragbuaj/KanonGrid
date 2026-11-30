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
      scenario: {
        id: 'Form pendaftaran aplikasi kursus online meminta NIK, nama ibu kandung, dan tanggal lahir lengkap, padahal kebutuhannya hanya memastikan user berusia 17 tahun ke atas. Saat database bocor, data itu bisa dipakai penipu untuk menjawab pertanyaan verifikasi di bank. Kalau aplikasi hanya menyimpan tahun lahir, dampak kebocoran yang sama jauh lebih kecil.',
        en: 'An online course app\'s sign-up form asked for national ID number, mother\'s maiden name, and full birth date, when all it needed was to confirm the user was 17 or older. When the database leaked, fraudsters could use that data to answer bank verification questions. Storing only the birth year would have made the same leak far less harmful.',
      },
      references: [
        { label: 'BPK RI — UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi', url: 'https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022' },
        { label: 'GDPR — Art. 5: Principles relating to processing of personal data', url: 'https://gdpr-info.eu/art-5-gdpr/' },
      ],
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
      scenario: {
        id: 'Aplikasi klinik menyimpan hasil lab pasien di tabel yang sama dengan jadwal kunjungan, dan semua staf admin bisa membacanya. Data kesehatan termasuk data spesifik menurut UU PDP, tapi di sini diperlakukan seperti data biasa. Dengan klasifikasi, kolom hasil lab dienkripsi dan hanya bisa dibuka dokter yang menangani.',
        en: 'A clinic app stored patients\' lab results in the same table as appointment schedules, readable by every admin staff member. Health data is "specific data" under Indonesia\'s PDP Law, yet it was treated like ordinary data. With classification, the lab result column is encrypted and only the treating doctor can open it.',
      },
      references: [
        { label: 'BPK RI — UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi', url: 'https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022' },
        { label: 'GDPR — Art. 9: Processing of special categories of personal data', url: 'https://gdpr-info.eu/art-9-gdpr/' },
      ],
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
      scenario: {
        id: 'Sebuah aplikasi lowongan kerja menyimpan CV pelamar sejak 2018, termasuk milik pelamar yang sudah lama menghapus akun. Saat bucket backup bocor, data 2 juta orang ikut tersebar, padahal sebagian besar sudah tidak dibutuhkan bertahun-tahun. Job penghapusan otomatis, misalnya 2 tahun setelah akun tidak aktif, akan memangkas dampaknya secara drastis.',
        en: 'A job board kept applicant CVs since 2018, including those of people who had deleted their accounts long ago. When a backup bucket leaked, data on 2 million people spread, most of which had not been needed for years. An automatic deletion job, say 2 years after an account goes inactive, would have cut the impact drastically.',
      },
      references: [
        { label: 'BPK RI — UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi', url: 'https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022' },
        { label: 'GDPR — Art. 5: Principles relating to processing of personal data', url: 'https://gdpr-info.eu/art-5-gdpr/' },
      ],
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
      scenario: {
        id: 'Seorang user meminta datanya dihapus dari aplikasi e-commerce. Tim menghapus baris di tabel users, tapi alamat dan nomor HP-nya masih ada di tabel pesanan, CRM, dan tool email marketing, sehingga ia tetap menerima promo. Peta lokasi data dan fitur hapus akun otomatis memastikan semua salinan ikut dihapus atau dianonimkan, kecuali yang wajib disimpan karena aturan lain seperti catatan pajak.',
        en: 'A user asked an e-commerce app to delete their data. The team deleted the row in the users table, but the address and phone number remained in the orders table, the CRM, and the email marketing tool, so promos kept coming. A data map and automated account deletion make sure every copy is deleted or anonymized, except records other laws require you to keep, such as tax records.',
      },
      references: [
        { label: 'BPK RI — UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi', url: 'https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022' },
        { label: 'GDPR — Art. 17: Right to erasure', url: 'https://gdpr-info.eu/art-17-gdpr/' },
      ],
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
      scenario: {
        id: 'Seorang developer menyalin dump database production aplikasi HR ke laptop untuk debugging, lengkap dengan gaji dan nomor rekening 30.000 karyawan. Laptop itu hilang di bandara dan disk-nya tidak dienkripsi. Kalau staging memakai data yang sudah dimasking, laptop yang hilang hanya berisi nama dan angka palsu.',
        en: 'A developer copied a production dump of an HR app to a laptop for debugging, including salaries and bank account numbers of 30,000 employees. The laptop was lost at an airport and its disk was not encrypted. If staging had used masked data, the lost laptop would only hold fake names and numbers.',
      },
      references: [
        { label: 'NIST SP 800-122 — Guide to Protecting the Confidentiality of PII', url: 'https://csrc.nist.gov/pubs/sp/800/122/final' },
      ],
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
      scenario: {
        id: 'Sebuah aplikasi fintech dituduh mengirim penawaran pinjaman tanpa izin. Tim hanya punya kolom marketing_opt_in = true tanpa tanggal atau versi kebijakan, jadi tidak bisa membuktikan kapan dan untuk apa user setuju. Catatan consent yang lengkap bisa menjawab tuduhan itu dengan satu query.',
        en: 'A fintech app was accused of sending loan offers without permission. The team only had a marketing_opt_in = true column with no date or policy version, so it could not prove when or for what the user agreed. A complete consent record answers that accusation with a single query.',
      },
      references: [
        { label: 'BPK RI — UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi', url: 'https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022' },
        { label: 'GDPR — Art. 7: Conditions for consent', url: 'https://gdpr-info.eu/art-7-gdpr/' },
      ],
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
      scenario: {
        id: 'Tim sebuah aplikasi belanja menemukan kebocoran data pelanggan pada Jumat malam. Tidak ada yang tahu siapa yang berwenang memutuskan, siapa yang menghubungi tim hukum, atau di mana template pemberitahuannya, sehingga 2 hari pertama habis untuk rapat. Dengan rencana dan latihan sebelumnya, tim bisa langsung menahan kebocoran dan mengirim pemberitahuan dalam batas 3 x 24 jam.',
        en: 'A shopping app team discovered a customer data leak on a Friday night. Nobody knew who could make decisions, who would contact legal, or where the notification templates were, so the first 2 days went to meetings. With a plan rehearsed in advance, the team could contain the leak right away and send notices within the 3 × 24-hour limit.',
      },
      references: [
        { label: 'BPK RI — UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi', url: 'https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022' },
        { label: 'GDPR — Art. 33: Notification of a personal data breach to the supervisory authority', url: 'https://gdpr-info.eu/art-33-gdpr/' },
      ],
      tags: ['breach', 'incident response', 'notification', 'uu pdp'],
    },
  ],
};

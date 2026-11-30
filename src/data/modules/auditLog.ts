import type { Module } from '../types';

export const auditLog: Module = {
  id: 'audit-log',
  code: 'AL',
  name: { id: 'Audit Log & Compliance', en: 'Audit Log & Compliance' },
  description: {
    id: 'Mencatat siapa melakukan apa, kapan, dan dari mana, dengan catatan yang lengkap, tidak bisa diubah diam-diam, dan siap dipakai untuk audit maupun investigasi.',
    en: 'Recording who did what, when, and from where, in a trail that is complete, tamper-evident, and ready for audits and investigations.',
  },
  diagram: {
    title: { id: 'Jalur sebuah event audit', en: 'Path of an audit event' },
    rows: [
      [{ id: 'act', label: { id: 'Aksi penting', en: 'Sensitive action' }, sub: { id: 'ubah role, export data, login admin', en: 'role change, data export, admin login' }, tone: 'neutral' }],
      [{ id: 'tx', label: { id: 'Ditulis dalam transaksi yang sama', en: 'Written in the same transaction' }, sub: { id: 'atau lewat outbox', en: 'or via an outbox' }, tone: 'primary' }],
      [{ id: 'store', label: { id: 'Penyimpanan append-only', en: 'Append-only storage' }, sub: { id: 'akses terpisah, tidak bisa diedit', en: 'separate access, no edits' }, tone: 'warning' }],
      [
        { id: 'search', label: { id: 'Pencarian & export', en: 'Search & export' }, sub: { id: 'auditor, admin pelanggan', en: 'auditors, customer admins' }, tone: 'success' },
        { id: 'alert', label: { id: 'Alert aksi berisiko', en: 'Alerts on risky actions' }, tone: 'accent' },
      ],
    ],
    edges: [
      { from: 'act', to: 'tx' },
      { from: 'tx', to: 'store' },
      { from: 'store', to: 'search' },
      { from: 'store', to: 'alert' },
    ],
  },
  practices: [
    {
      id: 'al-what-to-log',
      priority: 'must',
      title: { id: 'Catat field yang lengkap dan konsisten', en: 'Record complete, consistent fields' },
      summary: {
        id: 'Setiap event punya pelaku, aksi, objek, waktu (UTC), asal (IP, user agent, request ID), dan hasilnya (berhasil atau ditolak).',
        en: 'Every event has the actor, action, target, time (UTC), origin (IP, user agent, request ID), and outcome (success or denied).',
      },
      why: {
        id: 'Saat investigasi, "user mengubah sesuatu" tidak menjawab apa-apa. Auditor dan tim keamanan butuh tahu persis siapa, mengubah apa, dari nilai berapa ke berapa.',
        en: '"User changed something" answers nothing during an investigation. Auditors and security teams need exactly who changed what, from which value to which.',
      },
      how: {
        id: [
          'Bedakan pelaku asli dan pelaku yang diwakili, misalnya admin support yang login sebagai user (impersonation).',
          'Untuk perubahan penting, simpan nilai sebelum dan sesudah.',
          'Catat juga aksi yang ditolak, karena percobaan akses ilegal sering lebih penting daripada yang berhasil.',
        ],
        en: [
          'Distinguish the real actor from the impersonated one, e.g. a support admin acting as a user.',
          'For important changes, store before and after values.',
          'Log denied actions too; failed access attempts often matter more than successful ones.',
        ],
      },
      example: {
        lang: 'json',
        code: `{
  "id": "evt_01J9...",
  "at": "2026-11-30T08:15:02Z",
  "actor": { "type": "user", "id": "u_42", "impersonatedBy": "admin_7" },
  "tenantId": "t_9",
  "action": "member.role.update",
  "target": { "type": "member", "id": "u_77" },
  "changes": { "role": { "from": "viewer", "to": "owner" } },
  "outcome": "success",
  "ip": "203.0.113.10",
  "requestId": "req_8c1..."
}`,
      },
      scenario: {
        id: 'Data 10.000 pelanggan diekspor dari panel admin. Audit log hanya mencatat "export by admin", padahal ada lima admin yang memakai akun bersama, sehingga tidak bisa dipastikan siapa pelakunya. Kalau setiap admin punya akun sendiri dan IP serta request ID ikut tercatat, pelakunya bisa ditemukan dalam hitungan menit.',
        en: 'Data on 10,000 customers was exported from the admin panel. The audit log only said "export by admin", but five admins shared that account, so nobody could tell who did it. With individual accounts plus IP and request ID logged, it would have taken minutes.',
      },
      references: [
        { label: 'OWASP Logging Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html' },
        { label: 'OWASP Logging Vocabulary Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html' },
      ],
      tags: ['audit trail', 'actor', 'impersonation', 'compliance'],
    },
    {
      id: 'al-reliable-write',
      priority: 'must',
      title: { id: 'Event audit tidak boleh hilang', en: 'Audit events must not be lost' },
      summary: {
        id: 'Tulis event audit di transaksi yang sama dengan perubahannya, atau lewat outbox, bukan dikirim begitu saja ke pipeline log.',
        en: 'Write audit events in the same transaction as the change, or through an outbox, not fire-and-forget to a log pipeline.',
      },
      why: {
        id: 'Pipeline log biasa boleh membuang data saat sibuk atau di-sampling. Audit log yang bolong tidak bisa dipakai sebagai bukti.',
        en: 'Regular log pipelines may drop or sample data under load. An audit trail with gaps cannot serve as evidence.',
      },
      how: {
        id: ['Kalau perubahan gagal di-commit, event audit-nya juga tidak tercatat, begitu juga sebaliknya.', 'Pantau jeda dan antrean outbox audit.'],
        en: ['If the change fails to commit, its audit event is not recorded either, and vice versa.', 'Monitor audit outbox lag and backlog.'],
      },
      scenario: {
        id: 'Audit event dikirim langsung ke layanan log setelah perubahan disimpan. Saat layanan log itu down 20 menit, semua perubahan role selama periode itu tidak tercatat, padahal justru di periode itulah seorang mantan karyawan menaikkan aksesnya sendiri.',
        en: 'Audit events were sent straight to the logging service after saving changes. When it was down for 20 minutes, no role changes from that window were recorded, which was exactly when a former employee escalated their own access.',
      },
      references: [
        { label: 'microservices.io — Transactional outbox', url: 'https://microservices.io/patterns/data/transactional-outbox.html' },
      ],
      tags: ['outbox', 'transaction', 'durability', 'evidence'],
    },
    {
      id: 'al-tamper-evident',
      priority: 'should',
      title: { id: 'Buat audit log tahan manipulasi', en: 'Make the audit log tamper-evident' },
      summary: {
        id: 'Audit log hanya bisa ditambah, tidak bisa diedit atau dihapus oleh aplikasi maupun admin biasa.',
        en: 'The audit log is append-only: neither the app nor regular admins can edit or delete entries.',
      },
      why: {
        id: 'Penyerang atau orang dalam yang berbuat curang biasanya mencoba menghapus jejaknya. Log yang bisa diedit tidak dipercaya auditor.',
        en: "Attackers or malicious insiders usually try to erase their tracks. Auditors don't trust logs that can be edited.",
      },
      how: {
        id: [
          'Role database aplikasi hanya punya izin INSERT dan SELECT ke tabel audit.',
          'Salin secara rutin ke storage dengan mode WORM (misalnya S3 Object Lock) di akun terpisah.',
          'Opsional: hash chain, yaitu tiap event menyimpan hash event sebelumnya supaya penghapusan di tengah ketahuan.',
        ],
        en: [
          'The app database role only has INSERT and SELECT on audit tables.',
          'Regularly copy to WORM storage (e.g. S3 Object Lock) in a separate account.',
          'Optional: a hash chain, where each event stores the previous hash so deletions in the middle are detectable.',
        ],
      },
      scenario: {
        id: 'Orang dalam yang menyalahgunakan akses database juga menghapus baris audit miliknya. Kalau role aplikasi tidak punya izin DELETE dan salinan audit disimpan dengan Object Lock di akun lain, jejaknya tetap utuh.',
        en: 'An insider abusing database access also deleted their own audit rows. If the app role had no DELETE permission and audit copies were kept under Object Lock in another account, the trail would have survived.',
      },
      references: [
        { label: 'AWS — S3 Object Lock', url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html' },
      ],
      tags: ['append-only', 'worm', 'object lock', 'hash chain'],
    },
    {
      id: 'al-separate-app-logs',
      priority: 'should',
      title: { id: 'Pisahkan dari log aplikasi', en: 'Keep it separate from application logs' },
      summary: {
        id: 'Audit log punya skema, masa simpan, dan hak akses sendiri, tidak dicampur dengan log debug.',
        en: 'Audit logs have their own schema, retention, and access rights, not mixed with debug logs.',
      },
      why: {
        id: 'Log aplikasi biasanya disimpan 7 sampai 30 hari dan bisa dibaca semua engineer. Audit log sering harus disimpan bertahun-tahun dengan akses yang lebih ketat.',
        en: 'App logs are usually kept 7 to 30 days and readable by every engineer. Audit logs often must be kept for years with tighter access.',
      },
      how: {
        id: ['Tentukan masa simpan sesuai kebutuhan regulasi dan kontrak pelanggan.', 'Akses baca audit log juga ikut dicatat.'],
        en: ['Set retention based on regulatory and customer contract requirements.', 'Reading the audit log is itself audited.'],
      },
      scenario: {
        id: 'Auditor meminta bukti siapa saja yang mengakses data gaji selama 12 bulan terakhir. Tim hanya bisa menunjukkan 14 hari, karena event audit tercampur di log aplikasi yang otomatis dihapus setelah dua minggu.',
        en: 'An auditor asked who accessed payroll data over the past 12 months. The team could show only 14 days, because audit events lived in app logs that were deleted after two weeks.',
      },
      references: [
        { label: 'OWASP Logging Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html' },
      ],
      tags: ['retention', 'access control', 'logging', 'separation'],
    },
    {
      id: 'al-privacy',
      priority: 'should',
      title: { id: 'Jaga data sensitif di dalam audit log', en: 'Protect sensitive data inside the audit log' },
      summary: {
        id: 'Jangan simpan password, token, atau nomor kartu lengkap, dan batasi data pribadi seperlunya.',
        en: "Don't store passwords, tokens, or full card numbers, and keep personal data to the minimum needed.",
      },
      why: {
        id: 'Audit log yang disimpan bertahun-tahun dengan data pribadi lengkap memperbesar dampak kebocoran dan bisa bertentangan dengan prinsip minimisasi data.',
        en: 'Audit logs kept for years with full personal data widen breach impact and can conflict with data minimization.',
      },
      how: {
        id: [
          'Untuk field sensitif, catat "berubah" tanpa nilainya, misalnya password diganti.',
          'Kalau ada permintaan hapus data, tentukan bagian audit yang tetap wajib disimpan karena kewajiban hukum, dan catat dasar hukumnya (lihat modul Privacy).',
        ],
        en: [
          'For sensitive fields, record "changed" without the value, e.g. password changed.',
          'On deletion requests, decide which audit records must be kept for legal obligations and document the legal basis (see the Privacy module).',
        ],
      },
      scenario: {
        id: 'Audit log menyimpan isi request lengkap, termasuk password baru saat user menggantinya. Saat log itu bocor, ribuan password dalam bentuk teks biasa ikut terbuka, walaupun di database utama sudah di-hash.',
        en: 'The audit log stored full request bodies, including new passwords on change. When the log leaked, thousands of plain-text passwords leaked with it, even though the main database stored them hashed.',
      },
      references: [
        { label: 'OWASP Logging Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html' },
      ],
      tags: ['pii', 'masking', 'data minimization', 'retention'],
    },
    {
      id: 'al-customer-access',
      priority: 'nice',
      title: { id: 'Audit log untuk pelanggan dan alert', en: 'Customer-facing audit log and alerts' },
      summary: {
        id: 'Admin pelanggan bisa mencari dan mengekspor audit log tenant-nya, dan aksi berisiko memicu alert.',
        en: "Customer admins can search and export their tenant's audit log, and risky actions trigger alerts.",
      },
      why: {
        id: 'Pelanggan enterprise sering mensyaratkan audit log sebelum membeli. Alert juga membantu menangkap akun yang dibajak lebih cepat.',
        en: 'Enterprise customers often require audit logs before buying. Alerts also help catch hijacked accounts sooner.',
      },
      how: {
        id: [
          'Sediakan filter berdasarkan pelaku, aksi, dan rentang waktu, plus export CSV atau streaming ke SIEM pelanggan.',
          'Kirim alert untuk aksi seperti mematikan MFA, menambah owner baru, atau export data massal.',
        ],
        en: [
          "Offer filters by actor, action, and time range, plus CSV export or streaming to the customer's SIEM.",
          'Alert on actions like disabling MFA, adding a new owner, or bulk data exports.',
        ],
      },
      scenario: {
        id: 'Admin sebuah perusahaan menerima alert "MFA dimatikan untuk akun finance@" pada pukul 2 pagi. Karena alert itu, akun yang dibajak bisa dikunci sebelum penyerang sempat mengubah rekening tujuan pembayaran.',
        en: 'A company admin got an alert at 2 AM: "MFA disabled for finance@". Thanks to that alert, the hijacked account was locked before the attacker could change payout bank details.',
      },
      references: [
        { label: 'OWASP Top 10 — A09:2021 Security Logging and Monitoring Failures', url: 'https://owasp.org/Top10/A09_2021-Security_Logging_and_Monitoring_Failures/' },
      ],
      tags: ['siem', 'enterprise', 'alerting', 'export'],
    },
  ],
};

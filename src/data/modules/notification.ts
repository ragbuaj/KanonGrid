import type { Module } from '../types';

export const notification: Module = {
  id: 'notification',
  code: 'NT',
  name: { id: 'Notification', en: 'Notifications' },
  description: {
    id: 'Mengirim email, push, dan SMS secara andal, tidak dobel, tidak masuk spam, dan menghormati preferensi user.',
    en: 'Sending email, push, and SMS reliably, without duplicates or spam folders, and respecting user preferences.',
  },
  diagram: {
    title: { id: 'Pipeline notifikasi', en: 'Notification pipeline' },
    rows: [
      [{ id: 'ev', label: { id: 'Event bisnis', en: 'Business event' }, sub: { id: 'OrderShipped', en: 'OrderShipped' } }],
      [{ id: 'pref', label: { id: 'Cek preferensi + dedup', en: 'Check preferences + dedupe' }, tone: 'accent' }],
      [{ id: 'q', label: { id: 'Queue per kanal', en: 'Queue per channel' }, tone: 'warning' }],
      [
        { id: 'email', label: { id: 'Email', en: 'Email' }, tone: 'primary' },
        { id: 'push', label: { id: 'Push', en: 'Push' }, tone: 'primary' },
        { id: 'sms', label: { id: 'SMS', en: 'SMS' }, tone: 'primary' },
      ],
      [{ id: 'fb', label: { id: 'Status + bounce', en: 'Delivery status + bounces' }, tone: 'success' }],
    ],
    edges: [
      { from: 'ev', to: 'pref' },
      { from: 'pref', to: 'q' },
      { from: 'q', to: 'email' },
      { from: 'q', to: 'push' },
      { from: 'q', to: 'sms' },
      { from: 'email', to: 'fb' },
      { from: 'push', to: 'fb' },
      { from: 'sms', to: 'fb' },
    ],
  },
  practices: [
    {
      id: 'notif-async',
      priority: 'must',
      title: { id: 'Kirim lewat queue, bukan di dalam request', en: 'Send through a queue, not inside the request' },
      summary: {
        id: 'Request cukup mencatat "perlu kirim notifikasi"; worker yang benar-benar mengirim.',
        en: 'The request only records "a notification is needed"; a worker does the actual sending.',
      },
      why: {
        id: 'Provider email/SMS bisa lambat atau down. Kalau dikirim di dalam request, user ikut menunggu atau mendapat error.',
        en: 'Email/SMS providers can be slow or down. Sending inside the request makes users wait or see errors.',
      },
      how: {
        id: ['Pakai outbox atau queue.', 'Retry dengan backoff, dan kirim ke DLQ setelah beberapa kali gagal.'],
        en: ['Use an outbox or a queue.', 'Retry with backoff and move to a DLQ after repeated failures.'],
      },
      tags: ['async', 'queue', 'email', 'sms'],
    },
    {
      id: 'notif-dedupe',
      priority: 'must',
      title: { id: 'Cegah notifikasi dobel', en: 'Prevent duplicate notifications' },
      summary: {
        id: 'Pakai kunci unik per notifikasi (misalnya order_id + tipe) supaya retry tidak mengirim dua kali.',
        en: 'Use a unique key per notification (e.g. order_id + type) so retries never send twice.',
      },
      why: {
        id: 'Menerima "Pembayaran berhasil" tiga kali membuat user bingung, dan untuk SMS juga membuang biaya.',
        en: 'Getting "Payment received" three times confuses users, and for SMS it wastes money.',
      },
      how: {
        id: ['Simpan notification_key dengan unique constraint sebelum mengirim.', 'Gunakan idempotency key dari provider kalau tersedia.'],
        en: ['Store a notification_key with a unique constraint before sending.', 'Use the provider’s idempotency key if available.'],
      },
      tags: ['dedupe', 'idempotent', 'duplicate'],
    },
    {
      id: 'notif-preferences',
      priority: 'must',
      title: { id: 'Preferensi dan unsubscribe per kanal', en: 'Per-channel preferences and unsubscribe' },
      summary: {
        id: 'User bisa memilih jenis dan kanal notifikasi, dan email marketing punya tautan unsubscribe satu klik.',
        en: 'Users choose notification types and channels, and marketing email has one-click unsubscribe.',
      },
      why: {
        id: 'Ini kewajiban hukum di banyak negara. Sejak 2024, Gmail dan Yahoo juga mewajibkan one-click unsubscribe untuk pengirim massal (Gmail: 5.000+ email per hari ke akun Gmail).',
        en: 'It is legally required in many countries. Since 2024, Gmail and Yahoo also require one-click unsubscribe from bulk senders (Gmail: 5,000+ messages a day to Gmail accounts).',
      },
      how: {
        id: [
          'Bedakan notifikasi transaksional (wajib) dan marketing (bisa dimatikan).',
          'Tambahkan header List-Unsubscribe (URL HTTPS) dan List-Unsubscribe-Post sesuai RFC 8058, tanpa langkah konfirmasi tambahan.',
          'Proses permintaan unsubscribe paling lambat 2 hari.',
        ],
        en: [
          'Separate transactional (required) and marketing (opt-out) notifications.',
          'Add List-Unsubscribe (HTTPS URL) and List-Unsubscribe-Post headers per RFC 8058, with no extra confirmation step.',
          'Honor unsubscribe requests within 2 days.',
        ],
      },
      references: [
        { label: 'Google — Email sender guidelines FAQ', url: 'https://support.google.com/a/answer/14229414' },
        { label: 'RFC 8058 — One-Click Unsubscribe', url: 'https://www.rfc-editor.org/rfc/rfc8058' },
      ],
      tags: ['preferences', 'unsubscribe', 'consent', 'marketing'],
    },
    {
      id: 'notif-email-auth',
      priority: 'must',
      title: { id: 'Konfigurasi SPF, DKIM, dan DMARC', en: 'Configure SPF, DKIM, and DMARC' },
      summary: {
        id: 'Autentikasi domain pengirim supaya email tidak masuk spam dan domain tidak dipalsukan.',
        en: 'Authenticate your sending domain so email avoids spam folders and cannot be spoofed.',
      },
      why: {
        id: 'Tanpa ketiganya, email reset password bisa masuk spam, dan penipu bisa mengirim email phishing atas nama domain kamu.',
        en: 'Without all three, password reset emails land in spam and scammers can phish using your domain.',
      },
      how: {
        id: ['Pakai subdomain khusus untuk email transaksional dan marketing.', 'Mulai DMARC dari p=none sambil memantau laporan, lalu naikkan ke quarantine/reject.'],
        en: ['Use dedicated subdomains for transactional and marketing mail.', 'Start DMARC at p=none while monitoring reports, then move to quarantine/reject.'],
      },
      tags: ['spf', 'dkim', 'dmarc', 'deliverability', 'email'],
    },
    {
      id: 'notif-bounce-handling',
      priority: 'should',
      title: { id: 'Tangani bounce dan complaint', en: 'Handle bounces and complaints' },
      summary: {
        id: 'Berhenti mengirim ke alamat yang bounce permanen atau menandai email sebagai spam.',
        en: 'Stop sending to addresses that hard-bounce or mark your email as spam.',
      },
      why: {
        id: 'Terus mengirim ke alamat bermasalah merusak reputasi pengirim, sehingga email ke semua user lain ikut masuk spam.',
        en: 'Sending to bad addresses ruins sender reputation, pushing email for all other users into spam too.',
      },
      how: {
        id: ['Terima webhook bounce/complaint dari provider.', 'Tandai alamat sebagai suppressed dan minta user memperbarui email.'],
        en: ['Consume bounce/complaint webhooks from the provider.', 'Mark addresses as suppressed and ask users to update their email.'],
      },
      tags: ['bounce', 'complaint', 'reputation', 'suppression list'],
    },
    {
      id: 'notif-rate-limit',
      priority: 'should',
      title: { id: 'Batasi jumlah notifikasi per user', en: 'Limit notifications per user' },
      summary: {
        id: 'Gabungkan (digest) atau tunda notifikasi yang terlalu sering, dan hormati jam tenang.',
        en: 'Batch (digest) or delay notifications that come too often, and respect quiet hours.',
      },
      why: {
        id: 'Notifikasi berlebihan membuat user mematikan semua notifikasi atau menghapus aplikasi.',
        en: 'Excessive notifications make users disable everything or uninstall the app.',
      },
      how: {
        id: ['Contoh: maksimal 1 push promo per hari.', 'Kirim sesuai zona waktu user, hindari tengah malam.'],
        en: ['Example: at most 1 promo push per day.', "Send in the user's time zone and avoid the middle of the night."],
      },
      tags: ['rate limit', 'digest', 'quiet hours', 'push'],
    },
    {
      id: 'notif-templates',
      priority: 'nice',
      title: { id: 'Template terpisah dari kode', en: 'Templates separate from code' },
      summary: {
        id: 'Simpan template notifikasi per bahasa dengan variabel, dan bisa dipratinjau sebelum dikirim.',
        en: 'Keep per-language notification templates with variables that can be previewed before sending.',
      },
      why: {
        id: 'Tim non-engineer bisa memperbaiki isi pesan tanpa deploy, dan terjemahan lebih mudah dikelola.',
        en: 'Non-engineers can fix copy without a deploy, and translations are easier to manage.',
      },
      how: {
        id: ['Escape variabel di template HTML untuk mencegah injeksi.', 'Uji tampilan di berbagai email client dan mode gelap.'],
        en: ['Escape variables in HTML templates to prevent injection.', 'Test rendering across email clients and dark mode.'],
      },
      tags: ['template', 'i18n', 'email design'],
    },
  ],
};

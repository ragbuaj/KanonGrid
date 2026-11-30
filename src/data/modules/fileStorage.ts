import type { Module } from '../types';

export const fileStorage: Module = {
  id: 'file-storage',
  code: 'FS',
  name: { id: 'File Storage & Upload', en: 'File Storage & Upload' },
  description: {
    id: 'Menerima, memeriksa, menyimpan, dan membagikan file dengan aman dan hemat biaya.',
    en: 'Accepting, checking, storing, and sharing files safely and cost-effectively.',
  },
  diagram: {
    title: { id: 'Upload langsung dengan presigned URL', en: 'Direct upload with a presigned URL' },
    rows: [
      [{ id: 'c', label: { id: 'Client minta izin upload', en: 'Client asks to upload' }, sub: { id: 'nama, tipe, ukuran', en: 'name, type, size' } }],
      [{ id: 'api', label: { id: 'API buat presigned URL', en: 'API issues presigned URL' }, sub: { id: 'berlaku 5 menit', en: 'valid for 5 minutes' }, tone: 'primary' }],
      [{ id: 's3', label: { id: 'Client upload ke bucket', en: 'Client uploads to bucket' }, sub: { id: 'tanpa lewat server', en: 'bypasses your server' }, tone: 'accent' }],
      [{ id: 'scan', label: { id: 'Event: scan malware + cek tipe', en: 'Event: malware scan + type check' }, tone: 'warning' }],
      [
        { id: 'ok', label: { id: 'Tandai siap dipakai', en: 'Mark as ready' }, tone: 'success' },
        { id: 'bad', label: { id: 'Karantina / hapus', en: 'Quarantine / delete' }, tone: 'danger' },
      ],
    ],
    edges: [
      { from: 'c', to: 'api' },
      { from: 'api', to: 's3' },
      { from: 's3', to: 'scan' },
      { from: 'scan', to: 'ok', label: { id: 'bersih', en: 'clean' } },
      { from: 'scan', to: 'bad', label: { id: 'berbahaya', en: 'unsafe' } },
    ],
  },
  practices: [
    {
      id: 'fs-presigned-upload',
      priority: 'should',
      title: { id: 'Upload langsung ke object storage', en: 'Upload directly to object storage' },
      summary: {
        id: 'Pakai presigned URL supaya file besar tidak melewati server aplikasi.',
        en: "Use presigned URLs so large files don't pass through your app servers.",
      },
      why: {
        id: 'File besar yang lewat server memakan memori, bandwidth, dan koneksi, serta memperlambat request lain.',
        en: 'Large files routed through your servers eat memory, bandwidth, and connections, slowing other requests.',
      },
      how: {
        id: [
          'Server menentukan key file, tipe konten, dan batas ukuran di presigned URL.',
          'Beri masa berlaku singkat (beberapa menit).',
          'Simpan metadata file di database dengan status "pending" sampai diverifikasi.',
        ],
        en: [
          'The server sets the object key, content type, and size limit in the presigned URL.',
          'Keep expiry short (a few minutes).',
          'Store file metadata in the database as "pending" until verified.',
        ],
      },
      tags: ['presigned url', 's3', 'upload', 'object storage'],
    },
    {
      id: 'fs-validate-content',
      priority: 'must',
      title: { id: 'Validasi tipe file dari isinya', en: 'Validate file type from its content' },
      summary: {
        id: 'Cek magic bytes isi file, jangan percaya ekstensi atau Content-Type dari client.',
        en: "Check the file's magic bytes; don't trust the extension or the client's Content-Type.",
      },
      why: {
        id: 'File "foto.jpg" bisa saja berisi HTML atau script. Kalau disajikan apa adanya, ini bisa jadi XSS atau malware.',
        en: 'A "photo.jpg" may actually contain HTML or a script. Served as-is, it becomes XSS or malware.',
      },
      how: {
        id: [
          'Pakai allowlist tipe file yang diizinkan.',
          'Batasi ukuran file di presigned URL dan di server.',
          'Proses ulang gambar (re-encode) untuk membuang konten tersembunyi.',
        ],
        en: [
          'Use an allowlist of permitted file types.',
          'Enforce size limits in the presigned URL and on the server.',
          'Re-encode images to strip hidden content.',
        ],
      },
      tags: ['file validation', 'magic bytes', 'mime', 'allowlist'],
    },
    {
      id: 'fs-malware-scan',
      priority: 'should',
      title: { id: 'Scan malware untuk file dari user', en: 'Scan user files for malware' },
      summary: {
        id: 'File yang akan diunduh user lain harus di-scan dulu sebelum ditandai aman.',
        en: 'Files other users will download must be scanned before being marked safe.',
      },
      why: {
        id: 'Platform kamu bisa dipakai untuk menyebarkan malware ke user lain, dan reputasi domain jadi rusak.',
        en: "Your platform can be used to spread malware to other users, and your domain's reputation suffers.",
      },
      how: {
        id: ['Picu scan (misalnya ClamAV) dari event upload.', 'Simpan file di lokasi karantina sampai scan selesai.'],
        en: ['Trigger a scan (e.g. ClamAV) from the upload event.', 'Keep files in a quarantine location until the scan finishes.'],
      },
      tags: ['malware', 'clamav', 'quarantine'],
    },
    {
      id: 'fs-private-bucket',
      priority: 'must',
      title: { id: 'Bucket privat dan signed URL untuk akses', en: 'Private buckets and signed URLs for access' },
      summary: {
        id: 'Jangan jadikan bucket publik. Bagikan file lewat signed URL yang berumur pendek setelah cek izin.',
        en: "Don't make buckets public. Share files via short-lived signed URLs after a permission check.",
      },
      why: {
        id: 'Bucket publik yang salah konfigurasi adalah salah satu sumber kebocoran data terbesar, misalnya KTP atau invoice yang bisa diakses siapa saja.',
        en: 'Misconfigured public buckets are one of the biggest sources of data leaks, like ID cards or invoices open to anyone.',
      },
      how: {
        id: [
          'Aktifkan "block public access" di level akun.',
          'Cek izin di API, lalu berikan signed URL berumur beberapa menit.',
          'Untuk aset yang memang publik, pisahkan di bucket berbeda dan sajikan lewat CDN.',
        ],
        en: [
          'Enable "block public access" at the account level.',
          'Check permissions in the API, then issue a signed URL valid for a few minutes.',
          'Keep truly public assets in a separate bucket served through a CDN.',
        ],
      },
      tags: ['bucket', 'signed url', 'public access', 's3'],
    },
    {
      id: 'fs-random-names',
      priority: 'should',
      title: { id: 'Nama file acak di storage', en: 'Random object names in storage' },
      summary: {
        id: 'Simpan file dengan key acak (UUID) dan simpan nama asli di database.',
        en: 'Store objects under random keys (UUIDs) and keep the original name in the database.',
      },
      why: {
        id: 'Nama asli dari user bisa berisi path traversal (../../), karakter aneh, atau nama yang mudah ditebak.',
        en: 'User-supplied names may contain path traversal (../../), odd characters, or guessable names.',
      },
      how: {
        id: ['Contoh key: tenants/{tenant_id}/files/{uuid}.', 'Pakai Content-Disposition saat diunduh untuk menampilkan nama asli dengan aman.'],
        en: ['Example key: tenants/{tenant_id}/files/{uuid}.', 'Use Content-Disposition on download to present the original name safely.'],
      },
      tags: ['path traversal', 'uuid', 'naming'],
    },
    {
      id: 'fs-strip-metadata',
      priority: 'nice',
      title: { id: 'Hapus metadata EXIF dari foto', en: 'Strip EXIF metadata from photos' },
      summary: {
        id: 'Buang lokasi GPS dan info perangkat sebelum foto ditampilkan ke orang lain.',
        en: 'Remove GPS location and device info before photos are shown to others.',
      },
      why: {
        id: 'Foto dari HP sering menyimpan koordinat GPS yang bisa membocorkan alamat rumah user.',
        en: "Phone photos often embed GPS coordinates that can reveal a user's home address.",
      },
      how: {
        id: ['Re-encode gambar saat membuat thumbnail dan versi tampilan.', 'Simpan foto asli secara privat kalau memang dibutuhkan.'],
        en: ['Re-encode images when generating thumbnails and display versions.', 'Keep originals private if you need them.'],
      },
      tags: ['exif', 'gps', 'privacy', 'image'],
    },
    {
      id: 'fs-lifecycle',
      priority: 'nice',
      title: { id: 'Lifecycle policy untuk file lama', en: 'Lifecycle policies for old files' },
      summary: {
        id: 'Pindahkan file lama ke storage yang lebih murah dan hapus file sementara secara otomatis.',
        en: 'Move old files to cheaper storage tiers and delete temporary files automatically.',
      },
      why: {
        id: 'Biaya storage tumbuh diam-diam setiap bulan, terutama dari upload yang tidak pernah selesai dan file sementara.',
        en: 'Storage costs grow quietly every month, especially from abandoned uploads and temp files.',
      },
      how: {
        id: ['Hapus upload "pending" yang lebih tua dari 24 jam.', 'Pindahkan file yang jarang diakses ke kelas storage infrequent/archive.'],
        en: ['Delete "pending" uploads older than 24 hours.', 'Move rarely accessed files to infrequent/archive storage classes.'],
      },
      tags: ['lifecycle', 'cost', 'storage class', 'cleanup'],
    },
  ],
};

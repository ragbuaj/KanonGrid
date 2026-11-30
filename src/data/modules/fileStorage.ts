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
          'Server menentukan key file dan tipe konten di presigned URL. Untuk membatasi ukuran, pakai presigned POST dengan kondisi content-length-range (presigned PUT biasa tidak bisa membatasi rentang ukuran).',
          'Beri masa berlaku singkat (beberapa menit).',
          'Simpan metadata file di database dengan status "pending" sampai diverifikasi.',
        ],
        en: [
          'The server sets the object key and content type in the presigned URL. To cap size, use a presigned POST with a content-length-range condition (a plain presigned PUT cannot enforce a size range).',
          'Keep expiry short (a few minutes).',
          'Store file metadata in the database as "pending" until verified.',
        ],
      },
      scenario: {
        id: 'Aplikasi klaim asuransi menerima upload video kerusakan mobil (sampai 500 MB) lewat API server. Saat 50 user upload bersamaan, memori server habis dan semua request lain, termasuk login, ikut timeout. Dengan presigned URL, video langsung dikirim ke bucket dan server hanya menangani request kecil berisi metadata.',
        en: 'An insurance claims app accepted car damage videos (up to 500 MB) through its API servers. When 50 users uploaded at once, server memory ran out and every other request, including login, timed out. With presigned URLs, videos go straight to the bucket and the server only handles small metadata requests.',
      },
      references: [
        { label: 'AWS — Uploading objects with presigned URLs', url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html' },
        { label: 'AWS — Creating a POST policy (content-length-range)', url: 'https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-HTTPPOSTConstructPolicy.html' },
      ],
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
          'Batasi ukuran file lewat policy presigned POST (content-length-range) dan cek lagi di server.',
          'Proses ulang gambar (re-encode) untuk membuang konten tersembunyi.',
        ],
        en: [
          'Use an allowlist of permitted file types.',
          'Enforce size limits via the presigned POST policy (content-length-range) and check again on the server.',
          'Re-encode images to strip hidden content.',
        ],
      },
      scenario: {
        id: 'Sebuah forum menerima avatar dan hanya mengecek ekstensi .jpg. Seseorang meng-upload "avatar.jpg" yang isinya HTML dengan script, lalu file itu disajikan dari domain utama dan mencuri cookie sesi user yang membukanya. Cek magic bytes ditambah re-encode gambar akan menolak file itu sejak awal.',
        en: 'A forum accepted avatars and only checked for a .jpg extension. Someone uploaded an "avatar.jpg" that was really HTML with a script, which was served from the main domain and stole the session cookies of users who opened it. Checking magic bytes plus re-encoding images would have rejected the file from the start.',
      },
      references: [
        { label: 'OWASP — File Upload Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html' },
      ],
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
      scenario: {
        id: 'Platform berbagi dokumen untuk tender proyek dipakai penyerang untuk menyebar file PDF berisi malware ke ratusan vendor. Browser mulai memberi peringatan pada domain platform, dan tim marketing kehilangan 2 minggu untuk memulihkan reputasinya. Scan malware sebelum file ditandai siap akan menahan file itu di karantina.',
        en: 'A document-sharing platform for project tenders was used by an attacker to spread malware-laden PDFs to hundreds of vendors. Browsers started warning about the platform domain, and the team lost 2 weeks restoring its reputation. Scanning before marking a file ready would have kept it in quarantine.',
      },
      references: [
        { label: 'OWASP — File Upload Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html' },
        { label: 'ClamAV — Documentation', url: 'https://docs.clamav.net/' },
      ],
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
      scenario: {
        id: 'Sebuah aplikasi rekrutmen menyimpan CV dan foto KTP pelamar di bucket yang diset publik "supaya gampang ditampilkan". URL file berpola tanggal dan nomor urut, sehingga seseorang bisa mengunduh 80 ribu dokumen dengan script sederhana. Bucket privat dengan signed URL 5 menit setelah cek izin membuat URL yang bocor pun cepat tidak berguna.',
        en: 'A recruitment app stored applicants\' CVs and ID card photos in a bucket set to public "to make display easy". File URLs followed a date-and-counter pattern, so someone downloaded 80 thousand documents with a simple script. A private bucket with 5-minute signed URLs issued after a permission check makes even a leaked URL useless quickly.',
      },
      references: [
        { label: 'AWS — Blocking public access to your Amazon S3 storage', url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html' },
      ],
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
      scenario: {
        id: 'Aplikasi HR menyimpan file dengan nama asli dari user, misalnya "slip-gaji-budi-maret.pdf". User lain cukup menebak nama file rekan kerjanya untuk membuka slip gaji orang itu, dan nama berisi "../" sempat menimpa file di folder lain. Key UUID membuat nama file tidak bisa ditebak dan tidak bisa keluar dari folder tenant.',
        en: 'An HR app stored files under the names users gave them, like "payslip-budi-march.pdf". Other users only had to guess a colleague\'s file name to open that person\'s payslip, and a name containing "../" once overwrote a file in another folder. UUID keys make file names unguessable and unable to escape the tenant folder.',
      },
      references: [
        { label: 'OWASP — Path Traversal', url: 'https://owasp.org/www-community/attacks/Path_Traversal' },
        { label: 'OWASP — File Upload Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html' },
      ],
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
      scenario: {
        id: 'Di aplikasi jual-beli barang bekas, penjual memotret barangnya di rumah dan foto asli ditampilkan apa adanya. Data EXIF berisi koordinat GPS dengan akurasi beberapa meter, sehingga siapa pun yang mengunduh foto bisa tahu alamat rumah penjual. Re-encode saat membuat versi tampilan membuang data itu secara otomatis.',
        en: 'On a second-hand marketplace app, sellers photographed items at home and the original photos were shown as-is. The EXIF data held GPS coordinates accurate to a few meters, so anyone downloading a photo could find the seller\'s home address. Re-encoding when generating display versions strips that data automatically.',
      },
      references: [
        { label: 'OWASP — File Upload Cheat Sheet (image rewriting)', url: 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html' },
        { label: 'ExifTool — Read, write and edit meta information', url: 'https://exiftool.org/' },
      ],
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
      scenario: {
        id: 'Aplikasi e-learning menyimpan 30 TB rekaman kelas, padahal 90% tidak pernah diputar lagi setelah 3 bulan, ditambah ribuan upload yang tidak pernah selesai. Tagihan storage terus naik setiap bulan tanpa ada yang sadar. Lifecycle rule yang memindahkan rekaman ke kelas archive dan menghapus upload menggantung bisa memangkas biaya storage secara signifikan.',
        en: 'An e-learning app stored 30 TB of class recordings, though 90% were never replayed after 3 months, plus thousands of uploads that never finished. The storage bill kept rising every month without anyone noticing. Lifecycle rules that move recordings to an archive class and delete abandoned uploads can cut storage costs significantly.',
      },
      references: [
        { label: 'AWS — Managing the lifecycle of objects', url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html' },
        { label: 'AWS — Deleting incomplete multipart uploads with a lifecycle configuration', url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpu-abort-incomplete-mpu-lifecycle-config.html' },
      ],
      tags: ['lifecycle', 'cost', 'storage class', 'cleanup'],
    },
  ],
};

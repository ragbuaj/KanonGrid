import type { Module } from '../types';

export const mediaProcessing: Module = {
  id: 'media-processing',
  code: 'MP',
  name: { id: 'Media Processing', en: 'Media Processing' },
  description: {
    id: 'Memproses gambar dan video dari user dengan aman dan hemat: validasi, resize, transcode, dan penyajian lewat CDN.',
    en: 'Processing user images and video safely and efficiently: validation, resizing, transcoding, and CDN delivery.',
  },
  diagram: {
    title: { id: 'Pipeline media yang umum', en: 'A typical media pipeline' },
    rows: [
      [{ id: 'up', label: { id: 'Upload langsung ke storage', en: 'Direct upload to storage' }, sub: { id: 'presigned URL', en: 'presigned URL' }, tone: 'neutral' }],
      [{ id: 'val', label: { id: 'Validasi & scan', en: 'Validate & scan' }, sub: { id: 'tipe asli, ukuran, malware', en: 'real type, size, malware' }, tone: 'warning' }],
      [{ id: 'q', label: { id: 'Antrean job', en: 'Job queue' }, tone: 'primary' }],
      [{ id: 'work', label: { id: 'Worker media', en: 'Media workers' }, sub: { id: 'resize, AVIF/WebP, HLS', en: 'resize, AVIF/WebP, HLS' }, tone: 'accent' }],
      [{ id: 'cdn', label: { id: 'Varian disajikan lewat CDN', en: 'Variants served via CDN' }, tone: 'success' }],
    ],
    edges: [
      { from: 'up', to: 'val' },
      { from: 'val', to: 'q' },
      { from: 'q', to: 'work' },
      { from: 'work', to: 'cdn' },
    ],
  },
  practices: [
    {
      id: 'mp-async',
      priority: 'must',
      title: { id: 'Proses media di luar request', en: 'Process media off the request path' },
      summary: {
        id: 'Resize dan transcode dijalankan oleh worker lewat antrean, sementara user melihat status "sedang diproses".',
        en: 'Resizing and transcoding run in workers via a queue while the user sees a "processing" status.',
      },
      why: {
        id: 'Transcode video satu menit bisa makan waktu lebih lama dari timeout HTTP, dan memproses media di server API membuat request lain ikut lambat.',
        en: 'Transcoding a one-minute video can outlast an HTTP timeout, and processing media on API servers slows down every other request.',
      },
      how: {
        id: ['Simpan status per file: uploaded, processing, ready, failed.', 'Job pemrosesan harus aman diulang: nama file hasil ditentukan dari ID file asli.'],
        en: ['Track status per file: uploaded, processing, ready, failed.', 'Processing jobs must be retry-safe: output names derive from the original file ID.'],
      },
      scenario: {
        id: 'Upload video 200 MB diproses langsung di request API. Proses transcode makan waktu 90 detik, request timeout di 60 detik, dan user mengunggah ulang berkali-kali, sehingga server penuh dengan proses transcode yang sama.',
        en: 'A 200 MB video upload was processed inside the API request. Transcoding took 90 seconds, the request timed out at 60, and users re-uploaded repeatedly, flooding servers with duplicate transcodes.',
      },
      references: [
        { label: 'Azure Architecture Center — Asynchronous Request-Reply pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/async-request-reply' },
        { label: 'Azure Architecture Center — Queue-Based Load Leveling', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling' },
      ],
      tags: ['async', 'queue', 'workers', 'status'],
    },
    {
      id: 'mp-validate',
      priority: 'must',
      title: { id: 'Validasi file sebelum diproses', en: 'Validate files before processing' },
      summary: {
        id: 'Cek tipe asli dari isi file (magic bytes), batasi ukuran file dan dimensi gambar, dan hapus metadata EXIF.',
        en: 'Check the real type from file contents (magic bytes), cap file size and image dimensions, and strip EXIF metadata.',
      },
      why: {
        id: 'Ekstensi dan Content-Type bisa dipalsukan. Gambar kecil berukuran 50.000 × 50.000 piksel bisa menghabiskan memori worker (decompression bomb), dan EXIF bisa membocorkan lokasi GPS user.',
        en: 'Extensions and Content-Type can be faked. A small file declaring 50,000 × 50,000 pixels can exhaust worker memory (a decompression bomb), and EXIF can leak user GPS locations.',
      },
      how: {
        id: [
          'Tolak gambar di atas batas piksel sebelum di-decode penuh.',
          'Hapus metadata EXIF dari gambar yang ditampilkan ke publik.',
          'Scan dokumen dan arsip dengan antivirus sebelum bisa diunduh orang lain.',
        ],
        en: [
          'Reject images above a pixel limit before fully decoding them.',
          'Strip EXIF metadata from publicly displayed images.',
          'Scan documents and archives with antivirus before others can download them.',
        ],
      },
      scenario: {
        id: 'Foto rumah yang diunggah ke marketplace properti masih menyimpan koordinat GPS di EXIF, sehingga alamat persis penjual bisa dilihat siapa saja. Di kasus lain, satu file PNG kurang dari 1 MB yang mengaku berukuran 60.000 × 60.000 piksel membuat worker kehabisan memori. Pillow, misalnya, secara default memberi peringatan untuk gambar di atas sekitar 89 juta piksel.',
        en: 'House photos uploaded to a property marketplace still had GPS coordinates in EXIF, exposing sellers\' exact addresses. In another case, a PNG under 1 MB declaring 60,000 × 60,000 pixels crashed a worker out of memory. Pillow, for example, warns by default on images above about 89 million pixels.',
      },
      references: [
        { label: 'OWASP File Upload Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html' },
        { label: 'Pillow — Image.open and decompression bomb protection', url: 'https://pillow.readthedocs.io/en/stable/reference/Image.html' },
      ],
      tags: ['validation', 'magic bytes', 'exif', 'decompression bomb'],
    },
    {
      id: 'mp-isolate-workers',
      priority: 'should',
      title: { id: 'Isolasi worker media', en: 'Isolate media workers' },
      summary: {
        id: 'Jalankan library media di worker terpisah dengan batas memori, CPU, waktu, dan izin jaringan yang minimal.',
        en: 'Run media libraries in separate workers with tight memory, CPU, time, and network limits.',
      },
      why: {
        id: 'Library pengolah gambar dan video pernah punya celah serius, misalnya ImageTragick di ImageMagick (2016), yang memungkinkan file berbahaya menjalankan perintah di server.',
        en: 'Image and video libraries have had serious flaws, like ImageTragick in ImageMagick (2016), which let crafted files execute commands on the server.',
      },
      how: {
        id: [
          'Perbarui library media secara rutin dan nonaktifkan format atau fitur yang tidak dipakai.',
          'Worker tidak punya akses ke database utama atau secret yang tidak dibutuhkan.',
        ],
        en: [
          'Update media libraries regularly and disable unused formats and features.',
          "Workers don't get access to the main database or secrets they don't need.",
        ],
      },
      scenario: {
        id: 'Pada 2016, celah ImageTragick (CVE-2016-3714) memungkinkan file gambar yang direkayasa menjalankan perintah di server yang memprosesnya dengan ImageMagick. Layanan yang menjalankan ImageMagick dengan policy ketat di worker terisolasi jauh lebih terlindungi.',
        en: 'In 2016, ImageTragick (CVE-2016-3714) let crafted image files execute commands on servers processing them with ImageMagick. Services running ImageMagick with a strict policy in isolated workers were far better protected.',
      },
      references: [
        { label: 'ImageTragick', url: 'https://imagetragick.com/' },
        { label: 'ImageMagick — Security policy', url: 'https://imagemagick.org/script/security-policy.php' },
      ],
      tags: ['sandbox', 'imagemagick', 'ffmpeg', 'least privilege'],
    },
    {
      id: 'mp-variants',
      priority: 'should',
      title: { id: 'Buat varian ukuran dan format modern', en: 'Generate size variants and modern formats' },
      summary: {
        id: 'Sediakan beberapa ukuran gambar dalam AVIF/WebP dengan fallback, atau pakai image CDN dengan daftar ukuran yang diizinkan.',
        en: 'Serve several image sizes in AVIF/WebP with fallbacks, or use an image CDN with an allowlist of sizes.',
      },
      why: {
        id: 'Mengirim foto asli 4 MB ke layar ponsel memboroskan kuota user. Image CDN yang menerima ukuran apa pun bisa dipakai penyerang untuk membuat ribuan varian dan menaikkan tagihan.',
        en: "Sending a 4 MB original to a phone screen wastes the user's data. An image CDN accepting any size lets attackers generate thousands of variants and inflate your bill.",
      },
      how: {
        id: ['Batasi ukuran ke daftar tetap, misalnya 320, 640, 1280, dan 1920 piksel.', 'Pakai srcset dan sizes di HTML supaya browser memilih ukuran yang pas.'],
        en: ['Limit sizes to a fixed list, e.g. 320, 640, 1280, and 1920 pixels.', 'Use srcset and sizes in HTML so browsers pick the right size.'],
      },
      scenario: {
        id: 'Halaman katalog menampilkan 40 foto produk ukuran asli (rata-rata 3 MB) sebagai thumbnail 200 piksel. Halaman jadi 120 MB dan butuh lebih dari satu menit untuk dimuat di jaringan seluler. Dengan varian WebP 400 piksel, totalnya turun di bawah 2 MB.',
        en: 'A catalog page showed 40 full-size product photos (about 3 MB each) as 200-pixel thumbnails. The page weighed 120 MB and took over a minute on mobile data. With 400-pixel WebP variants, it dropped below 2 MB.',
      },
      references: [
        { label: 'web.dev — Responsive images', url: 'https://web.dev/learn/design/responsive-images' },
      ],
      tags: ['avif', 'webp', 'srcset', 'image cdn'],
    },
    {
      id: 'mp-video-streaming',
      priority: 'should',
      title: { id: 'Video lewat adaptive streaming', en: 'Serve video with adaptive streaming' },
      summary: {
        id: 'Transcode video ke beberapa kualitas dalam format HLS atau DASH, jangan sajikan file MP4 asli yang besar.',
        en: 'Transcode videos into several quality levels in HLS or DASH instead of serving large original MP4s.',
      },
      why: {
        id: 'User dengan sinyal lemah tidak bisa memutar video 1080p asli tanpa buffering. Adaptive streaming menurunkan kualitas otomatis sesuai koneksi.',
        en: 'Users on weak connections cannot play an original 1080p file without buffering. Adaptive streaming drops quality automatically to match the connection.',
      },
      how: {
        id: [
          'Pertimbangkan layanan terkelola (AWS MediaConvert, Mux, Cloudflare Stream) sebelum membangun pipeline FFmpeg sendiri.',
          'Batasi durasi dan ukuran upload sesuai paket.',
        ],
        en: [
          'Consider managed services (AWS MediaConvert, Mux, Cloudflare Stream) before building your own FFmpeg pipeline.',
          'Cap upload duration and size per plan.',
        ],
      },
      scenario: {
        id: 'Platform kursus online menyajikan video MP4 1080p asli. Siswa di daerah dengan sinyal 3G terus mengalami buffering dan banyak yang berhenti menonton. Setelah beralih ke HLS dengan beberapa kualitas, video otomatis turun ke 360p dan tetap bisa diputar.',
        en: 'An online course platform served original 1080p MP4s. Students on 3G kept buffering and many stopped watching. After switching to multi-bitrate HLS, playback automatically dropped to 360p and kept going.',
      },
      references: [
        { label: 'RFC 8216 — HTTP Live Streaming', url: 'https://datatracker.ietf.org/doc/html/rfc8216' },
        { label: 'Apple — HTTP Live Streaming', url: 'https://developer.apple.com/streaming/' },
      ],
      tags: ['hls', 'dash', 'transcoding', 'video'],
    },
    {
      id: 'mp-lifecycle',
      priority: 'nice',
      title: { id: 'Kelola file asli dan varian', en: 'Manage originals and variants' },
      summary: {
        id: 'Simpan file asli untuk diproses ulang nanti, pakai URL varian yang immutable, dan hapus semua varian saat file asli dihapus.',
        en: 'Keep originals for future reprocessing, use immutable variant URLs, and delete all variants when the original is deleted.',
      },
      why: {
        id: 'Saat format baru muncul atau ukuran tampilan berubah, varian bisa dibuat ulang dari file asli. Varian yatim yang tidak ikut terhapus terus memakan biaya storage.',
        en: 'When new formats arrive or display sizes change, variants can be regenerated from originals. Orphaned variants keep costing storage.',
      },
      how: {
        id: [
          'Sertakan hash isi atau versi di nama file varian supaya bisa di-cache lama di CDN.',
          'Pindahkan file asli yang jarang diakses ke storage kelas dingin lewat lifecycle rule.',
        ],
        en: [
          'Include a content hash or version in variant names so CDNs can cache them for long.',
          'Move rarely accessed originals to cold storage with lifecycle rules.',
        ],
      },
      scenario: {
        id: 'Aplikasi menghapus foto profil asli saat user menghapus akun, tapi lupa menghapus lima varian ukurannya. Selain biaya storage yang terus naik, foto itu masih bisa diakses lewat URL CDN lama, padahal user sudah meminta datanya dihapus.',
        en: 'An app deleted original profile photos on account deletion but forgot their five size variants. Besides growing storage costs, the photos were still reachable via old CDN URLs after the user asked for deletion.',
      },
      references: [
        { label: 'AWS — Managing the lifecycle of objects (S3)', url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html' },
        { label: 'MDN — Cache-Control (immutable)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control' },
      ],
      tags: ['originals', 'immutable urls', 'lifecycle', 'storage cost'],
    },
  ],
};

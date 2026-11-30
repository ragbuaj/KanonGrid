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
      tags: ['originals', 'immutable urls', 'lifecycle', 'storage cost'],
    },
  ],
};

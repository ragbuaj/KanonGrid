import type { Module } from '../types';

export const frontendPerformance: Module = {
  id: 'frontend-performance',
  code: 'FP',
  name: { id: 'Frontend Performance', en: 'Frontend Performance' },
  description: {
    id: 'Membuat halaman cepat tampil, cepat merespons, dan stabil, terutama di HP dengan jaringan lambat.',
    en: 'Making pages render fast, respond quickly, and stay stable, especially on phones with slow networks.',
  },
  diagram: {
    title: { id: 'Core Web Vitals (batas "baik")', en: 'Core Web Vitals ("good" thresholds)' },
    rows: [
      [
        { id: 'lcp', label: { id: 'LCP ≤ 2,5 dtk', en: 'LCP ≤ 2.5 s' }, sub: { id: 'konten utama tampil', en: 'main content shows' }, tone: 'primary' },
        { id: 'inp', label: { id: 'INP ≤ 200 ms', en: 'INP ≤ 200 ms' }, sub: { id: 'respons ke input', en: 'response to input' }, tone: 'accent' },
        { id: 'cls', label: { id: 'CLS ≤ 0,1', en: 'CLS ≤ 0.1' }, sub: { id: 'layout tidak loncat', en: 'no layout jumps' }, tone: 'warning' },
      ],
      [{ id: 'p75', label: { id: 'Diukur di persentil ke-75 user nyata', en: 'Measured at the 75th percentile of real users' }, tone: 'success' }],
    ],
    edges: [
      { from: 'lcp', to: 'p75' },
      { from: 'inp', to: 'p75' },
      { from: 'cls', to: 'p75' },
    ],
  },
  practices: [
    {
      id: 'fp-measure-field',
      priority: 'must',
      title: { id: 'Ukur dari user nyata, bukan hanya laptop developer', en: 'Measure real users, not just your laptop' },
      summary: {
        id: 'Pantau Core Web Vitals dari data lapangan (RUM), lalu pakai Lighthouse untuk mencari penyebabnya.',
        en: 'Track Core Web Vitals from field data (RUM), and use Lighthouse to find causes.',
      },
      why: {
        id: 'Laptop developer dengan Wi-Fi kantor jauh lebih cepat daripada HP kelas menengah dengan sinyal 4G yang lemah, dan perangkat seperti itulah yang dipakai banyak user.',
        en: 'A developer laptop on office Wi-Fi is far faster than a mid-range phone on weak 4G, which is what many users actually have.',
      },
      how: {
        id: [
          'Kirim metrik dengan library web-vitals ke analytics atau observability.',
          'Pantau di persentil ke-75 per halaman dan per jenis perangkat.',
          'Uji di DevTools dengan throttling CPU dan jaringan.',
        ],
        en: [
          'Send metrics with the web-vitals library to analytics or observability.',
          'Track the 75th percentile per page and per device type.',
          'Test in DevTools with CPU and network throttling.',
        ],
      },
      tags: ['core web vitals', 'rum', 'lighthouse', 'lcp', 'inp', 'cls'],
      references: [{ label: 'web.dev — Web Vitals', url: 'https://web.dev/articles/vitals' }],
    },
    {
      id: 'fp-js-budget',
      priority: 'should',
      title: { id: 'Batasi ukuran JavaScript dan pecah per halaman', en: 'Budget JavaScript and split it per route' },
      summary: {
        id: 'Tetapkan batas ukuran bundle, pecah kode per halaman, dan muat fitur berat hanya saat dibutuhkan.',
        en: 'Set a bundle size budget, split code per route, and load heavy features only when needed.',
      },
      why: {
        id: 'Setiap KB JavaScript harus diunduh, di-parse, dan dijalankan. Di HP murah, proses ini bisa memakan beberapa detik dan membuat halaman tidak responsif.',
        en: 'Every KB of JavaScript must be downloaded, parsed, and executed. On cheap phones this can take seconds and freeze the page.',
      },
      how: {
        id: [
          'Pakai dynamic import untuk halaman, editor, chart, dan dialog yang jarang dibuka.',
          'Cek ukuran bundle di CI dan gagalkan kalau melewati batas.',
          'Ganti library besar dengan alternatif yang lebih kecil bila memungkinkan.',
        ],
        en: [
          'Use dynamic import for routes, editors, charts, and rarely opened dialogs.',
          'Check bundle size in CI and fail when it exceeds the budget.',
          'Swap heavy libraries for smaller alternatives when possible.',
        ],
      },
      tags: ['bundle size', 'code splitting', 'lazy loading', 'performance budget'],
    },
    {
      id: 'fp-images',
      priority: 'must',
      title: { id: 'Optimalkan gambar', en: 'Optimize images' },
      summary: {
        id: 'Pakai format modern, ukuran sesuai layar, lazy load di bawah layar, dan selalu tulis width/height.',
        en: 'Use modern formats, right-sized images, lazy loading below the fold, and always set width/height.',
      },
      why: {
        id: 'Gambar biasanya bagian terbesar dari ukuran halaman, dan gambar tanpa ukuran membuat layout loncat (CLS) saat dimuat.',
        en: 'Images are usually the heaviest part of a page, and images without dimensions make the layout jump (CLS) as they load.',
      },
      how: {
        id: [
          'Pakai AVIF/WebP dan srcset supaya HP tidak mengunduh gambar ukuran desktop.',
          'Tambahkan loading="lazy" untuk gambar di bawah layar, tapi jangan untuk gambar utama (LCP).',
          'Beri fetchpriority="high" pada gambar utama.',
        ],
        en: [
          'Use AVIF/WebP and srcset so phones do not download desktop-size images.',
          'Add loading="lazy" for below-the-fold images, but never for the main (LCP) image.',
          'Give the main image fetchpriority="high".',
        ],
      },
      example: {
        lang: 'html',
        code: `<img src="hero-800.avif"
     srcset="hero-400.avif 400w, hero-800.avif 800w, hero-1600.avif 1600w"
     sizes="(max-width: 600px) 100vw, 800px"
     width="800" height="450" fetchpriority="high" alt="…">`,
      },
      tags: ['images', 'avif', 'webp', 'srcset', 'lazy loading', 'cls'],
    },
    {
      id: 'fp-critical-path',
      priority: 'should',
      title: { id: 'Percepat jalur render pertama', en: 'Speed up the critical rendering path' },
      summary: {
        id: 'Kurangi resource yang memblokir render: font, CSS, dan script pihak ketiga.',
        en: 'Reduce render-blocking resources: fonts, CSS, and third-party scripts.',
      },
      why: {
        id: 'Browser tidak bisa menampilkan apa pun sampai CSS dan script yang memblokir selesai dimuat.',
        en: 'The browser cannot paint anything until blocking CSS and scripts have loaded.',
      },
      how: {
        id: [
          'Pakai font-display: swap dan preload hanya font yang benar-benar dipakai di layar pertama.',
          'Muat script pihak ketiga (chat, analytics, ads) dengan defer/async atau setelah halaman tampil.',
          'Gunakan preconnect untuk domain penting seperti CDN dan API.',
        ],
        en: [
          'Use font-display: swap and preload only fonts used above the fold.',
          'Load third-party scripts (chat, analytics, ads) with defer/async or after first paint.',
          'Use preconnect for key origins like your CDN and API.',
        ],
      },
      tags: ['render blocking', 'fonts', 'third party', 'preconnect'],
    },
    {
      id: 'fp-responsiveness',
      priority: 'should',
      title: { id: 'Jaga main thread tetap ringan', en: 'Keep the main thread light' },
      summary: {
        id: 'Pecah pekerjaan panjang, virtualisasi daftar panjang, dan hindari render ulang yang tidak perlu.',
        en: 'Break up long tasks, virtualize long lists, and avoid unnecessary re-renders.',
      },
      why: {
        id: 'Tugas JavaScript lebih dari 50 ms membuat klik dan ketikan terasa tertunda (INP buruk).',
        en: 'JavaScript tasks longer than 50 ms make clicks and typing feel delayed (poor INP).',
      },
      how: {
        id: [
          'Virtualisasi tabel atau daftar dengan ratusan baris.',
          'Pindahkan komputasi berat ke Web Worker.',
          'Debounce input pencarian dan beri umpan balik visual secepatnya.',
        ],
        en: [
          'Virtualize tables or lists with hundreds of rows.',
          'Move heavy computation to a Web Worker.',
          'Debounce search input and give visual feedback immediately.',
        ],
      },
      tags: ['inp', 'long tasks', 'web worker', 'virtualization'],
    },
    {
      id: 'fp-caching-assets',
      priority: 'should',
      title: { id: 'Cache aset statis dengan benar', en: 'Cache static assets correctly' },
      summary: {
        id: 'Aset dengan hash di nama file di-cache selamanya; HTML selalu dicek ulang.',
        en: 'Hashed asset files are cached forever; HTML is always revalidated.',
      },
      why: {
        id: 'Kunjungan kedua bisa hampir instan kalau aset sudah tersimpan di browser, tanpa risiko user memakai versi lama.',
        en: 'Repeat visits can be near-instant when assets are already cached, without users getting stuck on old versions.',
      },
      how: {
        id: [
          'Aset ber-hash: Cache-Control: public, max-age=31536000, immutable.',
          'HTML: Cache-Control: no-cache supaya selalu mengambil versi terbaru.',
          'Aktifkan kompresi Brotli/gzip dan HTTP/2 atau HTTP/3.',
        ],
        en: [
          'Hashed assets: Cache-Control: public, max-age=31536000, immutable.',
          'HTML: Cache-Control: no-cache so it always fetches the latest version.',
          'Enable Brotli/gzip compression and HTTP/2 or HTTP/3.',
        ],
      },
      tags: ['cache-control', 'cdn', 'brotli', 'http2'],
    },
  ],
};

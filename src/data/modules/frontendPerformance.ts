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
      scenario: {
        id: 'Skor Lighthouse halaman produk sebuah toko online 95 di MacBook developer. Data RUM menunjukkan LCP persentil ke-75 di HP Android kelas menengah ternyata 4,8 detik, dan bounce rate dari Google Search tinggi. Tanpa data lapangan, tim tidak akan tahu ada masalah yang dialami mayoritas pembeli.',
        en: 'An online store\'s product page scored 95 in Lighthouse on a developer\'s MacBook. RUM data showed the 75th-percentile LCP on mid-range Android phones was actually 4.8 seconds, with a high bounce rate from Google Search. Without field data, the team would never have known about a problem most buyers experienced.',
      },
      references: [
        { label: 'web.dev — Web Vitals', url: 'https://web.dev/articles/vitals' },
        { label: 'GoogleChrome — web-vitals library', url: 'https://github.com/GoogleChrome/web-vitals' },
      ],
      tags: ['core web vitals', 'rum', 'lighthouse', 'lcp', 'inp', 'cls'],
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
      scenario: {
        id: 'Dashboard aplikasi HR memuat 2,1 MB JavaScript di halaman login karena library chart dan editor rich text ikut masuk bundle utama. Di HP murah, halaman login baru bisa diketuk setelah 9 detik. Code splitting per halaman dan dynamic import untuk chart menurunkan JS halaman login menjadi sekitar 250 KB.',
        en: 'An HR app dashboard loaded 2.1 MB of JavaScript on the login page because the chart library and rich text editor were in the main bundle. On cheap phones, the login page only became tappable after 9 seconds. Per-route code splitting and dynamic imports for charts cut the login page JS to about 250 KB.',
      },
      references: [
        { label: 'web.dev — Reduce JavaScript payloads with code splitting', url: 'https://web.dev/articles/reduce-javascript-payloads-with-code-splitting' },
        { label: 'web.dev — Performance budgets 101', url: 'https://web.dev/articles/performance-budgets-101' },
      ],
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
      scenario: {
        id: 'Banner utama landing page promo memakai PNG 3 MB berukuran 4000 px yang juga dikirim ke HP, dan diberi loading="lazy". LCP di mobile mencapai 6 detik dan teks di bawahnya meloncat saat banner muncul. Versi AVIF dengan srcset, width/height, dan fetchpriority="high" menurunkan ukuran gambar di HP jadi sekitar 80 KB dan menghilangkan loncatan layout.',
        en: 'A promo landing page hero banner was a 3 MB, 4000 px PNG also sent to phones, and it had loading="lazy". Mobile LCP hit 6 seconds and the text below jumped when the banner appeared. An AVIF version with srcset, width/height, and fetchpriority="high" cut the image to about 80 KB on phones and removed the layout jump.',
      },
      references: [
        { label: 'web.dev — Optimize Largest Contentful Paint', url: 'https://web.dev/articles/optimize-lcp' },
        { label: 'web.dev — Optimize resource loading with the Fetch Priority API', url: 'https://web.dev/articles/fetch-priority' },
      ],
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
      scenario: {
        id: 'Halaman artikel sebuah media online memuat script chat widget dan 3 script iklan secara sinkron di <head>, ditambah 6 varian font. Di jaringan 4G lemah, layar tetap putih selama 4 detik walaupun HTML-nya sudah sampai. Memindahkan script pihak ketiga ke defer dan hanya preload 1 font membuat teks tampil di bawah 2 detik.',
        en: 'An online news site\'s article page loaded a chat widget script and 3 ad scripts synchronously in <head>, plus 6 font variants. On weak 4G, the screen stayed white for 4 seconds even though the HTML had arrived. Deferring third-party scripts and preloading just 1 font got text on screen in under 2 seconds.',
      },
      references: [
        { label: 'Chrome for Developers — Eliminate render-blocking resources', url: 'https://developer.chrome.com/docs/lighthouse/performance/render-blocking-resources' },
        { label: 'web.dev — Best practices for fonts', url: 'https://web.dev/articles/font-best-practices' },
      ],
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
      scenario: {
        id: 'Halaman daftar transaksi di aplikasi akuntansi merender 5.000 baris sekaligus, dan setiap ketikan di kolom pencarian memfilter ulang semua baris di main thread. Setiap ketikan tertunda sekitar 600 ms sehingga user mengira aplikasinya hang. Virtualisasi daftar dan debounce pencarian membuat INP turun di bawah 200 ms.',
        en: 'An accounting app\'s transaction list rendered 5,000 rows at once, and every keystroke in the search box re-filtered all rows on the main thread. Each keystroke lagged about 600 ms, so users thought the app had frozen. List virtualization and a debounced search brought INP below 200 ms.',
      },
      references: [
        { label: 'web.dev — Interaction to Next Paint (INP)', url: 'https://web.dev/articles/inp' },
        { label: 'web.dev — Optimize long tasks', url: 'https://web.dev/articles/optimize-long-tasks' },
      ],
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
      scenario: {
        id: 'Sebuah aplikasi web memberi HTML header cache 1 hari. Setelah rilis perbaikan bug, sebagian user masih mendapat HTML lama yang memanggil file JS lama yang sudah dihapus dari server, sehingga halaman kosong sampai keesokan harinya. HTML dengan no-cache dan aset ber-hash yang immutable mencegah kombinasi versi yang rusak ini.',
        en: 'A web app served its HTML with a 1-day cache header. After a bug-fix release, some users still got the old HTML that referenced old JS files already deleted from the server, so they saw a blank page until the next day. HTML with no-cache and immutable hashed assets prevent this broken mix of versions.',
      },
      references: [
        { label: 'web.dev — Prevent unnecessary network requests with the HTTP Cache', url: 'https://web.dev/articles/http-cache' },
        { label: 'MDN — Cache-Control', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control' },
      ],
      tags: ['cache-control', 'cdn', 'brotli', 'http2'],
    },
  ],
};

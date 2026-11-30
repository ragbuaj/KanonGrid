import type { Module } from '../types';

export const rateLimiting: Module = {
  id: 'rate-limiting',
  code: 'RL',
  name: { id: 'Rate Limiting & Abuse Prevention', en: 'Rate Limiting & Abuse Prevention' },
  description: {
    id: 'Membatasi laju request supaya sistem tetap adil, stabil, dan tahan terhadap bot serta penyalahgunaan.',
    en: 'Limiting request rates to keep the system fair, stable, and resilient against bots and abuse.',
  },
  diagram: {
    title: { id: 'Token bucket', en: 'Token bucket' },
    rows: [
      [{ id: 'refill', label: { id: 'Isi ulang token', en: 'Refill tokens' }, sub: { id: 'misal 10 per detik', en: 'e.g. 10 per second' }, tone: 'primary' }],
      [{ id: 'bucket', label: { id: 'Bucket', en: 'Bucket' }, sub: { id: 'kapasitas 20 = batas burst', en: 'capacity 20 = burst limit' }, tone: 'accent' }],
      [{ id: 'req', label: { id: 'Request masuk', en: 'Request arrives' } }],
      [
        { id: 'ok', label: { id: 'Ambil 1 token, lanjut', en: 'Take 1 token, continue' }, tone: 'success' },
        { id: 'no', label: { id: 'Token habis: 429', en: 'Empty: 429' }, sub: { id: '+ Retry-After', en: '+ Retry-After' }, tone: 'danger' },
      ],
    ],
    edges: [
      { from: 'refill', to: 'bucket' },
      { from: 'bucket', to: 'req' },
      { from: 'req', to: 'ok', label: { id: 'ada token', en: 'has token' } },
      { from: 'req', to: 'no', label: { id: 'kosong', en: 'empty' } },
    ],
    caption: {
      id: 'Token bucket mengizinkan lonjakan singkat, tapi tetap menjaga rata-rata laju.',
      en: 'A token bucket allows short bursts while keeping the average rate in check.',
    },
  },
  practices: [
    {
      id: 'rl-choose-algorithm',
      priority: 'must',
      title: { id: 'Pilih algoritma sesuai kebutuhan', en: 'Pick the right algorithm' },
      summary: {
        id: 'Token bucket untuk mengizinkan burst; sliding window untuk batas yang lebih presisi.',
        en: 'Token bucket to allow bursts; sliding window for more precise limits.',
      },
      why: {
        id: 'Fixed window sederhana tapi bisa kebobolan dua kali lipat di batas jendela (misalnya 100 request di detik 59 dan 100 lagi di detik 60).',
        en: 'Fixed windows are simple but can allow double the limit at the boundary (100 requests at second 59 and 100 more at second 60).',
      },
      how: {
        id: [
          'Token bucket: cocok untuk API umum yang wajar mengalami lonjakan kecil.',
          'Sliding window log/counter: cocok untuk batas ketat, misalnya OTP.',
          'Dokumentasikan batasnya supaya client bisa menyesuaikan.',
        ],
        en: [
          'Token bucket: good for general APIs where small bursts are normal.',
          'Sliding window log/counter: good for strict limits, such as OTP.',
          'Document the limits so clients can adapt.',
        ],
      },
      scenario: {
        id: 'API OTP memakai fixed window 5 request per menit. Bot mengirim 5 request di detik ke-59 dan 5 lagi di detik ke-60, jadi 10 OTP keluar dalam 2 detik dan biaya SMS membengkak. Sliding window selalu menghitung 60 detik terakhir, sehingga request ke-6 langsung ditolak.',
        en: 'An OTP API used a fixed window of 5 requests per minute. A bot sent 5 requests at second 59 and 5 more at second 60, so 10 OTPs went out in 2 seconds and SMS costs ballooned. A sliding window always counts the last 60 seconds, so the 6th request is rejected right away.',
      },
      references: [
        { label: 'Stripe Blog — Scaling your API with rate limiters', url: 'https://stripe.com/blog/rate-limiters' },
        { label: 'Cloudflare Blog — How we built rate limiting capable of scaling to millions of domains', url: 'https://blog.cloudflare.com/counting-things-a-lot-of-different-things/' },
      ],
      tags: ['token bucket', 'sliding window', 'algorithm'],
    },
    {
      id: 'rl-key-strategy',
      priority: 'must',
      title: { id: 'Tentukan kunci limit yang tepat', en: 'Choose the right limit key' },
      summary: {
        id: 'Batasi per user/API key untuk request yang login, dan per IP untuk yang belum login.',
        en: 'Limit per user/API key for authenticated requests and per IP for anonymous ones.',
      },
      why: {
        id: 'Limit per IP saja tidak adil untuk kantor atau operator seluler yang berbagi satu IP, dan mudah diakali dengan banyak IP.',
        en: 'IP-only limits are unfair to offices or mobile carriers sharing one IP, and easy to dodge with many IPs.',
      },
      how: {
        id: [
          'Gabungkan beberapa lapis: global, per tenant, per user, dan per endpoint.',
          'Ambil IP asli dari header proxy tepercaya saja (X-Forwarded-For dari load balancer sendiri).',
        ],
        en: [
          'Combine layers: global, per tenant, per user, and per endpoint.',
          'Read the real IP only from trusted proxy headers (X-Forwarded-For set by your own load balancer).',
        ],
      },
      scenario: {
        id: 'Aplikasi absensi membatasi 100 request per menit per IP. Di pagi hari, 500 karyawan di satu kantor keluar lewat satu IP publik, sehingga sebagian besar gagal absen. Limit per user untuk request yang sudah login menyelesaikan masalah ini, sementara limit per IP tetap dipakai untuk halaman login.',
        en: 'An attendance app limited 100 requests per minute per IP. In the morning, 500 employees in one office shared a single public IP, so most of them failed to check in. Per-user limits for logged-in requests fix this, while per-IP limits still guard the login page.',
      },
      references: [
        { label: 'OWASP API Security Top 10 2023 — API4: Unrestricted Resource Consumption', url: 'https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/' },
        { label: 'MDN — X-Forwarded-For', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For' },
      ],
      tags: ['rate limit key', 'ip', 'api key', 'tenant'],
    },
    {
      id: 'rl-headers-429',
      priority: 'must',
      title: { id: 'Balas 429 dengan header yang informatif', en: 'Return 429 with informative headers' },
      summary: {
        id: 'Sertakan Retry-After dan sisa kuota supaya client tahu kapan boleh mencoba lagi.',
        en: 'Include Retry-After and remaining quota so clients know when to try again.',
      },
      why: {
        id: 'Tanpa informasi, client cenderung langsung retry terus-menerus dan memperparah beban.',
        en: 'Without guidance, clients tend to retry immediately and make the load worse.',
      },
      how: {
        id: [
          'Selalu kirim Retry-After (detik). Header ini sudah standar HTTP dan dipahami banyak client.',
          'Untuk info kuota, ikuti draft IETF terbaru (RateLimit-Policy dan RateLimit). Banyak API masih memakai X-RateLimit-*, jadi pilih satu format dan dokumentasikan.',
          'Client wajib menghormati Retry-After dan memakai backoff.',
        ],
        en: [
          'Always send Retry-After (seconds). It is standard HTTP and widely understood by clients.',
          'For quota info, follow the latest IETF draft (RateLimit-Policy and RateLimit). Many APIs still use X-RateLimit-*, so pick one format and document it.',
          'Clients must honor Retry-After and use backoff.',
        ],
      },
      example: {
        lang: 'http',
        caption: { id: 'Format header RateLimit masih draft IETF', en: 'The RateLimit header format is still an IETF draft' },
        code: `HTTP/1.1 429 Too Many Requests
Retry-After: 30
RateLimit-Policy: "default";q=100;w=60
RateLimit: "default";r=0;t=30`,
      },
      scenario: {
        id: 'Aplikasi mobile menerima 429 tanpa Retry-After lalu langsung retry setiap 100 ms. Saat 50.000 HP melakukan hal yang sama, beban API justru naik berlipat-lipat. Dengan Retry-After: 30 dan client yang mematuhinya, permintaan menyebar dan server sempat pulih.',
        en: 'A mobile app got 429s without Retry-After and retried every 100 ms. With 50,000 phones doing the same thing, API load multiplied instead of dropping. With Retry-After: 30 and clients that honor it, requests spread out and the server gets time to recover.',
      },
      references: [
        { label: 'IETF draft — RateLimit header fields for HTTP', url: 'https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/' },
        { label: 'RFC 6585 — Additional HTTP Status Codes (429)', url: 'https://www.rfc-editor.org/rfc/rfc6585' },
      ],
      tags: ['429', 'retry-after', 'headers'],
    },
    {
      id: 'rl-distributed',
      priority: 'should',
      title: { id: 'Rate limit terdistribusi', en: 'Distributed rate limiting' },
      summary: {
        id: 'Kalau ada banyak instance server, simpan counter di tempat bersama seperti Redis.',
        en: 'With many server instances, keep counters in a shared store such as Redis.',
      },
      why: {
        id: 'Counter di memori tiap instance membuat batas efektif berlipat sesuai jumlah instance.',
        en: 'In-memory counters per instance multiply the effective limit by the number of instances.',
      },
      how: {
        id: [
          'Pakai operasi atomik (Lua script atau INCR + EXPIRE) di Redis.',
          'Tentukan perilaku saat Redis mati: fail-open untuk endpoint umum, fail-closed untuk login/OTP.',
        ],
        en: [
          'Use atomic operations (Lua scripts or INCR + EXPIRE) in Redis.',
          'Decide what happens when Redis is down: fail open for general endpoints, fail closed for login/OTP.',
        ],
      },
      scenario: {
        id: 'Endpoint login dibatasi 10 percobaan per menit, tapi counter-nya disimpan di memori tiap instance. Dengan 12 instance di belakang load balancer, penyerang bisa mencoba sekitar 120 password per menit untuk satu akun. Counter atomik di Redis membuat batasnya benar-benar 10 untuk semua instance.',
        en: 'The login endpoint was limited to 10 attempts per minute, but the counter lived in each instance\'s memory. With 12 instances behind the load balancer, an attacker could try about 120 passwords a minute against one account. An atomic counter in Redis makes the limit truly 10 across all instances.',
      },
      references: [
        { label: 'Redis Docs — INCR (rate limiter pattern)', url: 'https://redis.io/docs/latest/commands/incr/' },
      ],
      tags: ['redis', 'distributed', 'atomic', 'lua'],
    },
    {
      id: 'rl-expensive-endpoints',
      priority: 'should',
      title: { id: 'Limit lebih ketat untuk endpoint mahal', en: 'Stricter limits for expensive endpoints' },
      summary: {
        id: 'Ekspor, laporan, search, upload, dan panggilan AI diberi batas terpisah yang lebih rendah.',
        en: 'Exports, reports, search, uploads, and AI calls get separate, lower limits.',
      },
      why: {
        id: 'Satu request ekspor bisa semahal ribuan request biasa. Limit yang sama rata membuatnya mudah dipakai untuk membebani server.',
        en: 'One export can cost as much as thousands of normal requests. A flat limit makes it easy to overload the server.',
      },
      how: {
        id: ['Pakai bobot (cost) per endpoint, bukan hanya hitungan request.', 'Pindahkan pekerjaan berat ke background job dan batasi job paralel per user.'],
        en: ['Use a cost weight per endpoint, not just request counts.', 'Move heavy work to background jobs and cap concurrent jobs per user.'],
      },
      scenario: {
        id: 'Sebuah aplikasi akuntansi memberi limit yang sama, 600 request per menit, untuk semua endpoint. Satu user menjalankan skrip yang memanggil ekspor laporan tahunan 50 kali, database penuh query berat, dan aplikasi melambat untuk semua klien. Limit berbobot, misalnya ekspor dihitung 100 poin, mencegah hal ini.',
        en: 'An accounting app gave every endpoint the same limit of 600 requests per minute. One user ran a script that called the annual report export 50 times, the database filled with heavy queries, and the app slowed down for every customer. Weighted limits, e.g. counting an export as 100 points, prevent this.',
      },
      references: [
        { label: 'OWASP API Security Top 10 2023 — API4: Unrestricted Resource Consumption', url: 'https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/' },
        { label: 'GitHub Docs — Rate limits and query limits for the GraphQL API', url: 'https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api' },
      ],
      tags: ['cost', 'export', 'search', 'weighted'],
    },
    {
      id: 'rl-quota-plans',
      priority: 'nice',
      title: { id: 'Kuota per paket langganan', en: 'Quotas per subscription plan' },
      summary: {
        id: 'Bedakan kuota harian/bulanan untuk paket free, pro, dan enterprise.',
        en: 'Differentiate daily/monthly quotas for free, pro, and enterprise plans.',
      },
      why: {
        id: 'Rate limit menjaga stabilitas per detik; kuota menjaga biaya dan model bisnis per bulan.',
        en: 'Rate limits protect stability per second; quotas protect cost and the business model per month.',
      },
      how: {
        id: ['Simpan pemakaian per periode dan tampilkan di dashboard user.', 'Kirim peringatan saat pemakaian mencapai 80% kuota.'],
        en: ['Track usage per period and show it in the user dashboard.', 'Warn users when usage reaches 80% of the quota.'],
      },
      scenario: {
        id: 'Sebuah layanan API cek ongkir hanya punya rate limit per detik. Satu user paket gratis memanggil API terus-menerus dengan laju di bawah limit, menghabiskan jutaan request sebulan, dan biaya ke penyedia data membengkak. Kuota bulanan per paket membuat user itu berhenti di batas paket gratis atau upgrade.',
        en: 'A shipping-rate API only had per-second rate limits. One free-plan user called it nonstop at a pace just under the limit, burning millions of requests a month and inflating the data provider bill. A monthly quota per plan makes that user stop at the free tier\'s cap or upgrade.',
      },
      references: [
        { label: 'Google Cloud — Quotas overview', url: 'https://cloud.google.com/docs/quotas/overview' },
      ],
      tags: ['quota', 'billing', 'plan', 'usage'],
    },
    {
      id: 'rl-bot-protection',
      priority: 'should',
      title: { id: 'Proteksi bot dan scraping', en: 'Bot and scraping protection' },
      summary: {
        id: 'Deteksi pola tidak wajar dan tambahkan tantangan (CAPTCHA, proof-of-work) di titik rawan.',
        en: 'Detect unusual patterns and add challenges (CAPTCHA, proof-of-work) at sensitive points.',
      },
      why: {
        id: 'Bot dipakai untuk membuat akun palsu, menimbun stok promo, atau menyalin seluruh katalog.',
        en: 'Bots are used to create fake accounts, hoard promo stock, or copy entire catalogs.',
      },
      how: {
        id: [
          'Pasang tantangan di registrasi, checkout promo, dan form publik.',
          'Pakai WAF/bot management dari CDN.',
          'Pantau rasio sukses dan pola user agent atau ASN yang mencurigakan.',
        ],
        en: [
          'Add challenges to sign-up, promo checkout, and public forms.',
          'Use WAF/bot management from your CDN.',
          'Monitor success ratios and suspicious user agent or ASN patterns.',
        ],
      },
      scenario: {
        id: 'Saat flash sale voucher Rp1, bot membuat ribuan akun baru dalam satu jam dan memborong hampir semua voucher sebelum pembeli asli sempat membuka halaman. Tantangan di registrasi dan checkout promo, ditambah pemantauan pola ASN, membuat voucher kembali sampai ke manusia.',
        en: 'During a Rp1 voucher flash sale, bots created thousands of new accounts in an hour and grabbed almost every voucher before real shoppers could open the page. Challenges at sign-up and promo checkout, plus monitoring ASN patterns, get the vouchers back to humans.',
      },
      references: [
        { label: 'OWASP — Automated Threats to Web Applications', url: 'https://owasp.org/www-project-automated-threats-to-web-applications/' },
      ],
      tags: ['bot', 'scraping', 'captcha', 'waf'],
    },
  ],
};

import type { Module } from '../types';

export const caching: Module = {
  id: 'caching',
  code: 'CA',
  name: { id: 'Caching', en: 'Caching' },
  description: {
    id: 'Mempercepat respons dan mengurangi beban dengan menyimpan hasil yang sering dipakai, tanpa menyajikan data yang salah.',
    en: 'Speeding up responses and cutting load by storing frequently used results, without serving wrong data.',
  },
  diagram: {
    title: { id: 'Pola cache-aside', en: 'Cache-aside pattern' },
    rows: [
      [{ id: 'app', label: { id: 'Aplikasi minta data', en: 'App requests data' } }],
      [{ id: 'q', label: { id: 'Ada di cache?', en: 'In cache?' }, tone: 'accent' }],
      [
        { id: 'hit', label: { id: 'Cache hit', en: 'Cache hit' }, sub: { id: 'langsung balas', en: 'return immediately' }, tone: 'success' },
        { id: 'miss', label: { id: 'Cache miss', en: 'Cache miss' }, sub: { id: 'baca database', en: 'read database' }, tone: 'warning' },
      ],
      [{ id: 'set', label: { id: 'Simpan ke cache + TTL', en: 'Store in cache + TTL' }, tone: 'primary' }],
    ],
    edges: [
      { from: 'app', to: 'q' },
      { from: 'q', to: 'hit', label: { id: 'ya', en: 'yes' } },
      { from: 'q', to: 'miss', label: { id: 'tidak', en: 'no' } },
      { from: 'miss', to: 'set' },
    ],
  },
  practices: [
    {
      id: 'cache-aside',
      priority: 'should',
      title: { id: 'Mulai dari pola cache-aside', en: 'Start with cache-aside' },
      summary: {
        id: 'Aplikasi membaca cache dulu; kalau tidak ada, ambil dari database lalu simpan ke cache.',
        en: 'The app reads the cache first; on a miss it reads the database and fills the cache.',
      },
      why: {
        id: 'Polanya sederhana, dan kalau cache mati aplikasi tetap jalan (hanya lebih lambat).',
        en: 'It is simple, and if the cache goes down the app still works (just slower).',
      },
      how: {
        id: [
          'Cache hanya data yang sering dibaca dan jarang berubah.',
          'Saat data diubah, hapus key cache-nya (invalidate), jangan coba meng-update isinya.',
        ],
        en: [
          'Only cache data that is read often and changes rarely.',
          'On writes, delete the cache key (invalidate) instead of trying to update it.',
        ],
      },
      example: {
        lang: 'ts',
        code: `async function getProduct(id: string) {
  const cached = await redis.get(\`product:v2:\${id}\`);
  if (cached) return JSON.parse(cached);
  const product = await db.products.find(id);
  await redis.set(\`product:v2:\${id}\`, JSON.stringify(product), 'EX', 300);
  return product;
}`,
      },
      scenario: {
        id: 'Halaman detail produk di toko online membaca 6 tabel setiap dibuka, dan database mulai kewalahan di 2.000 request per detik saat kampanye 11.11. Dengan cache-aside dan TTL 5 menit, 95% request dilayani dari Redis dan beban database turun drastis. Saat Redis sempat restart, halaman tetap terbuka, hanya lebih lambat beberapa detik.',
        en: 'An online store\'s product detail page read 6 tables on every view, and the database struggled at 2,000 requests per second during an 11.11 campaign. With cache-aside and a 5-minute TTL, 95% of requests were served from Redis and database load dropped sharply. When Redis briefly restarted, pages still loaded, just a few seconds slower.',
      },
      references: [
        { label: 'Microsoft Azure Architecture Center — Cache-Aside pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside' },
        { label: 'AWS Whitepaper — Database Caching Strategies Using Redis', url: 'https://docs.aws.amazon.com/whitepapers/latest/database-caching-strategies-using-redis/caching-patterns.html' },
      ],
      tags: ['cache-aside', 'redis', 'pattern'],
    },
    {
      id: 'cache-ttl-jitter',
      priority: 'must',
      title: { id: 'Selalu pakai TTL, tambahkan jitter', en: 'Always set a TTL, add jitter' },
      summary: {
        id: 'Setiap key punya masa kedaluwarsa, dan TTL diberi sedikit variasi acak.',
        en: 'Every key expires, and TTLs get a little random variation.',
      },
      why: {
        id: 'Tanpa TTL, data basi bisa bertahan selamanya kalau invalidasi gagal. Tanpa jitter, ribuan key kedaluwarsa bersamaan dan database langsung dibanjiri request.',
        en: 'Without a TTL, stale data can live forever if invalidation fails. Without jitter, thousands of keys expire together and flood the database.',
      },
      how: {
        id: ['Contoh: TTL 300 detik ± 10% acak.', 'Sesuaikan TTL dengan seberapa basi data yang masih bisa diterima bisnis.'],
        en: ['Example: TTL 300 seconds ± 10% random.', 'Match TTLs to how stale the business can tolerate the data being.'],
      },
      scenario: {
        id: 'Aplikasi berita mengisi ulang cache 50.000 artikel tepat pukul 06.00 dengan TTL 1 jam yang sama persis. Setiap jam pas, semua key kedaluwarsa bersamaan dan database menerima lonjakan query yang membuat halaman lambat selama 2 menit. Menambahkan jitter ±10% menyebar waktu kedaluwarsa sehingga lonjakan itu hilang.',
        en: 'A news app refilled the cache for 50,000 articles at exactly 06:00 with the very same 1-hour TTL. Every hour on the hour, all keys expired together and the database got a burst of queries that made pages slow for 2 minutes. Adding ±10% jitter spread out the expiry times and the spike disappeared.',
      },
      references: [
        { label: 'Redis — EXPIRE command', url: 'https://redis.io/docs/latest/commands/expire/' },
        { label: 'AWS — Caching Best Practices', url: 'https://aws.amazon.com/caching/best-practices/' },
      ],
      tags: ['ttl', 'jitter', 'expiry'],
    },
    {
      id: 'cache-stampede',
      priority: 'should',
      title: { id: 'Cegah cache stampede', en: 'Prevent cache stampedes' },
      summary: {
        id: 'Saat key populer kedaluwarsa, pastikan hanya satu request yang membangun ulang nilainya.',
        en: 'When a hot key expires, make sure only one request rebuilds it.',
      },
      why: {
        id: 'Kalau 5.000 request bersamaan mengalami cache miss untuk key yang sama, semuanya menghantam database sekaligus.',
        en: 'If 5,000 concurrent requests miss the same key, they all hit the database at once.',
      },
      how: {
        id: [
          'Pakai lock (SET NX) atau request coalescing (singleflight).',
          'Atau refresh lebih awal di background sebelum TTL habis.',
          'Sajikan nilai lama sebentar (stale-while-revalidate) sambil memperbarui.',
        ],
        en: [
          'Use a lock (SET NX) or request coalescing (singleflight).',
          'Or refresh early in the background before the TTL ends.',
          'Serve the stale value briefly (stale-while-revalidate) while refreshing.',
        ],
      },
      diagram: {
        title: { id: 'Singleflight saat cache miss', en: 'Singleflight on a cache miss' },
        rows: [
          [{ id: 'm', label: { id: '1.000 request, cache miss', en: '1,000 requests miss' } }],
          [{ id: 'l', label: { id: 'Dapat lock?', en: 'Got the lock?' }, tone: 'accent' }],
          [
            { id: 'one', label: { id: '1 request baca DB', en: '1 request reads DB' }, sub: { id: 'lalu isi cache', en: 'then fills cache' }, tone: 'primary' },
            { id: 'wait', label: { id: '999 request menunggu', en: '999 requests wait' }, sub: { id: 'pakai hasil yang sama', en: 'reuse the result' }, tone: 'success' },
          ],
        ],
        edges: [
          { from: 'm', to: 'l' },
          { from: 'l', to: 'one', label: { id: 'ya', en: 'yes' } },
          { from: 'l', to: 'wait', label: { id: 'tidak', en: 'no' } },
        ],
      },
      scenario: {
        id: 'Key cache "banner_promo_beranda" di sebuah marketplace kedaluwarsa saat 8.000 user sedang membuka beranda. Semua request mengalami cache miss bersamaan dan menjalankan query berat yang sama, sehingga database CPU 100% dan checkout ikut gagal. Dengan singleflight, hanya satu request yang membangun ulang nilainya, dan sisanya memakai hasil yang sama.',
        en: 'A marketplace\'s "homepage_promo_banner" cache key expired while 8,000 users were on the homepage. Every request missed at once and ran the same heavy query, pushing database CPU to 100% and making checkout fail too. With singleflight, only one request rebuilds the value and the rest reuse its result.',
      },
      references: [
        { label: 'Go — golang.org/x/sync/singleflight', url: 'https://pkg.go.dev/golang.org/x/sync/singleflight' },
        { label: 'RFC 5861 — HTTP Cache-Control Extensions for Stale Content', url: 'https://www.rfc-editor.org/rfc/rfc5861' },
      ],
      tags: ['stampede', 'thundering herd', 'singleflight', 'lock'],
    },
    {
      id: 'cache-no-personal-shared',
      priority: 'must',
      title: { id: 'Jangan simpan data pribadi di cache bersama', en: "Don't put personal data in shared caches" },
      summary: {
        id: 'Respons yang berisi data user tidak boleh di-cache di CDN atau dengan key yang tidak menyertakan user/tenant.',
        en: 'Responses with user data must not be cached at the CDN or under keys without the user/tenant.',
      },
      why: {
        id: 'Key cache yang salah bisa membuat user A melihat data user B. Insiden seperti ini sudah sering terjadi di aplikasi besar.',
        en: "A wrong cache key can show user A's data to user B. This has happened at large apps many times.",
      },
      how: {
        id: [
          'Set Cache-Control: private, no-store untuk respons yang dipersonalisasi.',
          'Sertakan tenant_id/user_id di key cache untuk data per user.',
        ],
        en: [
          'Send Cache-Control: private, no-store on personalized responses.',
          'Include tenant_id/user_id in cache keys for per-user data.',
        ],
      },
      scenario: {
        id: 'Pada 25 Desember 2015, perubahan konfigurasi caching di Steam (Valve) saat menghadapi serangan DoS membuat halaman akun milik satu user tersaji ke user lain. Menurut Valve, sekitar 34.000 user terdampak, dengan data seperti alamat email dan riwayat pembelian sempat terlihat orang lain. Cache-Control: private, no-store pada halaman yang dipersonalisasi mencegah CDN menyimpan dan membagikan halaman seperti itu.',
        en: 'On 25 December 2015, a caching configuration change at Steam (Valve) made during a DoS attack caused one user\'s account pages to be served to other users. According to Valve, about 34,000 users were affected, with data such as email addresses and purchase history briefly visible to others. Cache-Control: private, no-store on personalized pages stops a CDN from storing and sharing pages like that.',
      },
      references: [
        { label: 'MDN — Cache-Control', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control' },
        { label: 'RFC 9111 — HTTP Caching', url: 'https://www.rfc-editor.org/rfc/rfc9111' },
      ],
      tags: ['privacy', 'cdn', 'cache key', 'cache-control'],
    },
    {
      id: 'cache-key-versioning',
      priority: 'should',
      title: { id: 'Versi di key cache', en: 'Version your cache keys' },
      summary: {
        id: 'Sertakan versi format data di key, misalnya product:v2:123.',
        en: 'Include a data format version in the key, e.g. product:v2:123.',
      },
      why: {
        id: 'Saat struktur data berubah, kode baru bisa crash karena membaca cache berformat lama.',
        en: 'When the data shape changes, new code can crash reading old-format cache entries.',
      },
      how: {
        id: ['Naikkan versi key setiap kali bentuk objek yang di-cache berubah.', 'Biarkan key lama hilang sendiri lewat TTL.'],
        en: ['Bump the key version whenever the cached object shape changes.', 'Let old keys expire naturally through TTL.'],
      },
      scenario: {
        id: 'Tim toko online mengubah field "price" di objek produk dari angka menjadi objek {amount, currency}. Setelah deploy, kode baru membaca cache lama berformat angka dan halaman produk error selama 5 menit sampai cache habis. Mengganti key dari product:v1 ke product:v2 membuat kode baru selalu membaca cache yang formatnya cocok.',
        en: 'An online store team changed the product "price" field from a number to an {amount, currency} object. After deploy, the new code read old number-format cache entries and product pages errored for 5 minutes until the cache expired. Switching the key from product:v1 to product:v2 makes new code always read cache in a matching format.',
      },
      references: [
        { label: 'Redis — Keys and values', url: 'https://redis.io/docs/latest/develop/use/keyspace/' },
      ],
      tags: ['cache key', 'versioning', 'deploy'],
    },
    {
      id: 'cache-http-headers',
      priority: 'should',
      title: { id: 'Manfaatkan HTTP caching dan ETag', en: 'Use HTTP caching and ETags' },
      summary: {
        id: 'Atur Cache-Control untuk aset statis dan pakai ETag untuk respons API yang jarang berubah.',
        en: 'Set Cache-Control on static assets and use ETags for rarely changing API responses.',
      },
      why: {
        id: 'Cache di browser dan CDN adalah cache paling murah karena request tidak pernah sampai ke server.',
        en: 'Browser and CDN caches are the cheapest because the request never reaches your server.',
      },
      how: {
        id: [
          'Aset dengan hash di nama file: Cache-Control: public, max-age=31536000, immutable.',
          'API: kirim ETag, lalu balas 304 Not Modified saat If-None-Match cocok.',
        ],
        en: [
          'Hashed asset filenames: Cache-Control: public, max-age=31536000, immutable.',
          'APIs: send an ETag and reply 304 Not Modified when If-None-Match matches.',
        ],
      },
      scenario: {
        id: 'Sebuah SPA membundel JavaScript 1,5 MB tanpa header cache, sehingga setiap kunjungan mengunduh ulang semuanya dan tagihan bandwidth CDN membengkak. Dengan nama file ber-hash dan Cache-Control: public, max-age=31536000, immutable, kunjungan berulang hampir tidak mengunduh apa pun. API katalog dengan ETag cukup membalas 304 tanpa body saat data tidak berubah.',
        en: 'A SPA shipped a 1.5 MB JavaScript bundle with no cache headers, so every visit downloaded it all again and the CDN bandwidth bill ballooned. With hashed file names and Cache-Control: public, max-age=31536000, immutable, repeat visits download almost nothing. A catalog API with ETags simply replies 304 with no body when nothing changed.',
      },
      references: [
        { label: 'web.dev — Prevent unnecessary network requests with the HTTP Cache', url: 'https://web.dev/articles/http-cache' },
        { label: 'RFC 9111 — HTTP Caching', url: 'https://www.rfc-editor.org/rfc/rfc9111' },
      ],
      tags: ['http cache', 'etag', 'cdn', 'cache-control'],
    },
    {
      id: 'cache-measure',
      priority: 'nice',
      title: { id: 'Ukur hit rate dan ukuran cache', en: 'Measure hit rate and cache size' },
      summary: {
        id: 'Pantau hit ratio, eviction, dan pemakaian memori cache.',
        en: 'Monitor hit ratio, evictions, and cache memory usage.',
      },
      why: {
        id: 'Cache dengan hit rate rendah hanya menambah kompleksitas tanpa manfaat.',
        en: 'A cache with a low hit rate only adds complexity without benefit.',
      },
      how: {
        id: ['Targetkan hit ratio sesuai kasus (misalnya di atas 80%).', 'Atur kebijakan eviction (misalnya allkeys-lru) dan alert saat memori hampir penuh.'],
        en: ['Set a target hit ratio per use case (e.g. above 80%).', 'Configure an eviction policy (e.g. allkeys-lru) and alert when memory is nearly full.'],
      },
      scenario: {
        id: 'Tim aplikasi kupon menambahkan Redis untuk cache hasil pencarian, tapi karena kata kunci pencarian sangat beragam, hit rate-nya hanya 4%. Selama berbulan-bulan cache itu menambah latency dan biaya tanpa manfaat, dan memori penuh memicu eviction acak. Memantau hit ratio sejak hari pertama akan menunjukkan bahwa cache sebaiknya dipindah ke data yang lebih sering dibaca ulang.',
        en: 'A coupon app team added Redis to cache search results, but since search keywords varied so much, the hit rate was only 4%. For months the cache added latency and cost with no benefit, and full memory triggered random evictions. Monitoring hit ratio from day one would have shown the cache belonged on data that is read again more often.',
      },
      references: [
        { label: 'Redis — Key eviction', url: 'https://redis.io/docs/latest/develop/reference/eviction/' },
        { label: 'Redis — INFO command', url: 'https://redis.io/docs/latest/commands/info/' },
      ],
      tags: ['hit rate', 'metrics', 'eviction', 'redis'],
    },
  ],
};

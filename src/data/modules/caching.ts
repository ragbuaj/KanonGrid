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
      tags: ['hit rate', 'metrics', 'eviction', 'redis'],
    },
  ],
};

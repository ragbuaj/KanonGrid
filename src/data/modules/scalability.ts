import type { Module } from '../types';

export const scalability: Module = {
  id: 'scalability',
  code: 'SC',
  name: { id: 'Scalability', en: 'Scalability' },
  description: {
    id: 'Merancang sistem yang bisa menangani lebih banyak user dan data dengan menambah sumber daya, bukan menulis ulang.',
    en: 'Designing systems that handle more users and data by adding resources, not rewriting.',
  },
  diagram: {
    title: { id: 'Arsitektur yang bisa di-scale horizontal', en: 'A horizontally scalable architecture' },
    rows: [
      [{ id: 'cdn', label: { id: 'CDN', en: 'CDN' }, sub: { id: 'aset statis', en: 'static assets' }, tone: 'neutral' }],
      [{ id: 'lb', label: { id: 'Load balancer', en: 'Load balancer' }, sub: { id: 'health check', en: 'health checks' }, tone: 'warning' }],
      [
        { id: 'a1', label: { id: 'App #1', en: 'App #1' }, sub: { id: 'stateless', en: 'stateless' }, tone: 'primary' },
        { id: 'a2', label: { id: 'App #2', en: 'App #2' }, sub: { id: 'stateless', en: 'stateless' }, tone: 'primary' },
        { id: 'a3', label: { id: 'App #N', en: 'App #N' }, sub: { id: 'stateless', en: 'stateless' }, tone: 'primary' },
      ],
      [
        { id: 'cache', label: { id: 'Cache', en: 'Cache' }, tone: 'accent' },
        { id: 'q', label: { id: 'Queue', en: 'Queue' }, tone: 'accent' },
      ],
      [
        { id: 'rep', label: { id: 'Read replica', en: 'Read replica' }, sub: { id: 'baca', en: 'reads' }, tone: 'success' },
        { id: 'pri', label: { id: 'DB primary', en: 'DB primary' }, sub: { id: 'tulis', en: 'writes' }, tone: 'success' },
      ],
    ],
    edges: [
      { from: 'cdn', to: 'lb' },
      { from: 'lb', to: 'a1' },
      { from: 'lb', to: 'a2' },
      { from: 'lb', to: 'a3' },
      { from: 'a2', to: 'cache' },
      { from: 'a2', to: 'q' },
      { from: 'cache', to: 'rep', label: { id: 'miss', en: 'miss' } },
      { from: 'q', to: 'pri', label: { id: 'worker', en: 'worker' } },
    ],
  },
  practices: [
    {
      id: 'scale-stateless',
      priority: 'must',
      title: { id: 'Buat service stateless', en: 'Make services stateless' },
      summary: {
        id: 'Simpan sesi, upload, dan state lain di luar instance (Redis, database, object storage).',
        en: 'Keep sessions, uploads, and other state outside the instance (Redis, database, object storage).',
      },
      why: {
        id: 'Instance stateless bisa ditambah, dihapus, atau diganti kapan saja tanpa user kehilangan data atau ter-logout.',
        en: 'Stateless instances can be added, removed, or replaced anytime without users losing data or getting logged out.',
      },
      how: {
        id: [
          'Jangan simpan file upload di disk lokal server.',
          'Jangan andalkan sticky session; simpan sesi di store bersama.',
          'Konfigurasi lewat environment variable, bukan file yang diubah manual di server.',
        ],
        en: [
          "Don't store uploads on the server's local disk.",
          "Don't rely on sticky sessions; keep sessions in a shared store.",
          'Configure via environment variables, not files edited by hand on the server.',
        ],
      },
      tags: ['stateless', 'horizontal scaling', '12 factor'],
      references: [{ label: 'The Twelve-Factor App', url: 'https://12factor.net/' }],
    },
    {
      id: 'scale-horizontal-autoscale',
      priority: 'should',
      title: { id: 'Horizontal scaling dengan autoscaling', en: 'Horizontal scaling with autoscaling' },
      summary: {
        id: 'Tambah jumlah instance berdasarkan metrik seperti CPU, latency, atau panjang antrian.',
        en: 'Add instances based on metrics like CPU, latency, or queue length.',
      },
      why: {
        id: 'Menambah mesin lebih fleksibel dan tahan gangguan dibanding terus memperbesar satu mesin.',
        en: 'Adding machines is more flexible and fault tolerant than growing one machine forever.',
      },
      how: {
        id: [
          'Set jumlah minimum instance ≥ 2 supaya tidak ada single point of failure.',
          'Untuk worker, scale berdasarkan panjang antrian, bukan CPU.',
          'Pastikan waktu startup cepat supaya scaling sempat menolong saat lonjakan.',
        ],
        en: [
          'Keep at least 2 instances so there is no single point of failure.',
          'Scale workers on queue length, not CPU.',
          'Keep startup time short so scaling helps in time during spikes.',
        ],
      },
      tags: ['autoscaling', 'hpa', 'horizontal', 'kubernetes'],
    },
    {
      id: 'scale-async-heavy-work',
      priority: 'must',
      title: { id: 'Pindahkan pekerjaan berat ke background', en: 'Move heavy work to the background' },
      summary: {
        id: 'Kirim email, generate PDF, resize gambar, dan proses lambat lain lewat queue.',
        en: 'Send emails, generate PDFs, resize images, and other slow work through a queue.',
      },
      why: {
        id: 'Request yang menunggu proses lambat menahan koneksi dan thread, sehingga kapasitas server cepat habis.',
        en: 'Requests waiting on slow work hold connections and threads, quickly exhausting server capacity.',
      },
      how: {
        id: ['Balas 202 Accepted dengan ID job, lalu client cek status atau terima webhook.', 'Lihat modul Messaging dan Background Jobs untuk detailnya.'],
        en: ['Return 202 Accepted with a job ID; the client polls status or receives a webhook.', 'See the Messaging and Background Jobs modules for details.'],
      },
      tags: ['async', 'queue', '202 accepted', 'worker'],
    },
    {
      id: 'scale-read-replicas',
      priority: 'should',
      title: { id: 'Read replica untuk beban baca', en: 'Read replicas for read-heavy load' },
      summary: {
        id: 'Arahkan query baca yang berat (laporan, listing) ke replica, tulis tetap ke primary.',
        en: 'Send heavy reads (reports, listings) to replicas while writes stay on the primary.',
      },
      why: {
        id: 'Kebanyakan aplikasi jauh lebih banyak membaca daripada menulis. Replica mengurangi beban primary tanpa mengubah skema.',
        en: 'Most apps read far more than they write. Replicas offload the primary without schema changes.',
      },
      how: {
        id: [
          'Ingat ada replication lag: data yang baru ditulis mungkin belum terlihat di replica.',
          'Untuk "baca setelah tulis" milik user sendiri, baca dari primary.',
        ],
        en: [
          'Remember replication lag: freshly written data may not be on the replica yet.',
          "For read-your-own-writes, read from the primary.",
        ],
      },
      tags: ['read replica', 'replication lag', 'database scaling'],
    },
    {
      id: 'scale-partitioning',
      priority: 'nice',
      title: { id: 'Partisi/sharding saat benar-benar perlu', en: 'Partition or shard only when truly needed' },
      summary: {
        id: 'Coba index, cache, replica, dan partisi tabel dulu sebelum sharding antar database.',
        en: 'Try indexes, caching, replicas, and table partitioning before sharding across databases.',
      },
      why: {
        id: 'Sharding menambah kompleksitas besar: query lintas shard, transaksi terdistribusi, dan rebalancing.',
        en: 'Sharding adds major complexity: cross-shard queries, distributed transactions, and rebalancing.',
      },
      how: {
        id: ['Pilih shard key yang meratakan beban, misalnya tenant_id.', 'Hindari key yang membuat hotspot, misalnya tanggal hari ini.'],
        en: ['Pick a shard key that spreads load, such as tenant_id.', "Avoid keys that create hotspots, like today's date."],
      },
      tags: ['sharding', 'partitioning', 'shard key', 'hotspot'],
    },
    {
      id: 'scale-cdn',
      priority: 'should',
      title: { id: 'Sajikan aset statis lewat CDN', en: 'Serve static assets via a CDN' },
      summary: {
        id: 'Gambar, JS, CSS, dan file publik dikirim dari CDN yang dekat dengan user.',
        en: 'Images, JS, CSS, and public files are served from a CDN close to users.',
      },
      why: {
        id: 'Mengurangi latency untuk user di daerah jauh dan memangkas beban server aplikasi.',
        en: 'Cuts latency for distant users and offloads your application servers.',
      },
      how: {
        id: ['Pakai nama file ber-hash supaya bisa di-cache lama.', 'Kompres gambar dan pakai format modern (WebP/AVIF).'],
        en: ['Use hashed filenames so assets can be cached for a long time.', 'Compress images and use modern formats (WebP/AVIF).'],
      },
      tags: ['cdn', 'static assets', 'latency'],
    },
    {
      id: 'scale-load-test',
      priority: 'should',
      title: { id: 'Capacity planning dan load test', en: 'Capacity planning and load testing' },
      summary: {
        id: 'Ketahui batas sistem sebelum user yang menemukannya, misalnya menjelang promo besar.',
        en: 'Know your limits before users find them, e.g. ahead of a big promotion.',
      },
      why: {
        id: 'Bottleneck sering muncul di tempat yang tidak terduga, seperti connection pool, lock database, atau API pihak ketiga.',
        en: 'Bottlenecks often appear in unexpected places, like connection pools, database locks, or third-party APIs.',
      },
      how: {
        id: [
          'Pakai k6, Gatling, atau Locust dengan skenario yang mirip trafik nyata.',
          'Uji di lingkungan yang mirip production, lalu catat throughput dan p95/p99 latency.',
        ],
        en: [
          'Use k6, Gatling, or Locust with scenarios that resemble real traffic.',
          'Test in a production-like environment and record throughput and p95/p99 latency.',
        ],
      },
      tags: ['load test', 'k6', 'capacity planning', 'p99'],
    },
    {
      id: 'scale-backpressure',
      priority: 'should',
      title: { id: 'Terapkan backpressure dan load shedding', en: 'Apply backpressure and load shedding' },
      summary: {
        id: 'Saat kewalahan, tolak sebagian request dengan cepat daripada semua request jadi lambat.',
        en: 'When overloaded, reject some requests quickly instead of making every request slow.',
      },
      why: {
        id: 'Antrian tanpa batas membuat latency membengkak sampai semua request timeout, termasuk yang penting.',
        en: 'Unbounded queues grow latency until every request times out, including important ones.',
      },
      how: {
        id: [
          'Batasi jumlah request yang diproses bersamaan dan panjang antrian.',
          'Prioritaskan trafik penting (checkout) dibanding yang bisa ditunda (rekomendasi).',
        ],
        en: [
          'Cap concurrent in-flight requests and queue length.',
          'Prioritize critical traffic (checkout) over deferrable traffic (recommendations).',
        ],
      },
      tags: ['backpressure', 'load shedding', 'overload', 'concurrency limit'],
    },
  ],
};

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
      scenario: {
        id: 'Toko online menyimpan sesi login di memori server. Saat autoscaler mematikan satu dari tiga instance pada malam hari, sepertiga user tiba-tiba ter-logout dan keranjangnya kosong. Dengan sesi di Redis, instance bisa datang dan pergi tanpa disadari user.',
        en: 'An online store kept login sessions in server memory. When the autoscaler removed one of three instances at night, a third of users were suddenly logged out with empty carts. With sessions in Redis, instances can come and go without users noticing.',
      },
      references: [
        { label: 'The Twelve-Factor App', url: 'https://12factor.net/' },
        { label: 'The Twelve-Factor App — VI. Processes', url: 'https://12factor.net/processes' },
      ],
      tags: ['stateless', 'horizontal scaling', '12 factor'],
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
      scenario: {
        id: 'Worker pengolah pesanan di-scale berdasarkan CPU. Saat flash sale, antrian menumpuk sampai 200.000 pesanan, tapi CPU worker hanya 40% karena kebanyakan menunggu API gudang, sehingga autoscaler tidak menambah worker sama sekali. Scaling berdasarkan panjang antrian, misalnya dengan KEDA, langsung menambah worker saat antrian memanjang.',
        en: 'Order workers were scaled on CPU. During a flash sale the queue grew to 200,000 orders, but worker CPU sat at 40% because they mostly waited on the warehouse API, so the autoscaler added no workers at all. Scaling on queue length, e.g. with KEDA, adds workers as soon as the queue grows.',
      },
      references: [
        { label: 'Kubernetes Docs — Horizontal Pod Autoscaling', url: 'https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/' },
        { label: 'KEDA — Kubernetes Event-driven Autoscaling', url: 'https://keda.sh/' },
      ],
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
      scenario: {
        id: 'Aplikasi HR membuat PDF slip gaji untuk 5.000 karyawan di dalam satu request yang butuh 4 menit. Request itu terkena timeout load balancer di menit pertama, admin menekan tombol lagi, dan prosesnya berjalan dua kali. Dengan 202 Accepted dan job di background, admin langsung mendapat ID job dan notifikasi saat selesai.',
        en: 'An HR app generated payslip PDFs for 5,000 employees inside one 4-minute request. The load balancer timed it out after the first minute, the admin clicked again, and the job ran twice. With 202 Accepted and a background job, the admin gets a job ID right away and a notification when it finishes.',
      },
      references: [
        { label: 'Microsoft Azure Architecture Center — Asynchronous Request-Reply pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/async-request-reply' },
      ],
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
      scenario: {
        id: 'Dashboard laporan penjualan sebuah aplikasi kasir menjalankan query agregasi berat di database utama setiap pagi, dan transaksi kasir jadi lambat di jam buka toko. Memindahkan laporan ke read replica menurunkan beban primary. Tapi setelah pemilik toko mengubah harga, halaman edit tetap membaca dari primary supaya harga baru langsung terlihat.',
        en: 'A POS app\'s sales report dashboard ran heavy aggregation queries on the primary database every morning, slowing cashier transactions at opening time. Moving reports to a read replica took load off the primary. But after a store owner changes a price, the edit page still reads from the primary so the new price shows immediately.',
      },
      references: [
        { label: 'AWS — Working with DB instance read replicas (Amazon RDS)', url: 'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html' },
        { label: 'PostgreSQL Docs — Hot Standby', url: 'https://www.postgresql.org/docs/current/hot-standby.html' },
      ],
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
      scenario: {
        id: 'Sebuah startup langsung men-shard database ke 8 server di tahun pertama, padahal datanya baru 50 GB. Setiap laporan lintas tenant harus query ke 8 shard, dan migrasi skema jadi proyek berminggu-minggu. Index yang tepat dan partisi tabel per bulan sebenarnya sudah cukup untuk beberapa tahun ke depan.',
        en: 'A startup sharded its database across 8 servers in year one, with only 50 GB of data. Every cross-tenant report had to query 8 shards, and schema migrations became multi-week projects. The right indexes plus monthly table partitioning would have been enough for years.',
      },
      references: [
        { label: 'PostgreSQL Docs — Table Partitioning', url: 'https://www.postgresql.org/docs/current/ddl-partitioning.html' },
        { label: 'Microsoft Azure Architecture Center — Sharding pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding' },
      ],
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
      scenario: {
        id: 'Server aplikasi di Jakarta melayani gambar produk secara langsung. User di Jayapura menunggu 6 detik untuk membuka katalog, dan sebagian besar bandwidth server habis untuk gambar. Setelah gambar dan JS dipindah ke CDN dengan nama file ber-hash, katalog terbuka jauh lebih cepat dan beban server turun drastis.',
        en: 'An app server in Jakarta served product images directly. Users in Jayapura waited 6 seconds to open the catalog, and most of the server\'s bandwidth went to images. After moving images and JS to a CDN with hashed filenames, the catalog loaded much faster and server load dropped sharply.',
      },
      references: [
        { label: 'web.dev — Prevent unnecessary network requests with the HTTP Cache', url: 'https://web.dev/articles/http-cache' },
      ],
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
      scenario: {
        id: 'Toko online merasa siap menghadapi Harbolnas karena CPU server masih 30% saat diuji 1.000 user. Saat load test 10.000 user, ternyata connection pool database (maksimal 20) habis lebih dulu dan latency p99 naik ke 12 detik. Masalah itu ketemu dua minggu sebelum promo, bukan di hari promo.',
        en: 'An online store felt ready for a national shopping day because server CPU was at 30% with 1,000 test users. A 10,000-user load test showed the database connection pool (max 20) ran out first and p99 latency jumped to 12 seconds. The problem was found two weeks before the sale, not on sale day.',
      },
      references: [
        { label: 'Grafana k6 — Documentation', url: 'https://grafana.com/docs/k6/latest/' },
      ],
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
      scenario: {
        id: 'Saat pengumuman hasil seleksi, portal pendaftaran sekolah menerima 20 kali trafik normal. Tanpa batas antrian, semua request menunggu sampai timeout dan tidak ada satu pun yang berhasil. Dengan load shedding, sebagian user langsung mendapat pesan "coba lagi beberapa menit", sementara sisanya tetap terlayani dengan cepat.',
        en: 'When admission results were announced, a school enrollment portal got 20 times its normal traffic. With no queue limit, every request waited until it timed out and none succeeded. With load shedding, some users immediately see "try again in a few minutes" while the rest are served quickly.',
      },
      references: [
        { label: 'Google SRE Book — Handling Overload', url: 'https://sre.google/sre-book/handling-overload/' },
        { label: 'AWS Builders\' Library — Using load shedding to avoid overload', url: 'https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/' },
      ],
      tags: ['backpressure', 'load shedding', 'overload', 'concurrency limit'],
    },
  ],
};

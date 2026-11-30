import type { Module } from '../types';

export const search: Module = {
  id: 'search',
  code: 'SR',
  name: { id: 'Search', en: 'Search' },
  description: {
    id: 'Pencarian teks yang cepat, relevan, dan tetap menghormati izin akses.',
    en: 'Text search that is fast, relevant, and respects access permissions.',
  },
  diagram: {
    title: { id: 'Sinkronisasi database ke search index', en: 'Syncing the database to a search index' },
    rows: [
      [{ id: 'db', label: { id: 'Database utama', en: 'Primary database' }, sub: { id: 'sumber kebenaran', en: 'source of truth' }, tone: 'primary' }],
      [{ id: 'cdc', label: { id: 'CDC / outbox event', en: 'CDC / outbox event' }, tone: 'accent' }],
      [{ id: 'idx', label: { id: 'Indexer', en: 'Indexer' }, sub: { id: 'ubah ke dokumen', en: 'map to documents' }, tone: 'warning' }],
      [{ id: 'es', label: { id: 'Search engine', en: 'Search engine' }, sub: { id: 'OpenSearch / Meilisearch', en: 'OpenSearch / Meilisearch' }, tone: 'success' }],
    ],
    edges: [
      { from: 'db', to: 'cdc' },
      { from: 'cdc', to: 'idx' },
      { from: 'idx', to: 'es' },
    ],
    caption: {
      id: 'Index search adalah salinan, bukan sumber kebenaran. Ia harus bisa dibangun ulang kapan saja.',
      en: 'The search index is a copy, not the source of truth. It must be rebuildable at any time.',
    },
  },
  practices: [
    {
      id: 'search-right-tool',
      priority: 'should',
      title: { id: 'Pakai search engine saat LIKE tidak cukup', en: 'Use a search engine when LIKE is not enough' },
      summary: {
        id: "Untuk pencarian teks bebas, typo, dan ranking relevansi, pakai full-text search atau search engine, bukan LIKE '%kata%'.",
        en: "For free-text search, typos, and relevance ranking, use full-text search or a search engine, not LIKE '%word%'.",
      },
      why: {
        id: 'LIKE dengan wildcard di depan tidak bisa memakai index B-tree biasa (kecuali kamu menambah index trigram pg_trgm), sehingga lambat di tabel besar dan tetap tidak bisa mengurutkan berdasarkan relevansi.',
        en: "A leading-wildcard LIKE can't use a regular B-tree index (unless you add a pg_trgm trigram index), so it's slow on big tables and still can't rank by relevance.",
      },
      how: {
        id: [
          'Data kecil–menengah: PostgreSQL full-text search atau pg_trgm sudah cukup.',
          'Data besar, butuh typo tolerance dan facet: OpenSearch/Elasticsearch atau Meilisearch.',
        ],
        en: [
          'Small to medium data: PostgreSQL full-text search or pg_trgm is enough.',
          'Large data with typo tolerance and facets: OpenSearch/Elasticsearch or Meilisearch.',
        ],
      },
      scenario: {
        id: 'Tabel produk sebuah marketplace berisi 5 juta baris. Query LIKE \'%sepatu%\' butuh 3 detik karena memindai seluruh tabel, dan hasil yang paling relevan malah muncul di halaman 4. Full-text search dengan ranking, atau index trigram, menurunkannya ke puluhan milidetik dengan urutan yang masuk akal.',
        en: 'A marketplace\'s products table had 5 million rows. LIKE \'%shoes%\' took 3 seconds because it scanned the whole table, and the most relevant results showed up on page 4. Full-text search with ranking, or a trigram index, brings it down to tens of milliseconds with sensible ordering.',
      },
      references: [
        { label: 'PostgreSQL Docs — Full Text Search', url: 'https://www.postgresql.org/docs/current/textsearch.html' },
        { label: 'PostgreSQL Docs — pg_trgm', url: 'https://www.postgresql.org/docs/current/pgtrgm.html' },
      ],
      tags: ['full text search', 'elasticsearch', 'opensearch', 'meilisearch', 'pg_trgm'],
    },
    {
      id: 'search-sync-index',
      priority: 'must',
      title: { id: 'Sinkronisasi index yang andal', en: 'Reliable index synchronization' },
      summary: {
        id: 'Perbarui index lewat event (outbox/CDC), bukan dual write dari kode aplikasi.',
        en: 'Update the index through events (outbox/CDC), not dual writes from app code.',
      },
      why: {
        id: 'Kalau aplikasi menulis ke database lalu ke index secara terpisah, kegagalan di tengah membuat hasil search tidak sesuai data asli.',
        en: "If the app writes to the database and then the index separately, a mid-way failure leaves search results out of sync.",
      },
      how: {
        id: ['Indexer harus idempotent dan bisa diulang.', 'Siapkan job rekonsiliasi berkala untuk membandingkan jumlah dan memperbaiki selisih.'],
        en: ['Make the indexer idempotent and replayable.', 'Run periodic reconciliation to compare counts and fix drift.'],
      },
      scenario: {
        id: 'Admin toko mengubah harga produk dari Rp200.000 ke Rp150.000. Database berhasil di-update, tapi panggilan ke search engine gagal karena timeout, sehingga hasil pencarian tetap menampilkan harga lama selama tiga hari. Dengan outbox atau CDC, event perubahan tersimpan dan indexer terus mencoba sampai index ikut ter-update.',
        en: 'A store admin changed a product price from Rp200,000 to Rp150,000. The database update succeeded, but the call to the search engine timed out, so search kept showing the old price for three days. With an outbox or CDC, the change event is stored and the indexer keeps trying until the index catches up.',
      },
      references: [
        { label: 'microservices.io — Pattern: Transactional outbox', url: 'https://microservices.io/patterns/data/transactional-outbox.html' },
        { label: 'Debezium — Documentation', url: 'https://debezium.io/documentation/reference/stable/index.html' },
      ],
      tags: ['cdc', 'outbox', 'sync', 'indexing'],
    },
    {
      id: 'search-permission-filter',
      priority: 'must',
      title: { id: 'Terapkan izin akses di hasil search', en: 'Apply permissions to search results' },
      summary: {
        id: 'Hasil search hanya boleh berisi dokumen yang memang boleh dilihat user.',
        en: 'Search results may only contain documents the user is allowed to see.',
      },
      why: {
        id: 'Search sering jadi jalan pintas kebocoran: judul atau cuplikan dokumen rahasia muncul di hasil pencarian orang yang tidak berhak.',
        en: 'Search is a common leak path: titles or snippets of private documents appear in results for unauthorized users.',
      },
      how: {
        id: [
          'Simpan tenant_id dan field izin (misalnya allowed_group_ids) di dokumen index.',
          'Selalu tambahkan filter izin di query dari sisi server, bukan dari client.',
        ],
        en: [
          'Store tenant_id and permission fields (e.g. allowed_group_ids) in indexed documents.',
          'Always add the permission filter to the query server-side, never from the client.',
        ],
      },
      scenario: {
        id: 'Aplikasi manajemen dokumen perusahaan menyaring izin hanya di frontend. Karyawan biasa yang mengetik "gaji direksi" di kolom pencarian bisa melihat cuplikan dokumen rahasia di respons API, walaupun dokumennya sendiri tidak bisa dibuka. Filter izin di query sisi server membuat dokumen itu tidak pernah keluar dari search engine.',
        en: 'A company document app filtered permissions only in the frontend. A regular employee who searched "director salaries" could see snippets of confidential documents in the API response, even though the documents themselves would not open. A server-side permission filter in the query keeps those documents from ever leaving the search engine.',
      },
      references: [
        { label: 'OWASP — Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
      ],
      tags: ['authorization', 'filter', 'tenant', 'data leak'],
    },
    {
      id: 'search-zero-downtime-reindex',
      priority: 'should',
      title: { id: 'Reindex tanpa downtime dengan alias', en: 'Zero-downtime reindex with aliases' },
      summary: {
        id: 'Bangun index baru di samping index lama, lalu pindahkan alias setelah selesai.',
        en: 'Build the new index next to the old one, then switch the alias when done.',
      },
      why: {
        id: 'Mengubah mapping atau analyzer biasanya butuh reindex. Tanpa alias, search kosong atau error selama proses.',
        en: 'Mapping or analyzer changes usually require a reindex. Without aliases, search is empty or broken meanwhile.',
      },
      how: {
        id: ['Aplikasi selalu memakai alias (products), bukan nama index (products_v7).', 'Tukar alias secara atomik, dan simpan index lama sebentar untuk rollback.'],
        en: ['The app always queries an alias (products), never an index name (products_v7).', 'Swap the alias atomically and keep the old index briefly for rollback.'],
      },
      scenario: {
        id: 'Tim menambahkan analyzer bahasa Indonesia ke index produk dengan menghapus lalu membangun ulang index yang sama. Selama 40 menit, pencarian mengembalikan hasil kosong dan penjualan dari search anjlok. Dengan index baru dan alias, pencarian tetap memakai index lama sampai index baru siap, lalu alias dipindah dalam sekejap.',
        en: 'The team added an Indonesian analyzer to the product index by deleting and rebuilding the same index. For 40 minutes search returned nothing and search-driven sales collapsed. With a new index plus an alias, search keeps using the old index until the new one is ready, then the alias switches instantly.',
      },
      references: [
        { label: 'Elastic Docs — Aliases', url: 'https://www.elastic.co/docs/manage-data/data-store/aliases' },
        { label: 'OpenSearch Docs — Index aliases', url: 'https://docs.opensearch.org/latest/im-plugin/index-alias/' },
      ],
      tags: ['reindex', 'alias', 'mapping', 'zero downtime'],
    },
    {
      id: 'search-debounce',
      priority: 'should',
      title: { id: 'Debounce dan batasi query autocomplete', en: 'Debounce and limit autocomplete queries' },
      summary: {
        id: 'Tunggu user berhenti mengetik sebentar (sekitar 200–300 ms) sebelum mengirim query.',
        en: 'Wait for a short typing pause (around 200–300 ms) before sending a query.',
      },
      why: {
        id: 'Tanpa debounce, setiap huruf memicu satu request. Kata 10 huruf berarti 10 query ke search engine.',
        en: 'Without debouncing, every keystroke fires a request. A 10-letter word means 10 queries.',
      },
      how: {
        id: ['Batalkan request lama saat ada ketikan baru (AbortController).', 'Mulai mencari setelah minimal 2–3 karakter.'],
        en: ['Cancel stale requests on new keystrokes (AbortController).', 'Start searching after at least 2–3 characters.'],
      },
      scenario: {
        id: 'Kolom pencarian aplikasi apotek online mengirim request di setiap ketikan. Saat ribuan user mengetik "paracetamol", search engine menerima 11 query per user, dan respons lama yang datang terlambat kadang menimpa hasil yang lebih baru. Debounce 250 ms dan AbortController memangkasnya jadi 1–2 query dan memastikan hasil yang tampil selalu yang terbaru.',
        en: 'An online pharmacy\'s search box sent a request on every keystroke. With thousands of users typing "paracetamol", the search engine got 11 queries per user, and late stale responses sometimes overwrote newer results. A 250 ms debounce plus AbortController cuts it to 1–2 queries and ensures the latest results are the ones shown.',
      },
      references: [
        { label: 'MDN — AbortController', url: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController' },
      ],
      tags: ['debounce', 'autocomplete', 'frontend'],
    },
    {
      id: 'search-guard-heavy-queries',
      priority: 'nice',
      title: { id: 'Lindungi dari query yang terlalu berat', en: 'Guard against overly heavy queries' },
      summary: {
        id: 'Batasi ukuran halaman, kedalaman pagination, wildcard di depan, dan agregasi besar.',
        en: 'Cap page size, pagination depth, leading wildcards, and large aggregations.',
      },
      why: {
        id: 'Satu query berat bisa membuat seluruh cluster search melambat untuk semua user.',
        en: 'One heavy query can slow the whole search cluster for everyone.',
      },
      how: {
        id: ['Pakai search_after untuk pagination dalam, bukan from/size besar.', 'Pasang timeout per query dan rate limit khusus endpoint search.'],
        en: ['Use search_after for deep pagination instead of large from/size.', 'Set per-query timeouts and a dedicated rate limit for search.'],
      },
      scenario: {
        id: 'Tim menaikkan batas max_result_window supaya user bisa membuka halaman hasil yang sangat jauh. Sebuah scraper lalu berulang kali meminta hasil mulai posisi 100.000; setiap query memaksa cluster mengurutkan ratusan ribu dokumen, dan pencarian semua user melambat jadi beberapa detik. Mengembalikan batas default dan memakai search_after membuat pagination dalam tetap ringan.',
        en: 'The team raised max_result_window so users could open very deep result pages. A scraper then repeatedly requested results starting at position 100,000; each query forced the cluster to sort hundreds of thousands of documents, and search slowed to seconds for everyone. Restoring the default limit and using search_after keeps deep pagination cheap.',
      },
      references: [
        { label: 'Elastic Docs — Paginate search results', url: 'https://www.elastic.co/docs/reference/elasticsearch/rest-apis/paginate-search-results' },
      ],
      tags: ['performance', 'pagination', 'timeout', 'aggregation'],
    },
  ],
};

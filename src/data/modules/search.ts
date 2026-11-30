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
        id: 'LIKE dengan wildcard di depan tidak bisa memakai index, sehingga lambat di tabel besar dan tidak bisa mengurutkan berdasarkan relevansi.',
        en: "A leading-wildcard LIKE can't use an index, so it's slow on big tables and can't rank by relevance.",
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
      tags: ['performance', 'pagination', 'timeout', 'aggregation'],
    },
  ],
};

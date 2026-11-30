import type { Module } from '../types';

export const multiTenancy: Module = {
  id: 'multi-tenancy',
  code: 'MT',
  name: { id: 'Multi-tenancy & SaaS', en: 'Multi-tenancy & SaaS' },
  description: {
    id: 'Melayani banyak pelanggan (tenant) di satu sistem tanpa data mereka bocor ke satu sama lain, dan tanpa satu tenant besar memperlambat yang lain.',
    en: 'Serving many customers (tenants) on one system without leaking their data to each other, and without one big tenant slowing everyone else down.',
  },
  diagram: {
    title: { id: 'Konteks tenant dari request sampai query', en: 'Tenant context from request to query' },
    rows: [
      [{ id: 'req', label: { id: 'Request masuk', en: 'Incoming request' }, tone: 'neutral' }],
      [{ id: 'resolve', label: { id: 'Tentukan tenant', en: 'Resolve tenant' }, sub: { id: 'dari token / subdomain terverifikasi', en: 'from token / verified subdomain' }, tone: 'primary' }],
      [{ id: 'ctx', label: { id: 'Simpan di konteks request', en: 'Store in request context' }, sub: { id: 'ikut ke job, cache key, log', en: 'flows to jobs, cache keys, logs' }, tone: 'accent' }],
      [{ id: 'rls', label: { id: 'Filter di lapisan data', en: 'Filter at the data layer' }, sub: { id: 'mis. Row-Level Security', en: 'e.g. Row-Level Security' }, tone: 'warning' }],
      [{ id: 'res', label: { id: 'Hanya data milik tenant itu', en: "Only that tenant's data" }, tone: 'success' }],
    ],
    edges: [
      { from: 'req', to: 'resolve' },
      { from: 'resolve', to: 'ctx' },
      { from: 'ctx', to: 'rls' },
      { from: 'rls', to: 'res' },
    ],
  },
  practices: [
    {
      id: 'mt-isolation-model',
      priority: 'must',
      title: { id: 'Pilih model isolasi dengan sadar', en: 'Choose the isolation model deliberately' },
      summary: {
        id: 'Tabel bersama dengan kolom tenant_id, schema per tenant, atau database per tenant. Masing-masing punya untung-rugi soal biaya, keamanan, dan operasional.',
        en: 'Shared tables with a tenant_id column, a schema per tenant, or a database per tenant. Each trades off cost, security, and operations differently.',
      },
      why: {
        id: 'Model isolasi sangat mahal diganti setelah ada ribuan tenant. Salah pilih berarti migrasi besar, atau gagal memenuhi pelanggan enterprise yang minta data terpisah.',
        en: 'The isolation model is very expensive to change once you have thousands of tenants. A wrong choice means a big migration, or failing enterprise customers who require separated data.',
      },
      how: {
        id: [
          'Tabel bersama (pool): paling murah dan mudah di-scale, tapi isolasi bergantung pada filter yang benar.',
          'Schema atau database per tenant (silo): isolasi kuat dan mudah backup per tenant, tapi migrasi skema dan biaya naik seiring jumlah tenant.',
          'Model campuran juga umum: tenant kecil di pool, tenant enterprise di database sendiri.',
        ],
        en: [
          'Shared tables (pool): cheapest and easiest to scale, but isolation depends on correct filtering.',
          'Schema or database per tenant (silo): strong isolation and easy per-tenant backups, but schema migrations and cost grow with tenant count.',
          'Hybrids are common: small tenants in the pool, enterprise tenants on their own database.',
        ],
      },
      tags: ['isolation', 'pool', 'silo', 'saas', 'tenant'],
    },
    {
      id: 'mt-enforce-filter',
      priority: 'must',
      title: { id: 'Paksa filter tenant di lapisan data', en: 'Enforce tenant filtering at the data layer' },
      summary: {
        id: 'Jangan mengandalkan developer selalu ingat menulis WHERE tenant_id. Pakai Row-Level Security atau repository yang otomatis menambahkan filter.',
        en: "Don't rely on developers always remembering WHERE tenant_id. Use Row-Level Security or a repository layer that adds the filter automatically.",
      },
      why: {
        id: 'Satu query yang lupa filter cukup untuk menampilkan invoice pelanggan A ke pelanggan B. Bocor lintas tenant adalah insiden yang paling merusak kepercayaan di produk SaaS.',
        en: "One query missing the filter is enough to show customer A's invoices to customer B. Cross-tenant leaks are the most trust-damaging incident a SaaS can have.",
      },
      how: {
        id: [
          'Di Postgres, aktifkan RLS dan set tenant per transaksi dengan SET LOCAL.',
          'Aplikasi konek dengan role yang bukan pemilik tabel, atau pakai FORCE ROW LEVEL SECURITY, karena pemilik tabel melewati RLS secara default.',
          'Tambahkan test otomatis: user tenant A yang meminta ID milik tenant B harus mendapat 404.',
        ],
        en: [
          'In Postgres, enable RLS and set the tenant per transaction with SET LOCAL.',
          'Connect with a role that does not own the tables, or use FORCE ROW LEVEL SECURITY, because table owners bypass RLS by default.',
          "Add automated tests: a tenant A user requesting tenant B's IDs must get a 404.",
        ],
      },
      avoid: {
        id: ['Filter tenant yang ditulis manual di setiap query', 'Mengambil tenant_id dari body request'],
        en: ['Hand-written tenant filters in every query', 'Taking tenant_id from the request body'],
      },
      example: {
        lang: 'sql',
        code: `ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON invoices
  USING (tenant_id = current_setting('app.tenant_id')::uuid);

-- Di setiap request, di dalam transaksi:
BEGIN;
SET LOCAL app.tenant_id = '6f1c...';
SELECT * FROM invoices; -- otomatis hanya milik tenant ini
COMMIT;`,
      },
      tags: ['row level security', 'postgres', 'data leak', 'tenant_id'],
    },
    {
      id: 'mt-tenant-context',
      priority: 'must',
      title: { id: 'Tentukan tenant sekali dari sumber tepercaya', en: 'Resolve the tenant once from a trusted source' },
      summary: {
        id: 'Ambil tenant dari token yang sudah diverifikasi, lalu bawa di konteks request sampai ke background job, cache key, dan log.',
        en: 'Take the tenant from a verified token, then carry it in the request context through background jobs, cache keys, and logs.',
      },
      why: {
        id: 'Cache key tanpa ID tenant atau job yang lupa membawa tenant adalah jalur bocor yang sering terlewat, karena tidak lewat jalur query biasa.',
        en: "Cache keys without the tenant ID, or jobs that drop the tenant, are commonly missed leak paths because they don't go through the normal query path.",
      },
      how: {
        id: [
          'Pastikan user memang anggota tenant yang diminta, jangan hanya percaya subdomain atau header.',
          'Awali cache key dengan ID tenant, misalnya tenant:42:dashboard.',
          'Simpan ID tenant di payload job dan set ulang konteksnya saat job dijalankan.',
        ],
        en: [
          "Check the user really belongs to the requested tenant; don't just trust a subdomain or header.",
          'Prefix cache keys with the tenant ID, e.g. tenant:42:dashboard.',
          'Store the tenant ID in job payloads and restore the context when the job runs.',
        ],
      },
      tags: ['tenant context', 'cache key', 'background jobs', 'authorization'],
    },
    {
      id: 'mt-noisy-neighbor',
      priority: 'should',
      title: { id: 'Cegah noisy neighbor', en: 'Prevent noisy neighbors' },
      summary: {
        id: 'Batasi pemakaian per tenant (rate limit, kuota, antrean yang adil) supaya satu tenant besar tidak memperlambat semua yang lain.',
        en: 'Cap usage per tenant (rate limits, quotas, fair queues) so one big tenant cannot slow everyone else down.',
      },
      why: {
        id: 'Satu tenant yang mengimpor 2 juta baris bisa memenuhi antrean job dan membuat export kecil milik ratusan tenant lain tertunda berjam-jam.',
        en: 'One tenant importing 2 million rows can flood the job queue and delay small exports for hundreds of other tenants by hours.',
      },
      how: {
        id: [
          'Pasang rate limit dan kuota per tenant sesuai paket langganan.',
          'Bagi kapasitas worker secara adil per tenant, bukan murni urutan masuk (FIFO).',
          'Pindahkan tenant yang sangat besar ke shard atau database sendiri.',
        ],
        en: [
          'Apply per-tenant rate limits and quotas based on the plan.',
          'Share worker capacity fairly per tenant instead of pure FIFO.',
          'Move very large tenants to their own shard or database.',
        ],
      },
      tags: ['noisy neighbor', 'quota', 'fairness', 'sharding'],
    },
    {
      id: 'mt-lifecycle',
      priority: 'should',
      title: { id: 'Otomatiskan siklus hidup tenant', en: 'Automate the tenant lifecycle' },
      summary: {
        id: 'Pembuatan, export data, restore, dan penghapusan tenant dilakukan lewat proses otomatis yang teruji, bukan script manual.',
        en: 'Tenant creation, data export, restore, and deletion run through tested automation, not manual scripts.',
      },
      why: {
        id: 'Pelanggan yang berhenti bisa meminta datanya diekspor atau dihapus. Di model tabel bersama, restore satu tenant tanpa memundurkan tenant lain juga sulit kalau tidak direncanakan.',
        en: 'Departing customers can ask for their data to be exported or deleted. In a shared-table model, restoring one tenant without rolling back others is hard unless planned.',
      },
      how: {
        id: [
          'Siapkan export per tenant dalam format standar (CSV/JSON).',
          'Penghapusan tenant menjangkau semua tempat: database, object storage, cache, search index, dan warehouse.',
          'Uji restore satu tenant secara berkala.',
        ],
        en: [
          'Provide per-tenant export in a standard format (CSV/JSON).',
          'Tenant deletion reaches everything: database, object storage, cache, search index, and warehouse.',
          'Test single-tenant restores regularly.',
        ],
      },
      tags: ['provisioning', 'offboarding', 'export', 'restore'],
    },
    {
      id: 'mt-observability',
      priority: 'nice',
      title: { id: 'Observability dan biaya per tenant', en: 'Per-tenant observability and cost' },
      summary: {
        id: 'Sertakan ID tenant di log dan trace, dan ukur pemakaian resource per tenant.',
        en: 'Include the tenant ID in logs and traces, and measure resource usage per tenant.',
      },
      why: {
        id: 'Saat ada keluhan "aplikasi lambat", tim perlu tahu apakah masalahnya hanya di satu tenant. Data biaya per tenant juga menunjukkan paket mana yang sebenarnya rugi.',
        en: 'When someone reports "the app is slow", the team needs to know whether it affects only one tenant. Per-tenant cost data also shows which plans actually lose money.',
      },
      how: {
        id: [
          'ID tenant aman dipakai di log dan trace. Di metrik, hati-hati: ribuan tenant membuat jumlah seri meledak, jadi pakai label paket atau hanya tenant terbesar.',
          'Simpan konfigurasi dan feature flag per tenant di satu tempat.',
        ],
        en: [
          'Tenant IDs are fine in logs and traces. In metrics, beware: thousands of tenants explode series count, so use plan tier labels or only the top tenants.',
          'Keep per-tenant config and feature flags in one place.',
        ],
      },
      tags: ['observability', 'cardinality', 'cost', 'tenant config'],
    },
  ],
};

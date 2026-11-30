import type { Module } from '../types';

export const authorization: Module = {
  id: 'authorization',
  code: 'AZ',
  name: { id: 'Authorization', en: 'Authorization' },
  description: {
    id: 'Menentukan siapa boleh melakukan apa terhadap data mana: peran, kepemilikan objek, dan isolasi tenant.',
    en: 'Deciding who can do what to which data: roles, object ownership, and tenant isolation.',
  },
  diagram: {
    title: { id: 'Lapisan pengecekan izin di setiap request', en: 'Permission checks on every request' },
    rows: [
      [{ id: 'req', label: { id: 'Request masuk', en: 'Incoming request' }, sub: { id: 'GET /invoices/42', en: 'GET /invoices/42' } }],
      [{ id: 'authn', label: { id: 'Siapa kamu?', en: 'Who are you?' }, sub: { id: 'authentication', en: 'authentication' }, tone: 'primary' }],
      [{ id: 'fn', label: { id: 'Boleh pakai fitur ini?', en: 'Allowed to use this feature?' }, sub: { id: 'role / permission', en: 'role / permission' }, tone: 'accent' }],
      [{ id: 'obj', label: { id: 'Boleh akses data ini?', en: 'Allowed to access this record?' }, sub: { id: 'owner + tenant', en: 'owner + tenant' }, tone: 'accent' }],
      [
        { id: 'ok', label: { id: 'Proses', en: 'Process' }, tone: 'success' },
        { id: 'deny', label: { id: '403 / 404', en: '403 / 404' }, sub: { id: 'default', en: 'default' }, tone: 'danger' },
      ],
    ],
    edges: [
      { from: 'req', to: 'authn' },
      { from: 'authn', to: 'fn' },
      { from: 'fn', to: 'obj', label: { id: 'ya', en: 'yes' } },
      { from: 'obj', to: 'ok', label: { id: 'ya', en: 'yes' } },
      { from: 'obj', to: 'deny', label: { id: 'tidak', en: 'no' } },
    ],
    caption: {
      id: 'Banyak kebocoran terjadi karena hanya lapisan "fitur" yang dicek, sementara lapisan "data" terlewat.',
      en: 'Many breaches happen because only the feature layer is checked while the data layer is skipped.',
    },
  },
  practices: [
    {
      id: 'authz-deny-by-default',
      priority: 'must',
      title: { id: 'Deny by default', en: 'Deny by default' },
      summary: {
        id: 'Semua endpoint tertutup, kecuali yang diberi izin secara eksplisit.',
        en: 'Every endpoint is closed unless it is explicitly allowed.',
      },
      why: {
        id: 'Endpoint baru yang lupa diberi pengecekan izin otomatis aman, bukan otomatis terbuka untuk semua orang.',
        en: 'A new endpoint that someone forgot to protect is safe by default instead of open to everyone.',
      },
      how: {
        id: [
          'Pasang middleware otorisasi global, lalu buat daftar endpoint publik secara eksplisit.',
          'Tambahkan test yang memastikan setiap route punya aturan izin.',
        ],
        en: [
          'Install a global authorization middleware and list public endpoints explicitly.',
          'Add a test that fails when any route has no permission rule.',
        ],
      },
      example: {
        lang: 'ts',
        code: `const PUBLIC = new Set(['/health', '/login', '/signup']);

app.use((req, res, next) => {
  if (PUBLIC.has(req.path)) return next();
  if (!req.user) return res.status(401).end();
  next(); // izin detail dicek lagi di handler / policy
});`,
      },
      tags: ['default deny', 'middleware', 'access control'],
    },
    {
      id: 'authz-server-side',
      priority: 'must',
      title: { id: 'Cek izin di server, bukan di UI', en: 'Enforce permissions on the server, not the UI' },
      summary: {
        id: 'Menyembunyikan tombol di frontend bukan kontrol akses. Setiap request wajib dicek di backend.',
        en: 'Hiding a button in the frontend is not access control. Every request must be checked on the backend.',
      },
      why: {
        id: 'Siapa pun bisa memanggil API langsung lewat curl atau Postman tanpa melewati UI.',
        en: 'Anyone can call the API directly with curl or Postman and skip the UI entirely.',
      },
      how: {
        id: [
          'Anggap semua input dari client tidak bisa dipercaya, termasuk field role atau userId di body request.',
          'Ambil identitas user hanya dari sesi atau token yang sudah diverifikasi.',
        ],
        en: [
          'Treat all client input as untrusted, including role or userId fields in the request body.',
          'Take the user identity only from a verified session or token.',
        ],
      },
      avoid: {
        id: ['Menerima "role": "admin" dari body request', 'Mengandalkan route tersembunyi sebagai pengaman'],
        en: ['Accepting "role": "admin" from the request body', 'Relying on hidden routes for security'],
      },
      tags: ['backend', 'access control', 'trust boundary', 'mass assignment'],
    },
    {
      id: 'authz-object-level',
      priority: 'must',
      title: { id: 'Cek kepemilikan di level data (cegah IDOR)', en: 'Check ownership at the object level (prevent IDOR)' },
      summary: {
        id: 'Selain "boleh akses endpoint ini?", cek juga "boleh akses record dengan ID ini?".',
        en: 'Besides "can you call this endpoint?", also check "can you access this specific record?".',
      },
      why: {
        id: 'Broken Object Level Authorization (BOLA/IDOR) adalah celah API nomor satu versi OWASP. Contohnya: user A mengganti /invoices/42 jadi /invoices/43 lalu bisa melihat invoice milik user B.',
        en: "Broken Object Level Authorization (BOLA/IDOR) is OWASP's number one API risk. Example: user A changes /invoices/42 to /invoices/43 and sees user B's invoice.",
      },
      how: {
        id: [
          'Masukkan filter kepemilikan langsung di query, bukan dicek terpisah setelah data diambil.',
          'Balas 404 (bukan 403) untuk data milik orang lain supaya keberadaannya tidak bocor.',
          'ID acak (UUID) hanya lapisan tambahan, bukan pengganti cek izin.',
        ],
        en: [
          'Put the ownership filter directly in the query instead of checking after fetching.',
          "Return 404 (not 403) for other users' records so their existence doesn't leak.",
          'Random IDs (UUIDs) are an extra layer, not a replacement for permission checks.',
        ],
      },
      example: {
        lang: 'sql',
        caption: { id: 'Filter pemilik ikut di query', en: 'Owner filter inside the query' },
        code: `SELECT * FROM invoices
WHERE id        = $1
  AND tenant_id = $2   -- dari sesi, bukan dari request
  AND owner_id  = $3;`,
      },
      diagram: {
        title: { id: 'Serangan IDOR dan cara menahannya', en: 'An IDOR attack and how to stop it' },
        rows: [
          [{ id: 'a', label: { id: 'User A minta invoice 43', en: 'User A requests invoice 43' }, sub: { id: 'invoice 43 milik user B', en: 'invoice 43 belongs to user B' } }],
          [
            { id: 'bad', label: { id: 'WHERE id = 43', en: 'WHERE id = 43' }, sub: { id: 'tanpa cek pemilik', en: 'no owner check' }, tone: 'danger' },
            { id: 'good', label: { id: 'WHERE id = 43 AND owner = A', en: 'WHERE id = 43 AND owner = A' }, tone: 'success' },
          ],
          [
            { id: 'leak', label: { id: 'Data B bocor', en: "B's data leaks" }, tone: 'danger' },
            { id: 'nf', label: { id: '404 Not Found', en: '404 Not Found' }, tone: 'success' },
          ],
        ],
        edges: [
          { from: 'a', to: 'bad' },
          { from: 'a', to: 'good' },
          { from: 'bad', to: 'leak' },
          { from: 'good', to: 'nf' },
        ],
      },
      tags: ['idor', 'bola', 'owasp api', 'ownership'],
      references: [{ label: 'OWASP API Security Top 10 — API1 BOLA', url: 'https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/' }],
    },
    {
      id: 'authz-tenant-isolation',
      priority: 'must',
      title: { id: 'Isolasi data antar tenant', en: 'Isolate data between tenants' },
      summary: {
        id: 'Pada sistem multi-tenant, setiap query wajib terikat ke tenant milik user.',
        en: "In multi-tenant systems, every query must be scoped to the user's tenant.",
      },
      why: {
        id: 'Kebocoran data antar pelanggan adalah insiden paling mahal di SaaS, baik dari sisi hukum maupun kepercayaan pelanggan.',
        en: 'Cross-customer data leaks are the most expensive SaaS incidents, legally and in customer trust.',
      },
      how: {
        id: [
          'Pakai Row Level Security di PostgreSQL, atau repository layer yang otomatis menambahkan tenant_id.',
          'Uji dengan dua tenant di integration test: tenant A tidak boleh bisa melihat data tenant B.',
          'Sertakan tenant_id di cache key, nama file storage, dan index search.',
        ],
        en: [
          'Use PostgreSQL Row Level Security, or a repository layer that always adds tenant_id.',
          "Test with two tenants in integration tests: tenant A must never see tenant B's data.",
          'Include tenant_id in cache keys, storage paths, and search indexes.',
        ],
      },
      example: {
        lang: 'sql',
        caption: { id: 'Row Level Security di PostgreSQL', en: 'PostgreSQL Row Level Security' },
        code: `ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON invoices
  USING (tenant_id = current_setting('app.tenant_id')::uuid);`,
      },
      tags: ['multi-tenant', 'rls', 'saas', 'isolation', 'postgres'],
    },
    {
      id: 'authz-least-privilege',
      priority: 'must',
      title: { id: 'Least privilege', en: 'Least privilege' },
      summary: {
        id: 'Beri user, service, dan kredensial database izin sekecil yang benar-benar dibutuhkan.',
        en: 'Give users, services, and database credentials only the permissions they truly need.',
      },
      why: {
        id: 'Kalau satu komponen dibobol, kerusakannya terbatas pada izin yang dimiliki komponen itu.',
        en: 'If one component is compromised, the damage is limited to what that component was allowed to do.',
      },
      how: {
        id: [
          'User database aplikasi tidak perlu hak DROP atau superuser.',
          'Pisahkan role admin, operator, dan user biasa.',
          'Tinjau izin secara berkala dan cabut yang sudah tidak dipakai.',
        ],
        en: [
          "The app's database user doesn't need DROP or superuser rights.",
          'Separate admin, operator, and regular user roles.',
          'Review permissions regularly and remove unused ones.',
        ],
      },
      tags: ['least privilege', 'iam', 'role', 'database user'],
    },
    {
      id: 'authz-model-choice',
      priority: 'should',
      title: { id: 'Pilih model izin yang tepat (RBAC / ABAC / ReBAC)', en: 'Pick the right permission model (RBAC / ABAC / ReBAC)' },
      summary: {
        id: 'Mulai dari RBAC; pindah ke ABAC atau ReBAC saat aturan bergantung pada atribut atau relasi.',
        en: 'Start with RBAC; move to ABAC or ReBAC when rules depend on attributes or relationships.',
      },
      why: {
        id: 'Model yang terlalu sederhana bikin jumlah role meledak (misalnya "editor-region-A-readonly"). Model yang terlalu rumit sulit diaudit.',
        en: 'A model that is too simple causes role explosion (like "editor-region-A-readonly"). One that is too complex is hard to audit.',
      },
      how: {
        id: [
          'RBAC: izin berdasarkan peran, misalnya admin, editor, viewer.',
          'ABAC: izin berdasarkan atribut, misalnya "manajer boleh approve jika nominal di bawah limit".',
          'ReBAC: izin berdasarkan relasi, misalnya "anggota folder boleh membaca dokumen di dalamnya" (gaya Google Zanzibar).',
        ],
        en: [
          'RBAC: permissions by role, like admin, editor, viewer.',
          'ABAC: permissions by attributes, like "managers can approve when the amount is under their limit".',
          'ReBAC: permissions by relationship, like "folder members can read documents inside it" (Google Zanzibar style).',
        ],
      },
      diagram: {
        title: { id: 'Kapan pakai model yang mana', en: 'When to use which model' },
        rows: [
          [{ id: 'q', label: { id: 'Aturan izin bergantung pada…', en: 'Your rules depend on…' } }],
          [
            { id: 'r', label: { id: 'Peran', en: 'Role' }, sub: { id: 'RBAC', en: 'RBAC' }, tone: 'primary' },
            { id: 'a', label: { id: 'Atribut', en: 'Attributes' }, sub: { id: 'ABAC', en: 'ABAC' }, tone: 'accent' },
            { id: 'rel', label: { id: 'Relasi', en: 'Relationships' }, sub: { id: 'ReBAC', en: 'ReBAC' }, tone: 'warning' },
          ],
        ],
        edges: [
          { from: 'q', to: 'r' },
          { from: 'q', to: 'a' },
          { from: 'q', to: 'rel' },
        ],
      },
      tags: ['rbac', 'abac', 'rebac', 'permission model', 'zanzibar'],
    },
    {
      id: 'authz-centralize-policy',
      priority: 'should',
      title: { id: 'Sentralisasi logika izin', en: 'Centralize permission logic' },
      summary: {
        id: 'Taruh aturan izin di satu policy layer, bukan tersebar sebagai if-else di banyak handler.',
        en: 'Keep permission rules in one policy layer instead of scattered if-else checks in handlers.',
      },
      why: {
        id: 'Logika yang tersebar gampang tidak konsisten, sulit diaudit, dan sering terlupa saat ada fitur baru.',
        en: 'Scattered logic drifts out of sync, is hard to audit, and gets forgotten when new features ship.',
      },
      how: {
        id: [
          'Buat satu fungsi seperti can(user, "invoice:approve", invoice) yang dipakai di semua tempat.',
          'Untuk aturan kompleks, pertimbangkan policy engine seperti OPA, Cedar, atau Casbin.',
        ],
        en: [
          'Expose one function like can(user, "invoice:approve", invoice) and use it everywhere.',
          'For complex rules, consider a policy engine such as OPA, Cedar, or Casbin.',
        ],
      },
      example: {
        lang: 'ts',
        code: `if (!can(user, 'invoice:approve', invoice)) {
  throw new ForbiddenError();
}`,
      },
      tags: ['policy', 'opa', 'cedar', 'casbin'],
    },
    {
      id: 'authz-fresh-permissions',
      priority: 'should',
      title: { id: 'Jangan bekukan izin detail di token berumur panjang', en: "Don't freeze detailed permissions in long-lived tokens" },
      summary: {
        id: 'Izin yang dicabut harus segera berlaku. Simpan role ringkas di token dan cek izin detail ke sumber terbaru.',
        en: 'Revoked permissions must take effect quickly. Keep only coarse roles in tokens and check details against the latest source.',
      },
      why: {
        id: 'Kalau izin disimpan di JWT berumur 24 jam, user yang sudah dicabut aksesnya masih bisa beraksi sampai tokennya kedaluwarsa.',
        en: 'If permissions live in a 24-hour JWT, a user whose access was revoked can keep acting until the token expires.',
      },
      how: {
        id: [
          'Pakai access token berumur pendek, atau simpan "versi izin" per user di cache lalu bandingkan di setiap request.',
          'Untuk aksi kritis, selalu cek ke sumber izin terbaru.',
        ],
        en: [
          'Use short-lived access tokens, or keep a per-user "permission version" in cache and compare it on each request.',
          'For critical actions, always check the latest permission source.',
        ],
      },
      tags: ['jwt', 'claims', 'revoke', 'cache'],
    },
    {
      id: 'authz-audit-trail',
      priority: 'should',
      title: { id: 'Audit log untuk perubahan izin dan aksi sensitif', en: 'Audit log for permission changes and sensitive actions' },
      summary: {
        id: 'Catat siapa memberi izin apa ke siapa, kapan, serta aksi sensitif seperti ekspor data.',
        en: 'Record who granted what to whom and when, plus sensitive actions like data exports.',
      },
      why: {
        id: 'Dibutuhkan untuk investigasi insiden dan kepatuhan (ISO 27001, SOC 2, UU PDP).',
        en: 'Needed for incident investigation and compliance (ISO 27001, SOC 2, GDPR).',
      },
      how: {
        id: [
          'Simpan audit log secara append-only, terpisah dari log aplikasi biasa.',
          'Catat aktor, aksi, target, waktu, dan alamat IP.',
          'Batasi siapa yang bisa membaca audit log, dan jangan ada yang bisa mengubahnya.',
        ],
        en: [
          'Store audit logs append-only, separate from regular application logs.',
          'Record actor, action, target, time, and IP address.',
          'Restrict who can read audit logs, and let no one modify them.',
        ],
      },
      tags: ['audit', 'compliance', 'logging'],
    },
  ],
};

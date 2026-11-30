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
      scenario: {
        id: 'Developer aplikasi HR menambahkan endpoint GET /reports/salary-export untuk kebutuhan internal dan lupa memasang middleware izin. Selama tiga minggu endpoint itu bisa dipanggil siapa pun yang tahu URL-nya, termasuk mantan karyawan. Dengan middleware deny-by-default, endpoint baru tanpa aturan izin langsung membalas 401 dan test CI gagal sebelum merge.',
        en: 'An HR app developer added a GET /reports/salary-export endpoint for internal use and forgot to attach the permission middleware. For three weeks anyone who knew the URL could call it, including former employees. With deny-by-default middleware, a new endpoint without a permission rule returns 401 and the CI test fails before merge.',
      },
      references: [
        { label: 'OWASP — Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
      ],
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
      scenario: {
        id: 'Aplikasi kasir menyembunyikan tombol "Hapus transaksi" untuk role kasir, tapi endpoint DELETE /transactions/{id} di backend tidak mengecek role. Seorang kasir menemukan endpoint itu lewat DevTools dan menghapus transaksi tunai untuk menutupi selisih kas. Pengecekan role di server membuat panggilan langsung tersebut ditolak dengan 403, apa pun yang ditampilkan UI.',
        en: 'A point-of-sale app hid the "Delete transaction" button from the cashier role, but the backend DELETE /transactions/{id} endpoint never checked roles. A cashier found the endpoint through DevTools and deleted cash transactions to cover a till shortfall. A server-side role check rejects that direct call with 403, whatever the UI shows.',
      },
      references: [
        { label: 'OWASP — Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
        { label: 'OWASP — Mass Assignment Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html' },
      ],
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
      scenario: {
        id: 'Aplikasi klinik menampilkan hasil lab di /lab-results/10234. Seorang pasien mengganti angka di URL menjadi 10235 dan bisa membaca hasil lab pasien lain, lalu mengulanginya dengan script untuk ribuan ID. Filter "AND patient_id = pasien yang login" di query membuat semua ID lain membalas 404.',
        en: 'A clinic app showed lab results at /lab-results/10234. A patient changed the number in the URL to 10235 and could read another patient\'s results, then repeated it with a script for thousands of IDs. An "AND patient_id = logged-in patient" filter in the query makes every other ID return 404.',
      },
      references: [
        { label: 'OWASP API Security Top 10 — API1 BOLA', url: 'https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/' },
      ],
      tags: ['idor', 'bola', 'owasp api', 'ownership'],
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
      scenario: {
        id: 'Aplikasi SaaS akuntansi melayani 300 perusahaan dalam satu database. Satu query laporan baru lupa menambahkan WHERE tenant_id, dan selama satu jam perusahaan A melihat daftar faktur perusahaan B. Dengan Row Level Security, query yang lupa filter pun tetap hanya mengembalikan baris milik tenant yang sedang aktif.',
        en: 'An accounting SaaS served 300 companies from one database. A new report query forgot the WHERE tenant_id clause, and for one hour company A saw company B\'s invoice list. With Row Level Security, even a query missing the filter still returns only the active tenant\'s rows.',
      },
      references: [
        { label: 'PostgreSQL — Row Security Policies', url: 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html' },
        { label: 'OWASP — Multi-Tenant Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html' },
      ],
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
      scenario: {
        id: 'Aplikasi toko online terhubung ke database memakai user postgres (superuser). Saat penyerang menemukan SQL injection di fitur pencarian, ia bisa membaca semua tabel, membuat user baru, bahkan menjalankan perintah di server lewat COPY ... PROGRAM. Kalau aplikasi memakai user dengan hak SELECT/INSERT/UPDATE pada tabelnya saja, dampak celah yang sama jauh lebih kecil.',
        en: 'An online store connected to its database as the postgres superuser. When an attacker found SQL injection in the search feature, they could read every table, create new users, and even run commands on the server via COPY ... PROGRAM. Had the app used a user with only SELECT/INSERT/UPDATE on its own tables, the same hole would have done far less damage.',
      },
      references: [
        { label: 'PostgreSQL — Privileges', url: 'https://www.postgresql.org/docs/current/ddl-priv.html' },
        { label: 'NIST CSRC — Least privilege (glossary)', url: 'https://csrc.nist.gov/glossary/term/least_privilege' },
      ],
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
      scenario: {
        id: 'Aplikasi procurement awalnya punya 3 role, tapi dua tahun kemudian jumlahnya 140 role seperti "approver-cabang-bandung-max-50jt". Tidak ada yang bisa menjawab siapa saja yang boleh approve pembelian di atas Rp100 juta. Memakai ABAC (role approver + atribut cabang dan limit nominal) memangkasnya kembali ke segelintir role dan satu aturan yang bisa dibaca auditor.',
        en: 'A procurement app started with 3 roles, but two years later it had 140 roles like "approver-bandung-branch-max-50m". Nobody could say who was allowed to approve purchases over Rp100 million. Switching to ABAC (an approver role + branch and amount-limit attributes) cut it back to a handful of roles and one rule auditors can read.',
      },
      references: [
        { label: 'NIST SP 800-162 — Guide to Attribute Based Access Control', url: 'https://csrc.nist.gov/pubs/sp/800/162/upd2/final' },
        { label: 'Google Research — Zanzibar: Google\'s Consistent, Global Authorization System', url: 'https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/' },
      ],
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
      scenario: {
        id: 'Aturan "manajer hanya boleh approve reimburse timnya sendiri" ditulis ulang di 7 handler berbeda di aplikasi HR. Saat aturan berubah (manajer cadangan boleh approve saat atasan cuti), hanya 5 tempat yang diperbarui, dan 2 endpoint lama masih memakai aturan lama. Satu fungsi can() di policy layer membuat perubahan itu cukup dilakukan di satu tempat.',
        en: 'The rule "managers may only approve their own team\'s reimbursements" was rewritten in 7 different handlers in an HR app. When the rule changed (a backup manager may approve while the boss is on leave), only 5 places were updated, and 2 old endpoints kept the old rule. One can() function in a policy layer means the change happens in one place.',
      },
      references: [
        { label: 'Open Policy Agent — Documentation', url: 'https://www.openpolicyagent.org/docs/latest/' },
        { label: 'Cedar Policy Language', url: 'https://www.cedarpolicy.com/' },
      ],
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
      scenario: {
        id: 'Seorang admin keuangan dipecat pukul 10.00 dan role-nya langsung dicabut di sistem. Namun JWT-nya yang berumur 24 jam masih membawa klaim "finance_admin", dan pukul 14.00 ia masih bisa mengekspor data gaji. Access token 10 menit, atau pengecekan versi izin per request, akan memutus akses itu hampir seketika.',
        en: 'A finance admin was fired at 10:00 and their role was revoked in the system right away. But their 24-hour JWT still carried a "finance_admin" claim, and at 14:00 they could still export payroll data. A 10-minute access token, or a per-request permission version check, would have cut that access almost instantly.',
      },
      references: [
        { label: 'OWASP — Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
        { label: 'RFC 7009 — OAuth 2.0 Token Revocation', url: 'https://www.rfc-editor.org/rfc/rfc7009' },
      ],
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
      scenario: {
        id: 'Data 50.000 pelanggan sebuah platform loyalti muncul di forum jual-beli data. Tanpa audit log, tim tidak bisa menjawab siapa yang mengekspor data itu dan kapan, sehingga laporan insiden ke regulator hanya berisi dugaan. Audit log append-only yang mencatat setiap ekspor (aktor, waktu, IP, jumlah baris) akan menunjuk pelakunya dalam hitungan menit.',
        en: 'Data on 50,000 customers of a loyalty platform appeared on a data-selling forum. Without an audit log, the team could not say who exported it or when, so the incident report to the regulator contained only guesses. An append-only audit log recording every export (actor, time, IP, row count) would have pointed to the culprit within minutes.',
      },
      references: [
        { label: 'OWASP — Logging Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html' },
        { label: 'NIST SP 800-92 — Guide to Computer Security Log Management', url: 'https://csrc.nist.gov/pubs/sp/800/92/final' },
      ],
      tags: ['audit', 'compliance', 'logging'],
    },
  ],
};

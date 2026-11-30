import type { Module } from '../types';

export const security: Module = {
  id: 'security',
  code: 'SE',
  name: { id: 'Security Umum', en: 'Application Security' },
  description: {
    id: 'Perlindungan dasar yang berlaku di semua layanan: secret, enkripsi, injection, XSS, CSRF, SSRF, dan dependency.',
    en: 'Baseline protections for every service: secrets, encryption, injection, XSS, CSRF, SSRF, and dependencies.',
  },
  diagram: {
    title: { id: 'Defense in depth: lapisan pertahanan', en: 'Defense in depth' },
    rows: [
      [{ id: 'net', label: { id: 'Jaringan', en: 'Network' }, sub: { id: 'TLS, WAF, firewall', en: 'TLS, WAF, firewall' }, tone: 'neutral' }],
      [{ id: 'edge', label: { id: 'Edge / gateway', en: 'Edge / gateway' }, sub: { id: 'rate limit, security header', en: 'rate limits, security headers' }, tone: 'warning' }],
      [{ id: 'app', label: { id: 'Aplikasi', en: 'Application' }, sub: { id: 'validasi input, authz, encoding output', en: 'input validation, authz, output encoding' }, tone: 'primary' }],
      [{ id: 'data', label: { id: 'Data', en: 'Data' }, sub: { id: 'enkripsi, least privilege, backup', en: 'encryption, least privilege, backups' }, tone: 'accent' }],
    ],
    edges: [
      { from: 'net', to: 'edge' },
      { from: 'edge', to: 'app' },
      { from: 'app', to: 'data' },
    ],
    caption: {
      id: 'Satu lapisan pasti suatu saat jebol. Lapisan berikutnya yang menahan kerusakan.',
      en: 'Any single layer will eventually fail. The next layer limits the damage.',
    },
  },
  practices: [
    {
      id: 'sec-secrets-manager',
      priority: 'must',
      title: { id: 'Simpan secret di secret manager, bukan di repo', en: 'Keep secrets in a secret manager, not the repo' },
      summary: {
        id: 'Password database, API key, dan private key disimpan di Vault, AWS Secrets Manager, atau sejenisnya.',
        en: 'Database passwords, API keys, and private keys live in Vault, AWS Secrets Manager, or similar.',
      },
      why: {
        id: 'Secret yang pernah masuk git akan tetap ada di history walaupun filenya dihapus, dan bot publik memindai GitHub untuk mencari key yang bocor dalam hitungan menit.',
        en: 'A secret committed to git stays in history even after deletion, and public bots scan GitHub for leaked keys within minutes.',
      },
      how: {
        id: [
          'Masukkan .env ke .gitignore dan sediakan .env.example tanpa nilai asli.',
          'Pasang secret scanning (gitleaks, GitHub secret scanning) di pre-commit dan CI.',
          'Rotasi secret secara berkala, dan langsung rotasi kalau ada indikasi bocor.',
        ],
        en: [
          'Add .env to .gitignore and ship a .env.example with no real values.',
          'Run secret scanning (gitleaks, GitHub secret scanning) in pre-commit and CI.',
          'Rotate secrets regularly, and immediately when a leak is suspected.',
        ],
      },
      avoid: {
        id: ['Hardcode API key di kode', 'Mengirim secret lewat chat atau email'],
        en: ['Hardcoding API keys in code', 'Sharing secrets over chat or email'],
      },
      tags: ['secret', 'vault', 'api key', 'gitleaks', 'env'],
    },
    {
      id: 'sec-tls-everywhere',
      priority: 'must',
      title: { id: 'TLS di semua koneksi', en: 'TLS on every connection' },
      summary: {
        id: 'Pakai HTTPS untuk publik dan TLS juga untuk koneksi internal ke database dan antar service.',
        en: 'Use HTTPS publicly, and TLS for internal links to databases and between services too.',
      },
      why: {
        id: 'Jaringan internal tidak otomatis aman. Penyerang yang sudah masuk satu mesin bisa menyadap traffic yang tidak terenkripsi.',
        en: 'Internal networks are not automatically safe. An attacker on one machine can sniff unencrypted traffic.',
      },
      how: {
        id: [
          'Aktifkan HSTS supaya browser selalu memakai HTTPS.',
          'Minimal TLS 1.2, utamakan TLS 1.3, dan matikan cipher lama.',
          'Otomatiskan perpanjangan sertifikat (Let’s Encrypt, cert-manager).',
        ],
        en: [
          'Enable HSTS so browsers always use HTTPS.',
          'Require at least TLS 1.2, prefer TLS 1.3, and disable legacy ciphers.',
          'Automate certificate renewal (Let’s Encrypt, cert-manager).',
        ],
      },
      tags: ['tls', 'https', 'hsts', 'encryption in transit', 'mtls'],
    },
    {
      id: 'sec-parameterized-queries',
      priority: 'must',
      title: { id: 'Parameterized query untuk mencegah SQL injection', en: 'Parameterized queries to prevent SQL injection' },
      summary: {
        id: 'Jangan pernah menyambung input user langsung ke string SQL.',
        en: 'Never concatenate user input into SQL strings.',
      },
      why: {
        id: 'SQL injection masih jadi salah satu celah paling sering dieksploitasi. Akibatnya bisa berupa data bocor, terhapus, atau login tanpa password.',
        en: 'SQL injection is still one of the most exploited flaws. It can leak or delete data, or bypass login entirely.',
      },
      how: {
        id: [
          'Pakai placeholder ($1, ?) atau query builder/ORM.',
          'Untuk nama kolom dinamis (misalnya sorting), pakai allowlist, bukan input mentah.',
        ],
        en: [
          'Use placeholders ($1, ?) or a query builder/ORM.',
          'For dynamic column names (like sorting), use an allowlist instead of raw input.',
        ],
      },
      example: {
        lang: 'ts',
        code: `// Salah / Wrong
db.query(\`SELECT * FROM users WHERE email = '\${email}'\`);

// Benar / Right
db.query('SELECT * FROM users WHERE email = $1', [email]);`,
      },
      tags: ['sql injection', 'owasp', 'query', 'orm'],
      references: [{ label: 'OWASP SQL Injection Prevention', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html' }],
    },
    {
      id: 'sec-output-encoding',
      priority: 'must',
      title: { id: 'Encode output untuk mencegah XSS', en: 'Encode output to prevent XSS' },
      summary: {
        id: 'Tampilkan data user sebagai teks, bukan HTML, dan pasang Content Security Policy.',
        en: 'Render user data as text, not HTML, and add a Content Security Policy.',
      },
      why: {
        id: 'XSS membuat penyerang bisa menjalankan JavaScript di browser korban: mencuri sesi, mengubah halaman, atau melakukan aksi atas nama korban.',
        en: "XSS lets attackers run JavaScript in a victim's browser: steal sessions, alter pages, or act on the victim's behalf.",
      },
      how: {
        id: [
          'Andalkan escaping bawaan framework (React, Vue). Hindari dangerouslySetInnerHTML / v-html.',
          'Kalau harus menampilkan HTML dari user, sanitasi dengan DOMPurify.',
          'Pasang CSP yang melarang inline script.',
        ],
        en: [
          'Rely on framework escaping (React, Vue). Avoid dangerouslySetInnerHTML / v-html.',
          'If you must render user HTML, sanitize it with DOMPurify.',
          'Set a CSP that forbids inline scripts.',
        ],
      },
      tags: ['xss', 'csp', 'escaping', 'dompurify'],
    },
    {
      id: 'sec-csrf',
      priority: 'must',
      title: { id: 'Proteksi CSRF untuk autentikasi berbasis cookie', en: 'CSRF protection for cookie-based auth' },
      summary: {
        id: 'Pakai SameSite cookie plus CSRF token atau cek header Origin untuk request yang mengubah data.',
        en: 'Use SameSite cookies plus CSRF tokens or Origin checks on state-changing requests.',
      },
      why: {
        id: 'Browser otomatis mengirim cookie. Tanpa proteksi, situs lain bisa membuat browser korban mengirim request "transfer uang" yang terlihat sah.',
        en: "Browsers send cookies automatically. Without protection, another site can make the victim's browser send a legitimate-looking \"transfer money\" request.",
      },
      how: {
        id: [
          'Jangan pernah mengubah data lewat GET.',
          'Cek header Origin/Referer pada POST, PUT, PATCH, DELETE.',
          'Tambahkan CSRF token untuk form tradisional.',
        ],
        en: [
          'Never change state with GET.',
          'Check the Origin/Referer header on POST, PUT, PATCH, DELETE.',
          'Add CSRF tokens for traditional forms.',
        ],
      },
      tags: ['csrf', 'samesite', 'origin', 'cookie'],
    },
    {
      id: 'sec-ssrf',
      priority: 'should',
      title: { id: 'Cegah SSRF saat server mengambil URL dari user', en: 'Prevent SSRF when the server fetches user URLs' },
      summary: {
        id: 'Fitur seperti preview link atau webhook harus menolak alamat internal dan metadata cloud.',
        en: 'Features like link previews or webhooks must block internal addresses and cloud metadata.',
      },
      why: {
        id: 'Penyerang bisa meminta server mengakses http://169.254.169.254 untuk mencuri kredensial cloud, atau memindai jaringan internal.',
        en: 'Attackers can make your server call http://169.254.169.254 to steal cloud credentials or scan the internal network.',
      },
      how: {
        id: [
          'Resolve DNS dulu, lalu tolak IP privat, loopback, dan link-local.',
          'Batasi skema ke http/https, matikan redirect otomatis, dan pasang timeout.',
          'Jalankan fetcher di jaringan terisolasi atau lewat egress proxy.',
        ],
        en: [
          'Resolve DNS first, then reject private, loopback, and link-local IPs.',
          'Allow only http/https, disable automatic redirects, and set timeouts.',
          'Run the fetcher in an isolated network or through an egress proxy.',
        ],
      },
      diagram: {
        title: { id: 'Validasi URL sebelum di-fetch', en: 'Validating a URL before fetching' },
        rows: [
          [{ id: 'in', label: { id: 'URL dari user', en: 'User-supplied URL' } }],
          [{ id: 'dns', label: { id: 'Resolve DNS', en: 'Resolve DNS' }, tone: 'primary' }],
          [{ id: 'chk', label: { id: 'IP privat / metadata?', en: 'Private / metadata IP?' }, tone: 'warning' }],
          [
            { id: 'fetch', label: { id: 'Fetch dengan timeout', en: 'Fetch with timeout' }, tone: 'success' },
            { id: 'block', label: { id: 'Tolak', en: 'Block' }, tone: 'danger' },
          ],
        ],
        edges: [
          { from: 'in', to: 'dns' },
          { from: 'dns', to: 'chk' },
          { from: 'chk', to: 'fetch', label: { id: 'bukan', en: 'no' } },
          { from: 'chk', to: 'block', label: { id: 'ya', en: 'yes' } },
        ],
      },
      tags: ['ssrf', 'webhook', 'metadata', 'egress'],
    },
    {
      id: 'sec-security-headers',
      priority: 'should',
      title: { id: 'Pasang security header', en: 'Set security headers' },
      summary: {
        id: 'Aktifkan CSP, HSTS, X-Content-Type-Options, Referrer-Policy, dan frame-ancestors.',
        en: 'Enable CSP, HSTS, X-Content-Type-Options, Referrer-Policy, and frame-ancestors.',
      },
      why: {
        id: 'Header ini murah dipasang dan menutup banyak serangan sekaligus: XSS, clickjacking, MIME sniffing, dan kebocoran URL.',
        en: 'These headers are cheap to add and block many attacks at once: XSS, clickjacking, MIME sniffing, and URL leakage.',
      },
      how: {
        id: ['Pasang di reverse proxy atau middleware (misalnya helmet di Express).', 'Cek hasilnya dengan securityheaders.com atau Mozilla Observatory.'],
        en: ['Set them in the reverse proxy or middleware (e.g. helmet in Express).', 'Check the result with securityheaders.com or Mozilla Observatory.'],
      },
      example: {
        lang: 'http',
        code: `Strict-Transport-Security: max-age=63072000; includeSubDomains
Content-Security-Policy: default-src 'self'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin`,
      },
      tags: ['headers', 'csp', 'hsts', 'clickjacking'],
    },
    {
      id: 'sec-dependency-scanning',
      priority: 'should',
      title: { id: 'Scan dan update dependency secara rutin', en: 'Scan and update dependencies regularly' },
      summary: {
        id: 'Aktifkan Dependabot/Renovate dan audit kerentanan di CI.',
        en: 'Enable Dependabot/Renovate and run vulnerability audits in CI.',
      },
      why: {
        id: 'Sebagian besar kode aplikasi modern berasal dari library pihak ketiga. Satu library yang rentan bisa membuka seluruh sistem.',
        en: 'Most modern application code comes from third-party libraries. One vulnerable library can expose the whole system.',
      },
      how: {
        id: [
          'Commit lockfile dan pakai versi yang dipin.',
          'Jalankan npm audit / govulncheck / trivy di CI, gagalkan build untuk kerentanan kritis.',
          'Perhatikan juga image container dan base OS.',
        ],
        en: [
          'Commit the lockfile and pin versions.',
          'Run npm audit / govulncheck / trivy in CI and fail the build on critical findings.',
          'Cover container images and the base OS too.',
        ],
      },
      tags: ['dependency', 'sca', 'dependabot', 'supply chain', 'cve'],
    },
    {
      id: 'sec-encryption-at-rest',
      priority: 'should',
      title: { id: 'Enkripsi data saat disimpan', en: 'Encrypt data at rest' },
      summary: {
        id: 'Aktifkan enkripsi disk/database dan enkripsi tambahan di level field untuk data sangat sensitif.',
        en: 'Enable disk/database encryption, plus field-level encryption for highly sensitive data.',
      },
      why: {
        id: 'Backup yang hilang atau disk yang dibuang tanpa dihapus bisa membocorkan seluruh data kalau tidak dienkripsi.',
        en: 'A lost backup or a discarded disk can leak everything if it is not encrypted.',
      },
      how: {
        id: [
          'Aktifkan enkripsi bawaan cloud (KMS) untuk database, disk, dan bucket.',
          'Untuk NIK, nomor rekening, dan sejenisnya, pakai enkripsi field dengan key terpisah.',
          'Simpan key di KMS, bukan di kode atau database yang sama.',
        ],
        en: [
          'Enable cloud-native encryption (KMS) for databases, disks, and buckets.',
          'For national IDs, account numbers, and the like, add field-level encryption with separate keys.',
          'Keep keys in a KMS, not in code or the same database.',
        ],
      },
      tags: ['encryption', 'kms', 'at rest', 'pii'],
    },
  ],
};

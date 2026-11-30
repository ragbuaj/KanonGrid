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
      scenario: {
        id: 'Seorang developer tidak sengaja mem-push file .env berisi access key AWS ke repo GitHub publik. Dalam hitungan menit, bot menemukannya dan menyalakan puluhan server untuk menambang kripto, dengan tagihan ribuan dolar keesokan harinya. Secret scanning di pre-commit akan memblokir push itu, dan secret manager membuat key tidak pernah ada di file repo.',
        en: 'A developer accidentally pushed a .env file with an AWS access key to a public GitHub repo. Within minutes, bots found it and spun up dozens of servers to mine crypto, leaving a bill of thousands of dollars the next day. Pre-commit secret scanning would block that push, and a secret manager keeps the key out of repo files entirely.',
      },
      references: [
        { label: 'OWASP — Secrets Management Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html' },
        { label: 'GitHub Docs — About secret scanning', url: 'https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning' },
      ],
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
      scenario: {
        id: 'Aplikasi HR sudah memakai HTTPS untuk browser, tapi koneksi dari server aplikasi ke database di jaringan internal masih tanpa TLS. Penyerang yang berhasil masuk ke server lain di jaringan yang sama bisa menyadap query berisi data gaji. TLS di koneksi database menutup jalur sadap ini.',
        en: 'An HR app used HTTPS for browsers, but the connection from the app server to the database on the internal network had no TLS. An attacker who got into another server on the same network could sniff queries full of salary data. TLS on the database connection closes that path.',
      },
      references: [
        { label: 'OWASP — Transport Layer Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html' },
        { label: 'Mozilla — SSL Configuration Generator', url: 'https://ssl-config.mozilla.org/' },
      ],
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
      scenario: {
        id: 'Form login sebuah aplikasi koperasi menyambung input email langsung ke SQL. Penyerang mengisi email dengan \' OR \'1\'=\'1\' -- dan berhasil masuk sebagai user pertama di tabel, yaitu admin. Dengan placeholder $1, input itu hanya dianggap teks email biasa yang tidak cocok dengan siapa pun.',
        en: 'A cooperative app\'s login form concatenated the email input into SQL. An attacker entered \' OR \'1\'=\'1\' -- as the email and logged in as the first user in the table, the admin. With a $1 placeholder, that input is just an email string that matches nobody.',
      },
      references: [
        { label: 'OWASP SQL Injection Prevention', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html' },
      ],
      tags: ['sql injection', 'owasp', 'query', 'orm'],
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
      scenario: {
        id: 'Kolom komentar sebuah forum dirender dengan v-html supaya bisa menampilkan teks tebal. Penyerang menulis komentar berisi script yang mengirim token sesi dari localStorage ke servernya, dan setiap pembaca thread itu kehilangan akunnya. Render sebagai teks biasa, atau sanitasi dengan DOMPurify plus CSP, menghentikan script itu.',
        en: 'A forum rendered comments with v-html to support bold text. An attacker posted a comment with a script that sent the session token from localStorage to their server, and every reader of that thread lost their account. Rendering as plain text, or sanitizing with DOMPurify plus a CSP, stops that script.',
      },
      references: [
        { label: 'OWASP — Cross Site Scripting Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html' },
        { label: 'MDN — Content Security Policy (CSP)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP' },
      ],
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
      scenario: {
        id: 'Aplikasi dompet digital memakai cookie sesi dengan SameSite=None, dan endpoint POST /transfer tidak mengecek Origin atau token. Situs undian palsu berisi form tersembunyi yang otomatis mengirim transfer Rp500.000 saat korban yang sedang login membukanya. Cookie SameSite=Lax atau Strict plus cek Origin membuat request dari situs lain itu ditolak.',
        en: 'A digital wallet used a SameSite=None session cookie, and its POST /transfer endpoint checked neither Origin nor a token. A fake giveaway site had a hidden form that auto-submitted a Rp500,000 transfer when a logged-in victim opened it. A SameSite=Lax or Strict cookie plus an Origin check gets that cross-site request rejected.',
      },
      references: [
        { label: 'OWASP — Cross-Site Request Forgery Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html' },
      ],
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
      scenario: {
        id: 'Kasus Capital One 2019: penyerang memanfaatkan SSRF pada WAF yang salah konfigurasi untuk meminta kredensial dari metadata service AWS (169.254.169.254), lalu memakainya untuk mengunduh data sekitar 100 juta orang dari S3. Menolak IP metadata dan IP internal, memakai IMDSv2, serta memberi role izin minimal akan memutus rantai serangan ini.',
        en: 'The Capital One case (2019): an attacker used SSRF through a misconfigured WAF to request credentials from the AWS metadata service (169.254.169.254), then used them to download data on about 100 million people from S3. Blocking metadata and internal IPs, using IMDSv2, and giving the role minimal permissions would have broken that chain.',
      },
      references: [
        { label: 'OWASP — Server-Side Request Forgery Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html' },
      ],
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
        id: ['Pasang di reverse proxy atau middleware (misalnya helmet di Express).', 'Cek hasilnya dengan securityheaders.com atau MDN HTTP Observatory.'],
        en: ['Set them in the reverse proxy or middleware (e.g. helmet in Express).', 'Check the result with securityheaders.com or the MDN HTTP Observatory.'],
      },
      example: {
        lang: 'http',
        code: `Strict-Transport-Security: max-age=63072000; includeSubDomains
Content-Security-Policy: default-src 'self'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin`,
      },
      scenario: {
        id: 'Halaman konfirmasi transfer sebuah aplikasi bank digital bisa dimuat di dalam iframe situs lain. Penyerang menaruh halaman itu secara transparan di atas tombol "Klaim hadiah", sehingga korban sebenarnya menekan tombol konfirmasi transfer (clickjacking). Header frame-ancestors \'none\' membuat browser menolak menampilkan halaman itu di dalam iframe.',
        en: 'A digital bank\'s transfer confirmation page could be loaded inside another site\'s iframe. The attacker laid it transparently over a "Claim your prize" button, so victims actually clicked the transfer confirm button (clickjacking). A frame-ancestors \'none\' header makes the browser refuse to render that page in an iframe.',
      },
      references: [
        { label: 'OWASP — HTTP Security Response Headers Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html' },
        { label: 'MDN — HTTP Observatory', url: 'https://developer.mozilla.org/en-US/observatory' },
      ],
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
      scenario: {
        id: 'Kasus Equifax 2017: celah Apache Struts (CVE-2017-5638) sudah punya patch sejak Maret, tapi sistem yang terdampak belum diperbarui selama berbulan-bulan. Penyerang masuk lewat celah itu dan mengambil data sekitar 147 juta orang. Scan dependency di CI dan update rutin akan menandai versi rentan itu sejak patch-nya tersedia.',
        en: 'The Equifax case (2017): the Apache Struts flaw (CVE-2017-5638) had a patch since March, but the affected system went unpatched for months. Attackers got in through it and took data on about 147 million people. Dependency scanning in CI and routine updates would have flagged the vulnerable version as soon as the patch was available.',
      },
      references: [
        { label: 'OWASP Top 10:2025 — A03 Software Supply Chain Failures', url: 'https://owasp.org/Top10/2025/A03_2025-Software_Supply_Chain_Failures/' },
      ],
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
      scenario: {
        id: 'Backup database aplikasi klinik tersimpan di bucket cloud yang tidak sengaja dibuat publik. Enkripsi disk tidak membantu di sini, karena siapa pun yang mengunduh file backup lewat URL publik bisa membaca kolom NIK dan diagnosis. Enkripsi field dengan key di KMS membuat isi kolom itu tetap tidak terbaca walaupun file backup-nya bocor.',
        en: 'A clinic app\'s database backup sat in a cloud bucket that was accidentally made public. Disk encryption did not help, because anyone downloading the backup through the public URL could read the national ID and diagnosis columns. Field-level encryption with keys in a KMS keeps those columns unreadable even when the backup file leaks.',
      },
      references: [
        { label: 'OWASP — Cryptographic Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html' },
      ],
      tags: ['encryption', 'kms', 'at rest', 'pii'],
    },
  ],
};

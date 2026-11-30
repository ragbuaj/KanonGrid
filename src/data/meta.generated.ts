// FILE INI DIBUAT OTOMATIS oleh scripts/gen-meta.mjs. Jangan diedit manual.
// Ubah konten di src/data/modules/*.ts atau urutan di src/data/order.json, lalu jalankan: npm run gen:meta
import type { ModuleGroup, ModuleMeta } from './types';

export const moduleGroups: ModuleGroup[] = [
  {
    "id": "security",
    "name": {
      "id": "Keamanan & privasi",
      "en": "Security & privacy"
    },
    "moduleIds": [
      "authentication",
      "authorization",
      "security",
      "supply-chain-security",
      "privacy",
      "audit-log",
      "rate-limiting"
    ]
  },
  {
    "id": "foundations",
    "name": {
      "id": "Fondasi desain",
      "en": "Design foundations"
    },
    "moduleIds": [
      "architecture",
      "api-design",
      "multi-tenancy",
      "database",
      "concurrency",
      "caching",
      "search",
      "file-storage"
    ]
  },
  {
    "id": "scale",
    "name": {
      "id": "Skala & keandalan",
      "en": "Scale & reliability"
    },
    "moduleIds": [
      "scalability",
      "reliability",
      "multi-region",
      "distributed-transactions"
    ]
  },
  {
    "id": "async",
    "name": {
      "id": "Async & integrasi",
      "en": "Async & integration"
    },
    "moduleIds": [
      "messaging",
      "background-jobs",
      "workflow",
      "realtime",
      "webhooks",
      "notification"
    ]
  },
  {
    "id": "domain",
    "name": {
      "id": "Domain khusus",
      "en": "Specialized domains"
    },
    "moduleIds": [
      "payment",
      "ai-llm",
      "data-pipeline",
      "media-processing"
    ]
  },
  {
    "id": "client",
    "name": {
      "id": "Frontend & klien",
      "en": "Frontend & clients"
    },
    "moduleIds": [
      "frontend-performance",
      "accessibility",
      "i18n",
      "mobile-offline"
    ]
  },
  {
    "id": "operations",
    "name": {
      "id": "Operasional",
      "en": "Operations"
    },
    "moduleIds": [
      "observability",
      "incident-management",
      "finops"
    ]
  },
  {
    "id": "delivery",
    "name": {
      "id": "Delivery",
      "en": "Delivery"
    },
    "moduleIds": [
      "testing",
      "configuration",
      "infrastructure",
      "feature-flags",
      "deployment"
    ]
  }
];

export const moduleMetas: ModuleMeta[] = [
  {
    "id": "authentication",
    "code": "AN",
    "name": {
      "id": "Authentication",
      "en": "Authentication"
    },
    "description": {
      "id": "Memastikan pengguna memang orang yang dia klaim: login, sesi, token, MFA, dan pemulihan akun.",
      "en": "Proving users are who they claim to be: login, sessions, tokens, MFA, and account recovery."
    },
    "file": "authentication",
    "practices": [
      {
        "id": "auth-password-hashing",
        "priority": "must",
        "title": {
          "id": "Hash password dengan algoritma adaptif",
          "en": "Hash passwords with an adaptive algorithm"
        },
        "summary": {
          "id": "Simpan password memakai Argon2id, scrypt, atau bcrypt. Jangan plaintext, MD5, atau SHA-256 polos.",
          "en": "Store passwords with Argon2id, scrypt, or bcrypt. Never plaintext, MD5, or bare SHA-256."
        },
        "tags": [
          "password",
          "hashing",
          "argon2",
          "bcrypt",
          "crypto"
        ]
      },
      {
        "id": "auth-rate-limit-login",
        "priority": "must",
        "title": {
          "id": "Batasi percobaan login",
          "en": "Rate limit login attempts"
        },
        "summary": {
          "id": "Terapkan rate limit per akun dan per IP pada login, OTP, dan reset password.",
          "en": "Apply per-account and per-IP rate limits to login, OTP, and password reset."
        },
        "tags": [
          "brute force",
          "credential stuffing",
          "rate limit",
          "login",
          "captcha"
        ]
      },
      {
        "id": "auth-generic-error",
        "priority": "must",
        "title": {
          "id": "Pesan error login yang generik",
          "en": "Generic login error messages"
        },
        "summary": {
          "id": "Balas \"Email atau password salah\" untuk semua kegagalan login.",
          "en": "Reply \"Incorrect email or password\" for every failed login."
        },
        "tags": [
          "user enumeration",
          "error message",
          "login",
          "timing attack"
        ]
      },
      {
        "id": "auth-secure-cookie",
        "priority": "must",
        "title": {
          "id": "Cookie sesi dengan atribut aman",
          "en": "Session cookies with secure attributes"
        },
        "summary": {
          "id": "Set cookie sesi dengan HttpOnly, Secure, SameSite, dan cakupan path/domain seketat mungkin.",
          "en": "Set session cookies with HttpOnly, Secure, SameSite, and the narrowest path/domain scope."
        },
        "tags": [
          "cookie",
          "session",
          "xss",
          "csrf",
          "samesite"
        ]
      },
      {
        "id": "auth-short-lived-tokens",
        "priority": "must",
        "title": {
          "id": "Access token berumur pendek + refresh token rotation",
          "en": "Short-lived access tokens with refresh rotation"
        },
        "summary": {
          "id": "Access token cukup 5–15 menit. Refresh token diganti setiap dipakai dan bisa dicabut.",
          "en": "Keep access tokens to 5–15 minutes. Rotate refresh tokens on every use and make them revocable."
        },
        "tags": [
          "jwt",
          "token",
          "refresh token",
          "oauth",
          "rotation"
        ]
      },
      {
        "id": "auth-secure-reset",
        "priority": "must",
        "title": {
          "id": "Alur reset password yang aman",
          "en": "Secure password reset flow"
        },
        "summary": {
          "id": "Token reset acak, sekali pakai, berumur pendek, dan disimpan dalam bentuk hash.",
          "en": "Reset tokens must be random, single-use, short-lived, and stored hashed."
        },
        "tags": [
          "reset password",
          "token",
          "recovery",
          "host header"
        ]
      },
      {
        "id": "auth-mfa",
        "priority": "should",
        "title": {
          "id": "Dukung multi-factor authentication",
          "en": "Support multi-factor authentication"
        },
        "summary": {
          "id": "Sediakan MFA (passkey/WebAuthn atau TOTP) dan wajibkan untuk akun admin.",
          "en": "Offer MFA (passkeys/WebAuthn or TOTP) and require it for admin accounts."
        },
        "tags": [
          "mfa",
          "2fa",
          "webauthn",
          "passkey",
          "totp"
        ]
      },
      {
        "id": "auth-session-revocation",
        "priority": "should",
        "title": {
          "id": "Sesi bisa dilihat dan dicabut",
          "en": "Visible and revocable sessions"
        },
        "summary": {
          "id": "User bisa melihat perangkat yang sedang login dan logout dari semua perangkat.",
          "en": "Users can see which devices are signed in and sign out everywhere."
        },
        "tags": [
          "session",
          "logout",
          "revoke",
          "device"
        ]
      },
      {
        "id": "auth-use-standards",
        "priority": "should",
        "title": {
          "id": "Pakai standar dan library yang teruji",
          "en": "Use proven standards and libraries"
        },
        "summary": {
          "id": "Gunakan OpenID Connect / OAuth 2.1 lewat library atau identity provider yang matang.",
          "en": "Use OpenID Connect / OAuth 2.1 through mature libraries or identity providers."
        },
        "tags": [
          "oidc",
          "oauth",
          "sso",
          "pkce",
          "identity provider"
        ]
      }
    ]
  },
  {
    "id": "authorization",
    "code": "AZ",
    "name": {
      "id": "Authorization",
      "en": "Authorization"
    },
    "description": {
      "id": "Menentukan siapa boleh melakukan apa terhadap data mana: peran, kepemilikan objek, dan isolasi tenant.",
      "en": "Deciding who can do what to which data: roles, object ownership, and tenant isolation."
    },
    "file": "authorization",
    "practices": [
      {
        "id": "authz-deny-by-default",
        "priority": "must",
        "title": {
          "id": "Deny by default",
          "en": "Deny by default"
        },
        "summary": {
          "id": "Semua endpoint tertutup, kecuali yang diberi izin secara eksplisit.",
          "en": "Every endpoint is closed unless it is explicitly allowed."
        },
        "tags": [
          "default deny",
          "middleware",
          "access control"
        ]
      },
      {
        "id": "authz-server-side",
        "priority": "must",
        "title": {
          "id": "Cek izin di server, bukan di UI",
          "en": "Enforce permissions on the server, not the UI"
        },
        "summary": {
          "id": "Menyembunyikan tombol di frontend bukan kontrol akses. Setiap request wajib dicek di backend.",
          "en": "Hiding a button in the frontend is not access control. Every request must be checked on the backend."
        },
        "tags": [
          "backend",
          "access control",
          "trust boundary",
          "mass assignment"
        ]
      },
      {
        "id": "authz-object-level",
        "priority": "must",
        "title": {
          "id": "Cek kepemilikan di level data (cegah IDOR)",
          "en": "Check ownership at the object level (prevent IDOR)"
        },
        "summary": {
          "id": "Selain \"boleh akses endpoint ini?\", cek juga \"boleh akses record dengan ID ini?\".",
          "en": "Besides \"can you call this endpoint?\", also check \"can you access this specific record?\"."
        },
        "tags": [
          "idor",
          "bola",
          "owasp api",
          "ownership"
        ]
      },
      {
        "id": "authz-tenant-isolation",
        "priority": "must",
        "title": {
          "id": "Isolasi data antar tenant",
          "en": "Isolate data between tenants"
        },
        "summary": {
          "id": "Pada sistem multi-tenant, setiap query wajib terikat ke tenant milik user.",
          "en": "In multi-tenant systems, every query must be scoped to the user's tenant."
        },
        "tags": [
          "multi-tenant",
          "rls",
          "saas",
          "isolation",
          "postgres"
        ]
      },
      {
        "id": "authz-least-privilege",
        "priority": "must",
        "title": {
          "id": "Least privilege",
          "en": "Least privilege"
        },
        "summary": {
          "id": "Beri user, service, dan kredensial database izin sekecil yang benar-benar dibutuhkan.",
          "en": "Give users, services, and database credentials only the permissions they truly need."
        },
        "tags": [
          "least privilege",
          "iam",
          "role",
          "database user"
        ]
      },
      {
        "id": "authz-model-choice",
        "priority": "should",
        "title": {
          "id": "Pilih model izin yang tepat (RBAC / ABAC / ReBAC)",
          "en": "Pick the right permission model (RBAC / ABAC / ReBAC)"
        },
        "summary": {
          "id": "Mulai dari RBAC; pindah ke ABAC atau ReBAC saat aturan bergantung pada atribut atau relasi.",
          "en": "Start with RBAC; move to ABAC or ReBAC when rules depend on attributes or relationships."
        },
        "tags": [
          "rbac",
          "abac",
          "rebac",
          "permission model",
          "zanzibar"
        ]
      },
      {
        "id": "authz-centralize-policy",
        "priority": "should",
        "title": {
          "id": "Sentralisasi logika izin",
          "en": "Centralize permission logic"
        },
        "summary": {
          "id": "Taruh aturan izin di satu policy layer, bukan tersebar sebagai if-else di banyak handler.",
          "en": "Keep permission rules in one policy layer instead of scattered if-else checks in handlers."
        },
        "tags": [
          "policy",
          "opa",
          "cedar",
          "casbin"
        ]
      },
      {
        "id": "authz-fresh-permissions",
        "priority": "should",
        "title": {
          "id": "Jangan bekukan izin detail di token berumur panjang",
          "en": "Don't freeze detailed permissions in long-lived tokens"
        },
        "summary": {
          "id": "Izin yang dicabut harus segera berlaku. Simpan role ringkas di token dan cek izin detail ke sumber terbaru.",
          "en": "Revoked permissions must take effect quickly. Keep only coarse roles in tokens and check details against the latest source."
        },
        "tags": [
          "jwt",
          "claims",
          "revoke",
          "cache"
        ]
      },
      {
        "id": "authz-audit-trail",
        "priority": "should",
        "title": {
          "id": "Audit log untuk perubahan izin dan aksi sensitif",
          "en": "Audit log for permission changes and sensitive actions"
        },
        "summary": {
          "id": "Catat siapa memberi izin apa ke siapa, kapan, serta aksi sensitif seperti ekspor data.",
          "en": "Record who granted what to whom and when, plus sensitive actions like data exports."
        },
        "tags": [
          "audit",
          "compliance",
          "logging"
        ]
      }
    ]
  },
  {
    "id": "security",
    "code": "SE",
    "name": {
      "id": "Security Umum",
      "en": "Application Security"
    },
    "description": {
      "id": "Perlindungan dasar yang berlaku di semua layanan: secret, enkripsi, injection, XSS, CSRF, SSRF, dan dependency.",
      "en": "Baseline protections for every service: secrets, encryption, injection, XSS, CSRF, SSRF, and dependencies."
    },
    "file": "security",
    "practices": [
      {
        "id": "sec-secrets-manager",
        "priority": "must",
        "title": {
          "id": "Simpan secret di secret manager, bukan di repo",
          "en": "Keep secrets in a secret manager, not the repo"
        },
        "summary": {
          "id": "Password database, API key, dan private key disimpan di Vault, AWS Secrets Manager, atau sejenisnya.",
          "en": "Database passwords, API keys, and private keys live in Vault, AWS Secrets Manager, or similar."
        },
        "tags": [
          "secret",
          "vault",
          "api key",
          "gitleaks",
          "env"
        ]
      },
      {
        "id": "sec-tls-everywhere",
        "priority": "must",
        "title": {
          "id": "TLS di semua koneksi",
          "en": "TLS on every connection"
        },
        "summary": {
          "id": "Pakai HTTPS untuk publik dan TLS juga untuk koneksi internal ke database dan antar service.",
          "en": "Use HTTPS publicly, and TLS for internal links to databases and between services too."
        },
        "tags": [
          "tls",
          "https",
          "hsts",
          "encryption in transit",
          "mtls"
        ]
      },
      {
        "id": "sec-parameterized-queries",
        "priority": "must",
        "title": {
          "id": "Parameterized query untuk mencegah SQL injection",
          "en": "Parameterized queries to prevent SQL injection"
        },
        "summary": {
          "id": "Jangan pernah menyambung input user langsung ke string SQL.",
          "en": "Never concatenate user input into SQL strings."
        },
        "tags": [
          "sql injection",
          "owasp",
          "query",
          "orm"
        ]
      },
      {
        "id": "sec-output-encoding",
        "priority": "must",
        "title": {
          "id": "Encode output untuk mencegah XSS",
          "en": "Encode output to prevent XSS"
        },
        "summary": {
          "id": "Tampilkan data user sebagai teks, bukan HTML, dan pasang Content Security Policy.",
          "en": "Render user data as text, not HTML, and add a Content Security Policy."
        },
        "tags": [
          "xss",
          "csp",
          "escaping",
          "dompurify"
        ]
      },
      {
        "id": "sec-csrf",
        "priority": "must",
        "title": {
          "id": "Proteksi CSRF untuk autentikasi berbasis cookie",
          "en": "CSRF protection for cookie-based auth"
        },
        "summary": {
          "id": "Pakai SameSite cookie plus CSRF token atau cek header Origin untuk request yang mengubah data.",
          "en": "Use SameSite cookies plus CSRF tokens or Origin checks on state-changing requests."
        },
        "tags": [
          "csrf",
          "samesite",
          "origin",
          "cookie"
        ]
      },
      {
        "id": "sec-ssrf",
        "priority": "should",
        "title": {
          "id": "Cegah SSRF saat server mengambil URL dari user",
          "en": "Prevent SSRF when the server fetches user URLs"
        },
        "summary": {
          "id": "Fitur seperti preview link atau webhook harus menolak alamat internal dan metadata cloud.",
          "en": "Features like link previews or webhooks must block internal addresses and cloud metadata."
        },
        "tags": [
          "ssrf",
          "webhook",
          "metadata",
          "egress"
        ]
      },
      {
        "id": "sec-security-headers",
        "priority": "should",
        "title": {
          "id": "Pasang security header",
          "en": "Set security headers"
        },
        "summary": {
          "id": "Aktifkan CSP, HSTS, X-Content-Type-Options, Referrer-Policy, dan frame-ancestors.",
          "en": "Enable CSP, HSTS, X-Content-Type-Options, Referrer-Policy, and frame-ancestors."
        },
        "tags": [
          "headers",
          "csp",
          "hsts",
          "clickjacking"
        ]
      },
      {
        "id": "sec-dependency-scanning",
        "priority": "should",
        "title": {
          "id": "Scan dan update dependency secara rutin",
          "en": "Scan and update dependencies regularly"
        },
        "summary": {
          "id": "Aktifkan Dependabot/Renovate dan audit kerentanan di CI.",
          "en": "Enable Dependabot/Renovate and run vulnerability audits in CI."
        },
        "tags": [
          "dependency",
          "sca",
          "dependabot",
          "supply chain",
          "cve"
        ]
      },
      {
        "id": "sec-encryption-at-rest",
        "priority": "should",
        "title": {
          "id": "Enkripsi data saat disimpan",
          "en": "Encrypt data at rest"
        },
        "summary": {
          "id": "Aktifkan enkripsi disk/database dan enkripsi tambahan di level field untuk data sangat sensitif.",
          "en": "Enable disk/database encryption, plus field-level encryption for highly sensitive data."
        },
        "tags": [
          "encryption",
          "kms",
          "at rest",
          "pii"
        ]
      }
    ]
  },
  {
    "id": "supply-chain-security",
    "code": "SS",
    "name": {
      "id": "Supply Chain Security",
      "en": "Supply Chain Security"
    },
    "description": {
      "id": "Melindungi jalur dari kode sumber sampai artefak yang berjalan di production: dependency, pipeline CI, dan build.",
      "en": "Protecting the path from source code to the artifact running in production: dependencies, CI pipelines, and builds."
    },
    "file": "supplyChain",
    "practices": [
      {
        "id": "ss-lockfile-ci",
        "priority": "must",
        "title": {
          "id": "Commit lockfile dan install secara deterministik",
          "en": "Commit lockfiles and install deterministically"
        },
        "summary": {
          "id": "Simpan lockfile di repo dan gunakan perintah install yang patuh lockfile di CI (npm ci, pip install --require-hashes, go mod verify).",
          "en": "Keep lockfiles in the repo and use lockfile-respecting installs in CI (npm ci, pip install --require-hashes, go mod verify)."
        },
        "tags": [
          "lockfile",
          "npm ci",
          "reproducible build",
          "dependencies"
        ]
      },
      {
        "id": "ss-pin-actions",
        "priority": "must",
        "title": {
          "id": "Pin GitHub Actions ke commit SHA",
          "en": "Pin GitHub Actions to a commit SHA"
        },
        "summary": {
          "id": "Rujuk action pihak ketiga dengan SHA lengkap, bukan tag seperti @v4 yang bisa dipindahkan.",
          "en": "Reference third-party actions by full SHA, not tags like @v4 that can be moved."
        },
        "tags": [
          "github actions",
          "ci",
          "pinning",
          "sha"
        ]
      },
      {
        "id": "ss-ci-least-privilege",
        "priority": "must",
        "title": {
          "id": "Token CI dengan izin minimal dan tanpa kunci jangka panjang",
          "en": "Least-privilege CI tokens, no long-lived keys"
        },
        "summary": {
          "id": "Batasi izin token CI per job, dan pakai OIDC untuk deploy ke cloud alih-alih menyimpan access key permanen.",
          "en": "Restrict CI token permissions per job, and use OIDC for cloud deploys instead of storing permanent access keys."
        },
        "tags": [
          "ci",
          "oidc",
          "permissions",
          "secrets"
        ]
      },
      {
        "id": "ss-dependency-confusion",
        "priority": "should",
        "title": {
          "id": "Cegah dependency confusion dan typosquatting",
          "en": "Prevent dependency confusion and typosquatting"
        },
        "summary": {
          "id": "Pakai scope/namespace untuk paket internal, kunci registry per scope, dan periksa nama paket baru dengan teliti.",
          "en": "Use scopes/namespaces for internal packages, pin registries per scope, and check new package names carefully."
        },
        "tags": [
          "dependency confusion",
          "typosquatting",
          "registry",
          "npm"
        ]
      },
      {
        "id": "ss-sbom-signing",
        "priority": "should",
        "title": {
          "id": "SBOM dan tanda tangan artefak",
          "en": "SBOMs and signed artifacts"
        },
        "summary": {
          "id": "Buat daftar komponen (SBOM) untuk setiap build dan tandatangani image/artefak, lalu verifikasi sebelum deploy.",
          "en": "Generate a component list (SBOM) for every build, sign images/artifacts, and verify them before deploying."
        },
        "tags": [
          "sbom",
          "cosign",
          "sigstore",
          "slsa",
          "provenance"
        ]
      },
      {
        "id": "ss-minimal-images",
        "priority": "nice",
        "title": {
          "id": "Image container yang minimal",
          "en": "Minimal container images"
        },
        "summary": {
          "id": "Pakai base image kecil (distroless/alpine/slim) dan multi-stage build supaya tool build tidak ikut ke production.",
          "en": "Use small base images (distroless/alpine/slim) and multi-stage builds so build tools never ship to production."
        },
        "tags": [
          "container",
          "distroless",
          "multi-stage",
          "non-root"
        ]
      }
    ]
  },
  {
    "id": "privacy",
    "code": "PV",
    "name": {
      "id": "Privacy & Perlindungan Data",
      "en": "Privacy & Data Protection"
    },
    "description": {
      "id": "Mengelola data pribadi sesuai UU PDP (UU 27/2022) dan GDPR: kumpulkan seperlunya, lindungi, dan hormati hak pemilik data.",
      "en": "Handling personal data under laws like Indonesia's PDP Law and GDPR: collect only what you need, protect it, and honor data subject rights."
    },
    "file": "privacy",
    "practices": [
      {
        "id": "priv-minimization",
        "priority": "must",
        "title": {
          "id": "Minimalisasi data",
          "en": "Data minimization"
        },
        "summary": {
          "id": "Kumpulkan dan simpan hanya data yang benar-benar dibutuhkan untuk tujuan yang jelas.",
          "en": "Collect and keep only the data you truly need for a clear purpose."
        },
        "tags": [
          "minimization",
          "pii",
          "uu pdp",
          "gdpr"
        ]
      },
      {
        "id": "priv-classification",
        "priority": "should",
        "title": {
          "id": "Klasifikasi data",
          "en": "Data classification"
        },
        "summary": {
          "id": "Beri label tiap data: publik, internal, rahasia, atau sangat sensitif, lalu terapkan kontrol sesuai labelnya.",
          "en": "Label data as public, internal, confidential, or highly sensitive, and apply controls accordingly."
        },
        "tags": [
          "classification",
          "sensitive data",
          "data catalog"
        ]
      },
      {
        "id": "priv-retention",
        "priority": "must",
        "title": {
          "id": "Kebijakan retensi dan penghapusan",
          "en": "Retention and deletion policy"
        },
        "summary": {
          "id": "Tentukan berapa lama setiap jenis data disimpan, lalu hapus atau anonimkan secara otomatis.",
          "en": "Define how long each data type is kept, then delete or anonymize it automatically."
        },
        "tags": [
          "retention",
          "deletion",
          "anonymization"
        ]
      },
      {
        "id": "priv-subject-rights",
        "priority": "must",
        "title": {
          "id": "Dukung hak pemilik data",
          "en": "Support data subject rights"
        },
        "summary": {
          "id": "User bisa meminta salinan datanya, memperbaikinya, dan meminta datanya dihapus.",
          "en": "Users can request a copy of their data, correct it, and ask for deletion."
        },
        "tags": [
          "data subject rights",
          "right to erasure",
          "export",
          "dsar"
        ]
      },
      {
        "id": "priv-mask-nonprod",
        "priority": "must",
        "title": {
          "id": "Masking data di environment non-production",
          "en": "Mask data in non-production environments"
        },
        "summary": {
          "id": "Jangan salin data production apa adanya ke staging, development, atau laptop.",
          "en": "Don't copy production data as-is to staging, development, or laptops."
        },
        "tags": [
          "masking",
          "staging",
          "synthetic data",
          "anonymization"
        ]
      },
      {
        "id": "priv-consent",
        "priority": "should",
        "title": {
          "id": "Consent yang jelas dan tercatat",
          "en": "Clear, recorded consent"
        },
        "summary": {
          "id": "Minta persetujuan untuk tujuan spesifik, simpan buktinya, dan izinkan user menariknya kapan saja.",
          "en": "Ask consent for specific purposes, keep proof, and let users withdraw it at any time."
        },
        "tags": [
          "consent",
          "cookie",
          "marketing",
          "audit"
        ]
      },
      {
        "id": "priv-breach-response",
        "priority": "should",
        "title": {
          "id": "Rencana respons kebocoran data",
          "en": "Data breach response plan"
        },
        "summary": {
          "id": "Siapkan prosedur untuk mendeteksi, menahan, menyelidiki, dan melaporkan kebocoran sesuai tenggat hukum.",
          "en": "Prepare procedures to detect, contain, investigate, and report breaches within legal deadlines."
        },
        "tags": [
          "breach",
          "incident response",
          "notification",
          "uu pdp"
        ]
      }
    ]
  },
  {
    "id": "audit-log",
    "code": "AL",
    "name": {
      "id": "Audit Log & Compliance",
      "en": "Audit Log & Compliance"
    },
    "description": {
      "id": "Mencatat siapa melakukan apa, kapan, dan dari mana, dengan catatan yang lengkap, tidak bisa diubah diam-diam, dan siap dipakai untuk audit maupun investigasi.",
      "en": "Recording who did what, when, and from where, in a trail that is complete, tamper-evident, and ready for audits and investigations."
    },
    "file": "auditLog",
    "practices": [
      {
        "id": "al-what-to-log",
        "priority": "must",
        "title": {
          "id": "Catat field yang lengkap dan konsisten",
          "en": "Record complete, consistent fields"
        },
        "summary": {
          "id": "Setiap event punya pelaku, aksi, objek, waktu (UTC), asal (IP, user agent, request ID), dan hasilnya (berhasil atau ditolak).",
          "en": "Every event has the actor, action, target, time (UTC), origin (IP, user agent, request ID), and outcome (success or denied)."
        },
        "tags": [
          "audit trail",
          "actor",
          "impersonation",
          "compliance"
        ]
      },
      {
        "id": "al-reliable-write",
        "priority": "must",
        "title": {
          "id": "Event audit tidak boleh hilang",
          "en": "Audit events must not be lost"
        },
        "summary": {
          "id": "Tulis event audit di transaksi yang sama dengan perubahannya, atau lewat outbox, bukan dikirim begitu saja ke pipeline log.",
          "en": "Write audit events in the same transaction as the change, or through an outbox, not fire-and-forget to a log pipeline."
        },
        "tags": [
          "outbox",
          "transaction",
          "durability",
          "evidence"
        ]
      },
      {
        "id": "al-tamper-evident",
        "priority": "should",
        "title": {
          "id": "Buat audit log tahan manipulasi",
          "en": "Make the audit log tamper-evident"
        },
        "summary": {
          "id": "Audit log hanya bisa ditambah, tidak bisa diedit atau dihapus oleh aplikasi maupun admin biasa.",
          "en": "The audit log is append-only: neither the app nor regular admins can edit or delete entries."
        },
        "tags": [
          "append-only",
          "worm",
          "object lock",
          "hash chain"
        ]
      },
      {
        "id": "al-separate-app-logs",
        "priority": "should",
        "title": {
          "id": "Pisahkan dari log aplikasi",
          "en": "Keep it separate from application logs"
        },
        "summary": {
          "id": "Audit log punya skema, masa simpan, dan hak akses sendiri, tidak dicampur dengan log debug.",
          "en": "Audit logs have their own schema, retention, and access rights, not mixed with debug logs."
        },
        "tags": [
          "retention",
          "access control",
          "logging",
          "separation"
        ]
      },
      {
        "id": "al-privacy",
        "priority": "should",
        "title": {
          "id": "Jaga data sensitif di dalam audit log",
          "en": "Protect sensitive data inside the audit log"
        },
        "summary": {
          "id": "Jangan simpan password, token, atau nomor kartu lengkap, dan batasi data pribadi seperlunya.",
          "en": "Don't store passwords, tokens, or full card numbers, and keep personal data to the minimum needed."
        },
        "tags": [
          "pii",
          "masking",
          "data minimization",
          "retention"
        ]
      },
      {
        "id": "al-customer-access",
        "priority": "nice",
        "title": {
          "id": "Audit log untuk pelanggan dan alert",
          "en": "Customer-facing audit log and alerts"
        },
        "summary": {
          "id": "Admin pelanggan bisa mencari dan mengekspor audit log tenant-nya, dan aksi berisiko memicu alert.",
          "en": "Customer admins can search and export their tenant's audit log, and risky actions trigger alerts."
        },
        "tags": [
          "siem",
          "enterprise",
          "alerting",
          "export"
        ]
      }
    ]
  },
  {
    "id": "rate-limiting",
    "code": "RL",
    "name": {
      "id": "Rate Limiting & Abuse Prevention",
      "en": "Rate Limiting & Abuse Prevention"
    },
    "description": {
      "id": "Membatasi laju request supaya sistem tetap adil, stabil, dan tahan terhadap bot serta penyalahgunaan.",
      "en": "Limiting request rates to keep the system fair, stable, and resilient against bots and abuse."
    },
    "file": "rateLimiting",
    "practices": [
      {
        "id": "rl-choose-algorithm",
        "priority": "must",
        "title": {
          "id": "Pilih algoritma sesuai kebutuhan",
          "en": "Pick the right algorithm"
        },
        "summary": {
          "id": "Token bucket untuk mengizinkan burst; sliding window untuk batas yang lebih presisi.",
          "en": "Token bucket to allow bursts; sliding window for more precise limits."
        },
        "tags": [
          "token bucket",
          "sliding window",
          "algorithm"
        ]
      },
      {
        "id": "rl-key-strategy",
        "priority": "must",
        "title": {
          "id": "Tentukan kunci limit yang tepat",
          "en": "Choose the right limit key"
        },
        "summary": {
          "id": "Batasi per user/API key untuk request yang login, dan per IP untuk yang belum login.",
          "en": "Limit per user/API key for authenticated requests and per IP for anonymous ones."
        },
        "tags": [
          "rate limit key",
          "ip",
          "api key",
          "tenant"
        ]
      },
      {
        "id": "rl-headers-429",
        "priority": "must",
        "title": {
          "id": "Balas 429 dengan header yang informatif",
          "en": "Return 429 with informative headers"
        },
        "summary": {
          "id": "Sertakan Retry-After dan sisa kuota supaya client tahu kapan boleh mencoba lagi.",
          "en": "Include Retry-After and remaining quota so clients know when to try again."
        },
        "tags": [
          "429",
          "retry-after",
          "headers"
        ]
      },
      {
        "id": "rl-distributed",
        "priority": "should",
        "title": {
          "id": "Rate limit terdistribusi",
          "en": "Distributed rate limiting"
        },
        "summary": {
          "id": "Kalau ada banyak instance server, simpan counter di tempat bersama seperti Redis.",
          "en": "With many server instances, keep counters in a shared store such as Redis."
        },
        "tags": [
          "redis",
          "distributed",
          "atomic",
          "lua"
        ]
      },
      {
        "id": "rl-expensive-endpoints",
        "priority": "should",
        "title": {
          "id": "Limit lebih ketat untuk endpoint mahal",
          "en": "Stricter limits for expensive endpoints"
        },
        "summary": {
          "id": "Ekspor, laporan, search, upload, dan panggilan AI diberi batas terpisah yang lebih rendah.",
          "en": "Exports, reports, search, uploads, and AI calls get separate, lower limits."
        },
        "tags": [
          "cost",
          "export",
          "search",
          "weighted"
        ]
      },
      {
        "id": "rl-quota-plans",
        "priority": "nice",
        "title": {
          "id": "Kuota per paket langganan",
          "en": "Quotas per subscription plan"
        },
        "summary": {
          "id": "Bedakan kuota harian/bulanan untuk paket free, pro, dan enterprise.",
          "en": "Differentiate daily/monthly quotas for free, pro, and enterprise plans."
        },
        "tags": [
          "quota",
          "billing",
          "plan",
          "usage"
        ]
      },
      {
        "id": "rl-bot-protection",
        "priority": "should",
        "title": {
          "id": "Proteksi bot dan scraping",
          "en": "Bot and scraping protection"
        },
        "summary": {
          "id": "Deteksi pola tidak wajar dan tambahkan tantangan (CAPTCHA, proof-of-work) di titik rawan.",
          "en": "Detect unusual patterns and add challenges (CAPTCHA, proof-of-work) at sensitive points."
        },
        "tags": [
          "bot",
          "scraping",
          "captcha",
          "waf"
        ]
      }
    ]
  },
  {
    "id": "architecture",
    "code": "AR",
    "name": {
      "id": "Architecture & Service Boundaries",
      "en": "Architecture & Service Boundaries"
    },
    "description": {
      "id": "Menentukan bentuk sistem: kapan cukup satu aplikasi, kapan dipecah, dan bagaimana menarik batas antar bagian supaya tim bisa bergerak cepat.",
      "en": "Shaping the system: when one app is enough, when to split, and where to draw boundaries so teams can move fast."
    },
    "file": "architecture",
    "practices": [
      {
        "id": "arch-modular-monolith-first",
        "priority": "should",
        "title": {
          "id": "Mulai dari modular monolith",
          "en": "Start with a modular monolith"
        },
        "summary": {
          "id": "Satu aplikasi yang dibagi menjadi modul dengan batas jelas, sebelum memecah jadi microservice.",
          "en": "One application split into clearly bounded modules, before breaking it into microservices."
        },
        "tags": [
          "modular monolith",
          "microservices",
          "architecture"
        ]
      },
      {
        "id": "arch-split-reasons",
        "priority": "should",
        "title": {
          "id": "Pecah service karena alasan yang jelas",
          "en": "Split services for clear reasons"
        },
        "summary": {
          "id": "Pisahkan service kalau ada kebutuhan nyata: skala berbeda, tim berbeda, batas keamanan/regulasi, atau siklus rilis berbeda.",
          "en": "Split a service when there is a real need: different scale, different teams, a security/regulatory boundary, or a different release cycle."
        },
        "tags": [
          "microservices",
          "distributed monolith",
          "service boundaries"
        ]
      },
      {
        "id": "arch-bounded-context",
        "priority": "should",
        "title": {
          "id": "Tarik batas berdasarkan domain bisnis",
          "en": "Draw boundaries along business domains"
        },
        "summary": {
          "id": "Pakai konsep bounded context dari Domain-Driven Design: setiap bagian punya model dan bahasanya sendiri.",
          "en": "Use bounded contexts from Domain-Driven Design: each part owns its own model and language."
        },
        "tags": [
          "ddd",
          "bounded context",
          "domain",
          "event storming"
        ]
      },
      {
        "id": "arch-data-ownership",
        "priority": "must",
        "title": {
          "id": "Satu data, satu pemilik",
          "en": "One owner per dataset"
        },
        "summary": {
          "id": "Setiap tabel atau dataset dimiliki satu modul/service. Pihak lain membaca lewat API atau event, bukan query langsung.",
          "en": "Every table or dataset is owned by one module/service. Others read through APIs or events, not direct queries."
        },
        "tags": [
          "data ownership",
          "shared database",
          "coupling"
        ]
      },
      {
        "id": "arch-adr",
        "priority": "should",
        "title": {
          "id": "Catat keputusan arsitektur (ADR)",
          "en": "Record architecture decisions (ADRs)"
        },
        "summary": {
          "id": "Tulis keputusan penting dalam dokumen singkat: konteks, pilihan, keputusan, dan konsekuensinya.",
          "en": "Write important decisions as short documents: context, options, decision, and consequences."
        },
        "tags": [
          "adr",
          "documentation",
          "decision record"
        ]
      },
      {
        "id": "arch-team-alignment",
        "priority": "nice",
        "title": {
          "id": "Selaraskan batas sistem dengan tim",
          "en": "Align system boundaries with teams"
        },
        "summary": {
          "id": "Satu tim sebaiknya memiliki satu area sistem secara utuh, dari kode sampai on-call.",
          "en": "One team should fully own one area of the system, from code to on-call."
        },
        "tags": [
          "conways law",
          "ownership",
          "codeowners",
          "team topology"
        ]
      }
    ]
  },
  {
    "id": "api-design",
    "code": "AP",
    "name": {
      "id": "API Design",
      "en": "API Design"
    },
    "description": {
      "id": "Membuat API yang konsisten, aman dipanggil ulang, mudah dipakai, dan bisa berevolusi tanpa merusak client.",
      "en": "Building APIs that are consistent, safe to retry, easy to use, and able to evolve without breaking clients."
    },
    "file": "apiDesign",
    "practices": [
      {
        "id": "api-validate-input",
        "priority": "must",
        "title": {
          "id": "Validasi input di batas sistem",
          "en": "Validate input at the boundary"
        },
        "summary": {
          "id": "Validasi tipe, format, panjang, dan rentang setiap input sebelum diproses.",
          "en": "Validate type, format, length, and range of every input before processing it."
        },
        "tags": [
          "validation",
          "schema",
          "zod",
          "input"
        ]
      },
      {
        "id": "api-error-format",
        "priority": "must",
        "title": {
          "id": "Format error yang konsisten",
          "en": "Consistent error format"
        },
        "summary": {
          "id": "Semua error memakai satu struktur, misalnya Problem Details (RFC 9457).",
          "en": "Every error uses one structure, such as Problem Details (RFC 9457)."
        },
        "tags": [
          "error",
          "rfc 9457",
          "problem details",
          "status code"
        ]
      },
      {
        "id": "api-status-codes",
        "priority": "must",
        "title": {
          "id": "Pakai status HTTP yang tepat",
          "en": "Use the right HTTP status codes"
        },
        "summary": {
          "id": "Bedakan 400, 401, 403, 404, 409, 422, 429, dan 5xx sesuai artinya.",
          "en": "Distinguish 400, 401, 403, 404, 409, 422, 429, and 5xx by their meaning."
        },
        "tags": [
          "http",
          "status code",
          "rest"
        ]
      },
      {
        "id": "api-idempotency",
        "priority": "must",
        "title": {
          "id": "Idempotency key untuk operasi penting",
          "en": "Idempotency keys for critical operations"
        },
        "summary": {
          "id": "Request yang dikirim ulang (karena timeout atau klik dua kali) tidak boleh membuat order atau pembayaran dobel.",
          "en": "A retried request (from a timeout or double click) must not create a duplicate order or payment."
        },
        "tags": [
          "idempotency",
          "retry",
          "duplicate",
          "payment"
        ]
      },
      {
        "id": "api-pagination",
        "priority": "should",
        "title": {
          "id": "Pagination berbasis cursor",
          "en": "Cursor-based pagination"
        },
        "summary": {
          "id": "Untuk data besar atau yang sering berubah, pakai cursor, bukan OFFSET.",
          "en": "For large or fast-changing data, use cursors instead of OFFSET."
        },
        "tags": [
          "pagination",
          "cursor",
          "keyset",
          "offset"
        ]
      },
      {
        "id": "api-versioning",
        "priority": "should",
        "title": {
          "id": "Versioning dan kompatibilitas mundur",
          "en": "Versioning and backward compatibility"
        },
        "summary": {
          "id": "Perubahan yang merusak client hanya boleh di versi baru (misalnya /v2). Perubahan tambahan boleh di versi yang sama.",
          "en": "Breaking changes only go into a new version (e.g. /v2). Additive changes can stay in the same version."
        },
        "tags": [
          "versioning",
          "breaking change",
          "deprecation",
          "compatibility"
        ]
      },
      {
        "id": "api-contract-first",
        "priority": "should",
        "title": {
          "id": "Kontrak API terdokumentasi (OpenAPI)",
          "en": "Documented API contract (OpenAPI)"
        },
        "summary": {
          "id": "Tulis spesifikasi OpenAPI dan jadikan sumber kebenaran untuk dokumentasi, mock, dan test.",
          "en": "Write an OpenAPI spec and use it as the source of truth for docs, mocks, and tests."
        },
        "tags": [
          "openapi",
          "swagger",
          "contract",
          "documentation"
        ]
      },
      {
        "id": "api-limits",
        "priority": "should",
        "title": {
          "id": "Batasi ukuran payload dan waktu proses",
          "en": "Limit payload size and processing time"
        },
        "summary": {
          "id": "Tetapkan batas ukuran body, jumlah item per request, dan timeout di server.",
          "en": "Set limits on body size, items per request, and server-side timeouts."
        },
        "tags": [
          "payload",
          "timeout",
          "dos",
          "graphql"
        ]
      },
      {
        "id": "api-naming",
        "priority": "nice",
        "title": {
          "id": "Penamaan resource yang konsisten",
          "en": "Consistent resource naming"
        },
        "summary": {
          "id": "Pakai kata benda jamak, huruf kecil, dan satu gaya penamaan field (misalnya snake_case) di semua endpoint.",
          "en": "Use plural nouns, lowercase paths, and one field naming style (e.g. snake_case) everywhere."
        },
        "tags": [
          "naming",
          "rest",
          "convention",
          "iso 8601"
        ]
      }
    ]
  },
  {
    "id": "multi-tenancy",
    "code": "MT",
    "name": {
      "id": "Multi-tenancy & SaaS",
      "en": "Multi-tenancy & SaaS"
    },
    "description": {
      "id": "Melayani banyak pelanggan (tenant) di satu sistem tanpa data mereka bocor ke satu sama lain, dan tanpa satu tenant besar memperlambat yang lain.",
      "en": "Serving many customers (tenants) on one system without leaking their data to each other, and without one big tenant slowing everyone else down."
    },
    "file": "multiTenancy",
    "practices": [
      {
        "id": "mt-isolation-model",
        "priority": "must",
        "title": {
          "id": "Pilih model isolasi dengan sadar",
          "en": "Choose the isolation model deliberately"
        },
        "summary": {
          "id": "Tabel bersama dengan kolom tenant_id, schema per tenant, atau database per tenant. Masing-masing punya untung-rugi soal biaya, keamanan, dan operasional.",
          "en": "Shared tables with a tenant_id column, a schema per tenant, or a database per tenant. Each trades off cost, security, and operations differently."
        },
        "tags": [
          "isolation",
          "pool",
          "silo",
          "saas",
          "tenant"
        ]
      },
      {
        "id": "mt-enforce-filter",
        "priority": "must",
        "title": {
          "id": "Paksa filter tenant di lapisan data",
          "en": "Enforce tenant filtering at the data layer"
        },
        "summary": {
          "id": "Jangan mengandalkan developer selalu ingat menulis WHERE tenant_id. Pakai Row-Level Security atau repository yang otomatis menambahkan filter.",
          "en": "Don't rely on developers always remembering WHERE tenant_id. Use Row-Level Security or a repository layer that adds the filter automatically."
        },
        "tags": [
          "row level security",
          "postgres",
          "data leak",
          "tenant_id"
        ]
      },
      {
        "id": "mt-tenant-context",
        "priority": "must",
        "title": {
          "id": "Tentukan tenant sekali dari sumber tepercaya",
          "en": "Resolve the tenant once from a trusted source"
        },
        "summary": {
          "id": "Ambil tenant dari token yang sudah diverifikasi, lalu bawa di konteks request sampai ke background job, cache key, dan log.",
          "en": "Take the tenant from a verified token, then carry it in the request context through background jobs, cache keys, and logs."
        },
        "tags": [
          "tenant context",
          "cache key",
          "background jobs",
          "authorization"
        ]
      },
      {
        "id": "mt-noisy-neighbor",
        "priority": "should",
        "title": {
          "id": "Cegah noisy neighbor",
          "en": "Prevent noisy neighbors"
        },
        "summary": {
          "id": "Batasi pemakaian per tenant (rate limit, kuota, antrean yang adil) supaya satu tenant besar tidak memperlambat semua yang lain.",
          "en": "Cap usage per tenant (rate limits, quotas, fair queues) so one big tenant cannot slow everyone else down."
        },
        "tags": [
          "noisy neighbor",
          "quota",
          "fairness",
          "sharding"
        ]
      },
      {
        "id": "mt-lifecycle",
        "priority": "should",
        "title": {
          "id": "Otomatiskan siklus hidup tenant",
          "en": "Automate the tenant lifecycle"
        },
        "summary": {
          "id": "Pembuatan, export data, restore, dan penghapusan tenant dilakukan lewat proses otomatis yang teruji, bukan script manual.",
          "en": "Tenant creation, data export, restore, and deletion run through tested automation, not manual scripts."
        },
        "tags": [
          "provisioning",
          "offboarding",
          "export",
          "restore"
        ]
      },
      {
        "id": "mt-observability",
        "priority": "nice",
        "title": {
          "id": "Observability dan biaya per tenant",
          "en": "Per-tenant observability and cost"
        },
        "summary": {
          "id": "Sertakan ID tenant di log dan trace, dan ukur pemakaian resource per tenant.",
          "en": "Include the tenant ID in logs and traces, and measure resource usage per tenant."
        },
        "tags": [
          "observability",
          "cardinality",
          "cost",
          "tenant config"
        ]
      }
    ]
  },
  {
    "id": "database",
    "code": "DB",
    "name": {
      "id": "Database & Data",
      "en": "Database & Data"
    },
    "description": {
      "id": "Skema, migrasi, query, transaksi, dan backup supaya data tetap benar, cepat, dan bisa dipulihkan.",
      "en": "Schema, migrations, queries, transactions, and backups so data stays correct, fast, and recoverable."
    },
    "file": "database",
    "practices": [
      {
        "id": "db-safe-migrations",
        "priority": "must",
        "title": {
          "id": "Migrasi versioned dan backward compatible",
          "en": "Versioned, backward-compatible migrations"
        },
        "summary": {
          "id": "Semua perubahan skema lewat file migrasi di repo, dan aman dijalankan saat versi lama aplikasi masih hidup.",
          "en": "Every schema change goes through migration files in the repo and is safe while the old app version is still running."
        },
        "tags": [
          "migration",
          "schema",
          "expand contract",
          "zero downtime"
        ]
      },
      {
        "id": "db-indexes",
        "priority": "must",
        "title": {
          "id": "Index berdasarkan pola query",
          "en": "Index for your query patterns"
        },
        "summary": {
          "id": "Buat index untuk kolom yang sering dipakai di WHERE, JOIN, dan ORDER BY, lalu cek dengan EXPLAIN.",
          "en": "Index columns used in WHERE, JOIN, and ORDER BY, and confirm with EXPLAIN."
        },
        "tags": [
          "index",
          "explain",
          "query performance",
          "postgres"
        ]
      },
      {
        "id": "db-avoid-n-plus-one",
        "priority": "must",
        "title": {
          "id": "Hindari N+1 query",
          "en": "Avoid N+1 queries"
        },
        "summary": {
          "id": "Ambil data relasi dalam satu query (JOIN atau WHERE IN), bukan satu query per baris.",
          "en": "Fetch related data in one query (JOIN or WHERE IN), not one query per row."
        },
        "tags": [
          "n+1",
          "orm",
          "eager loading",
          "dataloader"
        ]
      },
      {
        "id": "db-transactions",
        "priority": "must",
        "title": {
          "id": "Gunakan transaksi untuk perubahan yang saling terkait",
          "en": "Use transactions for related changes"
        },
        "summary": {
          "id": "Perubahan yang harus berhasil atau gagal bersama dibungkus dalam satu transaksi.",
          "en": "Changes that must succeed or fail together go in one transaction."
        },
        "tags": [
          "transaction",
          "acid",
          "isolation",
          "consistency"
        ]
      },
      {
        "id": "db-optimistic-locking",
        "priority": "should",
        "title": {
          "id": "Optimistic locking untuk update bersamaan",
          "en": "Optimistic locking for concurrent updates"
        },
        "summary": {
          "id": "Tambahkan kolom version dan pastikan update gagal kalau datanya sudah diubah orang lain.",
          "en": "Add a version column and make updates fail if someone else changed the row first."
        },
        "tags": [
          "optimistic locking",
          "concurrency",
          "version",
          "lost update"
        ]
      },
      {
        "id": "db-connection-pool",
        "priority": "should",
        "title": {
          "id": "Atur connection pool dengan benar",
          "en": "Size the connection pool correctly"
        },
        "summary": {
          "id": "Batasi koneksi per instance supaya total koneksi tidak melebihi kemampuan database.",
          "en": "Cap connections per instance so the total stays within what the database can handle."
        },
        "tags": [
          "connection pool",
          "pgbouncer",
          "max connections"
        ]
      },
      {
        "id": "db-backup-restore",
        "priority": "must",
        "title": {
          "id": "Backup otomatis dan uji restore",
          "en": "Automated backups with tested restores"
        },
        "summary": {
          "id": "Backup tanpa uji restore belum bisa disebut backup.",
          "en": "A backup you've never restored isn't a backup yet."
        },
        "tags": [
          "backup",
          "restore",
          "pitr",
          "rto",
          "rpo",
          "disaster recovery"
        ]
      },
      {
        "id": "db-constraints",
        "priority": "should",
        "title": {
          "id": "Jaga integritas dengan constraint database",
          "en": "Enforce integrity with database constraints"
        },
        "summary": {
          "id": "Pakai NOT NULL, UNIQUE, FOREIGN KEY, dan CHECK, jangan hanya mengandalkan validasi di aplikasi.",
          "en": "Use NOT NULL, UNIQUE, FOREIGN KEY, and CHECK instead of relying only on app validation."
        },
        "tags": [
          "constraint",
          "unique",
          "foreign key",
          "integrity"
        ]
      },
      {
        "id": "db-retention",
        "priority": "nice",
        "title": {
          "id": "Atur retensi dan arsip data lama",
          "en": "Plan retention and archiving"
        },
        "summary": {
          "id": "Tentukan berapa lama data disimpan, lalu arsipkan atau hapus data yang sudah lewat masa simpan.",
          "en": "Decide how long data is kept, then archive or delete data past that period."
        },
        "tags": [
          "retention",
          "archive",
          "partition",
          "cleanup"
        ]
      }
    ]
  },
  {
    "id": "concurrency",
    "code": "CC",
    "name": {
      "id": "Concurrency & Konsistensi Data",
      "en": "Concurrency & Data Consistency"
    },
    "description": {
      "id": "Menjaga data tetap benar saat banyak request mengubah hal yang sama di waktu bersamaan: race condition, lost update, dan double booking.",
      "en": "Keeping data correct when many requests change the same thing at once: race conditions, lost updates, and double bookings."
    },
    "file": "concurrency",
    "practices": [
      {
        "id": "cc-atomic-update",
        "priority": "must",
        "title": {
          "id": "Gabungkan cek dan ubah dalam satu operasi atomik",
          "en": "Combine check and change into one atomic operation"
        },
        "summary": {
          "id": "Daripada baca dulu lalu tulis, biarkan database mengecek syaratnya di dalam UPDATE yang sama.",
          "en": "Instead of reading then writing, let the database check the condition inside the same UPDATE."
        },
        "tags": [
          "race condition",
          "atomic",
          "inventory",
          "flash sale"
        ]
      },
      {
        "id": "cc-constraints",
        "priority": "must",
        "title": {
          "id": "Jaga aturan bisnis dengan constraint database",
          "en": "Enforce business rules with database constraints"
        },
        "summary": {
          "id": "Pakai unique, check, dan exclusion constraint, bukan hanya pengecekan \"sudah ada belum?\" di aplikasi.",
          "en": "Use unique, check, and exclusion constraints, not just \"does it exist yet?\" checks in the app."
        },
        "tags": [
          "unique constraint",
          "exclusion constraint",
          "double booking",
          "postgres"
        ]
      },
      {
        "id": "cc-optimistic-locking",
        "priority": "should",
        "title": {
          "id": "Optimistic locking untuk form yang diedit lama",
          "en": "Optimistic locking for long-lived edits"
        },
        "summary": {
          "id": "Simpan kolom version, dan UPDATE hanya berhasil kalau version belum berubah sejak data dibaca.",
          "en": "Keep a version column, and the UPDATE only succeeds if the version is unchanged since the data was read."
        },
        "tags": [
          "optimistic locking",
          "version",
          "etag",
          "lost update"
        ]
      },
      {
        "id": "cc-pessimistic-locking",
        "priority": "should",
        "title": {
          "id": "Lock baris secukupnya dan sesingkat mungkin",
          "en": "Lock rows sparingly and briefly"
        },
        "summary": {
          "id": "Pakai SELECT ... FOR UPDATE untuk bagian kritis yang pendek, dengan urutan lock yang konsisten.",
          "en": "Use SELECT ... FOR UPDATE for short critical sections, with a consistent lock order."
        },
        "tags": [
          "select for update",
          "deadlock",
          "skip locked",
          "transactions"
        ]
      },
      {
        "id": "cc-isolation-levels",
        "priority": "should",
        "title": {
          "id": "Pahami isolation level yang dipakai",
          "en": "Know which isolation level you run on"
        },
        "summary": {
          "id": "Default Postgres adalah Read Committed dan MySQL InnoDB adalah Repeatable Read. Keduanya masih mengizinkan anomali seperti write skew.",
          "en": "Postgres defaults to Read Committed and MySQL InnoDB to Repeatable Read. Both still allow anomalies such as write skew."
        },
        "tags": [
          "isolation level",
          "serializable",
          "write skew",
          "retry"
        ]
      },
      {
        "id": "cc-distributed-locks",
        "priority": "nice",
        "title": {
          "id": "Hati-hati dengan distributed lock",
          "en": "Be careful with distributed locks"
        },
        "summary": {
          "id": "Hindari kalau bisa. Kalau terpaksa, pakai lease dengan TTL dan fencing token, dan jangan andalkan lock Redis untuk kebenaran data.",
          "en": "Avoid them if you can. If you must, use leases with TTLs and fencing tokens, and don't rely on Redis locks for correctness."
        },
        "tags": [
          "distributed lock",
          "fencing token",
          "redis",
          "lease"
        ]
      }
    ]
  },
  {
    "id": "caching",
    "code": "CA",
    "name": {
      "id": "Caching",
      "en": "Caching"
    },
    "description": {
      "id": "Mempercepat respons dan mengurangi beban dengan menyimpan hasil yang sering dipakai, tanpa menyajikan data yang salah.",
      "en": "Speeding up responses and cutting load by storing frequently used results, without serving wrong data."
    },
    "file": "caching",
    "practices": [
      {
        "id": "cache-aside",
        "priority": "should",
        "title": {
          "id": "Mulai dari pola cache-aside",
          "en": "Start with cache-aside"
        },
        "summary": {
          "id": "Aplikasi membaca cache dulu; kalau tidak ada, ambil dari database lalu simpan ke cache.",
          "en": "The app reads the cache first; on a miss it reads the database and fills the cache."
        },
        "tags": [
          "cache-aside",
          "redis",
          "pattern"
        ]
      },
      {
        "id": "cache-ttl-jitter",
        "priority": "must",
        "title": {
          "id": "Selalu pakai TTL, tambahkan jitter",
          "en": "Always set a TTL, add jitter"
        },
        "summary": {
          "id": "Setiap key punya masa kedaluwarsa, dan TTL diberi sedikit variasi acak.",
          "en": "Every key expires, and TTLs get a little random variation."
        },
        "tags": [
          "ttl",
          "jitter",
          "expiry"
        ]
      },
      {
        "id": "cache-stampede",
        "priority": "should",
        "title": {
          "id": "Cegah cache stampede",
          "en": "Prevent cache stampedes"
        },
        "summary": {
          "id": "Saat key populer kedaluwarsa, pastikan hanya satu request yang membangun ulang nilainya.",
          "en": "When a hot key expires, make sure only one request rebuilds it."
        },
        "tags": [
          "stampede",
          "thundering herd",
          "singleflight",
          "lock"
        ]
      },
      {
        "id": "cache-no-personal-shared",
        "priority": "must",
        "title": {
          "id": "Jangan simpan data pribadi di cache bersama",
          "en": "Don't put personal data in shared caches"
        },
        "summary": {
          "id": "Respons yang berisi data user tidak boleh di-cache di CDN atau dengan key yang tidak menyertakan user/tenant.",
          "en": "Responses with user data must not be cached at the CDN or under keys without the user/tenant."
        },
        "tags": [
          "privacy",
          "cdn",
          "cache key",
          "cache-control"
        ]
      },
      {
        "id": "cache-key-versioning",
        "priority": "should",
        "title": {
          "id": "Versi di key cache",
          "en": "Version your cache keys"
        },
        "summary": {
          "id": "Sertakan versi format data di key, misalnya product:v2:123.",
          "en": "Include a data format version in the key, e.g. product:v2:123."
        },
        "tags": [
          "cache key",
          "versioning",
          "deploy"
        ]
      },
      {
        "id": "cache-http-headers",
        "priority": "should",
        "title": {
          "id": "Manfaatkan HTTP caching dan ETag",
          "en": "Use HTTP caching and ETags"
        },
        "summary": {
          "id": "Atur Cache-Control untuk aset statis dan pakai ETag untuk respons API yang jarang berubah.",
          "en": "Set Cache-Control on static assets and use ETags for rarely changing API responses."
        },
        "tags": [
          "http cache",
          "etag",
          "cdn",
          "cache-control"
        ]
      },
      {
        "id": "cache-measure",
        "priority": "nice",
        "title": {
          "id": "Ukur hit rate dan ukuran cache",
          "en": "Measure hit rate and cache size"
        },
        "summary": {
          "id": "Pantau hit ratio, eviction, dan pemakaian memori cache.",
          "en": "Monitor hit ratio, evictions, and cache memory usage."
        },
        "tags": [
          "hit rate",
          "metrics",
          "eviction",
          "redis"
        ]
      }
    ]
  },
  {
    "id": "search",
    "code": "SR",
    "name": {
      "id": "Search",
      "en": "Search"
    },
    "description": {
      "id": "Pencarian teks yang cepat, relevan, dan tetap menghormati izin akses.",
      "en": "Text search that is fast, relevant, and respects access permissions."
    },
    "file": "search",
    "practices": [
      {
        "id": "search-right-tool",
        "priority": "should",
        "title": {
          "id": "Pakai search engine saat LIKE tidak cukup",
          "en": "Use a search engine when LIKE is not enough"
        },
        "summary": {
          "id": "Untuk pencarian teks bebas, typo, dan ranking relevansi, pakai full-text search atau search engine, bukan LIKE '%kata%'.",
          "en": "For free-text search, typos, and relevance ranking, use full-text search or a search engine, not LIKE '%word%'."
        },
        "tags": [
          "full text search",
          "elasticsearch",
          "opensearch",
          "meilisearch",
          "pg_trgm"
        ]
      },
      {
        "id": "search-sync-index",
        "priority": "must",
        "title": {
          "id": "Sinkronisasi index yang andal",
          "en": "Reliable index synchronization"
        },
        "summary": {
          "id": "Perbarui index lewat event (outbox/CDC), bukan dual write dari kode aplikasi.",
          "en": "Update the index through events (outbox/CDC), not dual writes from app code."
        },
        "tags": [
          "cdc",
          "outbox",
          "sync",
          "indexing"
        ]
      },
      {
        "id": "search-permission-filter",
        "priority": "must",
        "title": {
          "id": "Terapkan izin akses di hasil search",
          "en": "Apply permissions to search results"
        },
        "summary": {
          "id": "Hasil search hanya boleh berisi dokumen yang memang boleh dilihat user.",
          "en": "Search results may only contain documents the user is allowed to see."
        },
        "tags": [
          "authorization",
          "filter",
          "tenant",
          "data leak"
        ]
      },
      {
        "id": "search-zero-downtime-reindex",
        "priority": "should",
        "title": {
          "id": "Reindex tanpa downtime dengan alias",
          "en": "Zero-downtime reindex with aliases"
        },
        "summary": {
          "id": "Bangun index baru di samping index lama, lalu pindahkan alias setelah selesai.",
          "en": "Build the new index next to the old one, then switch the alias when done."
        },
        "tags": [
          "reindex",
          "alias",
          "mapping",
          "zero downtime"
        ]
      },
      {
        "id": "search-debounce",
        "priority": "should",
        "title": {
          "id": "Debounce dan batasi query autocomplete",
          "en": "Debounce and limit autocomplete queries"
        },
        "summary": {
          "id": "Tunggu user berhenti mengetik sebentar (sekitar 200–300 ms) sebelum mengirim query.",
          "en": "Wait for a short typing pause (around 200–300 ms) before sending a query."
        },
        "tags": [
          "debounce",
          "autocomplete",
          "frontend"
        ]
      },
      {
        "id": "search-guard-heavy-queries",
        "priority": "nice",
        "title": {
          "id": "Lindungi dari query yang terlalu berat",
          "en": "Guard against overly heavy queries"
        },
        "summary": {
          "id": "Batasi ukuran halaman, kedalaman pagination, wildcard di depan, dan agregasi besar.",
          "en": "Cap page size, pagination depth, leading wildcards, and large aggregations."
        },
        "tags": [
          "performance",
          "pagination",
          "timeout",
          "aggregation"
        ]
      }
    ]
  },
  {
    "id": "file-storage",
    "code": "FS",
    "name": {
      "id": "File Storage & Upload",
      "en": "File Storage & Upload"
    },
    "description": {
      "id": "Menerima, memeriksa, menyimpan, dan membagikan file dengan aman dan hemat biaya.",
      "en": "Accepting, checking, storing, and sharing files safely and cost-effectively."
    },
    "file": "fileStorage",
    "practices": [
      {
        "id": "fs-presigned-upload",
        "priority": "should",
        "title": {
          "id": "Upload langsung ke object storage",
          "en": "Upload directly to object storage"
        },
        "summary": {
          "id": "Pakai presigned URL supaya file besar tidak melewati server aplikasi.",
          "en": "Use presigned URLs so large files don't pass through your app servers."
        },
        "tags": [
          "presigned url",
          "s3",
          "upload",
          "object storage"
        ]
      },
      {
        "id": "fs-validate-content",
        "priority": "must",
        "title": {
          "id": "Validasi tipe file dari isinya",
          "en": "Validate file type from its content"
        },
        "summary": {
          "id": "Cek magic bytes isi file, jangan percaya ekstensi atau Content-Type dari client.",
          "en": "Check the file's magic bytes; don't trust the extension or the client's Content-Type."
        },
        "tags": [
          "file validation",
          "magic bytes",
          "mime",
          "allowlist"
        ]
      },
      {
        "id": "fs-malware-scan",
        "priority": "should",
        "title": {
          "id": "Scan malware untuk file dari user",
          "en": "Scan user files for malware"
        },
        "summary": {
          "id": "File yang akan diunduh user lain harus di-scan dulu sebelum ditandai aman.",
          "en": "Files other users will download must be scanned before being marked safe."
        },
        "tags": [
          "malware",
          "clamav",
          "quarantine"
        ]
      },
      {
        "id": "fs-private-bucket",
        "priority": "must",
        "title": {
          "id": "Bucket privat dan signed URL untuk akses",
          "en": "Private buckets and signed URLs for access"
        },
        "summary": {
          "id": "Jangan jadikan bucket publik. Bagikan file lewat signed URL yang berumur pendek setelah cek izin.",
          "en": "Don't make buckets public. Share files via short-lived signed URLs after a permission check."
        },
        "tags": [
          "bucket",
          "signed url",
          "public access",
          "s3"
        ]
      },
      {
        "id": "fs-random-names",
        "priority": "should",
        "title": {
          "id": "Nama file acak di storage",
          "en": "Random object names in storage"
        },
        "summary": {
          "id": "Simpan file dengan key acak (UUID) dan simpan nama asli di database.",
          "en": "Store objects under random keys (UUIDs) and keep the original name in the database."
        },
        "tags": [
          "path traversal",
          "uuid",
          "naming"
        ]
      },
      {
        "id": "fs-strip-metadata",
        "priority": "nice",
        "title": {
          "id": "Hapus metadata EXIF dari foto",
          "en": "Strip EXIF metadata from photos"
        },
        "summary": {
          "id": "Buang lokasi GPS dan info perangkat sebelum foto ditampilkan ke orang lain.",
          "en": "Remove GPS location and device info before photos are shown to others."
        },
        "tags": [
          "exif",
          "gps",
          "privacy",
          "image"
        ]
      },
      {
        "id": "fs-lifecycle",
        "priority": "nice",
        "title": {
          "id": "Lifecycle policy untuk file lama",
          "en": "Lifecycle policies for old files"
        },
        "summary": {
          "id": "Pindahkan file lama ke storage yang lebih murah dan hapus file sementara secara otomatis.",
          "en": "Move old files to cheaper storage tiers and delete temporary files automatically."
        },
        "tags": [
          "lifecycle",
          "cost",
          "storage class",
          "cleanup"
        ]
      }
    ]
  },
  {
    "id": "scalability",
    "code": "SC",
    "name": {
      "id": "Scalability",
      "en": "Scalability"
    },
    "description": {
      "id": "Merancang sistem yang bisa menangani lebih banyak user dan data dengan menambah sumber daya, bukan menulis ulang.",
      "en": "Designing systems that handle more users and data by adding resources, not rewriting."
    },
    "file": "scalability",
    "practices": [
      {
        "id": "scale-stateless",
        "priority": "must",
        "title": {
          "id": "Buat service stateless",
          "en": "Make services stateless"
        },
        "summary": {
          "id": "Simpan sesi, upload, dan state lain di luar instance (Redis, database, object storage).",
          "en": "Keep sessions, uploads, and other state outside the instance (Redis, database, object storage)."
        },
        "tags": [
          "stateless",
          "horizontal scaling",
          "12 factor"
        ]
      },
      {
        "id": "scale-horizontal-autoscale",
        "priority": "should",
        "title": {
          "id": "Horizontal scaling dengan autoscaling",
          "en": "Horizontal scaling with autoscaling"
        },
        "summary": {
          "id": "Tambah jumlah instance berdasarkan metrik seperti CPU, latency, atau panjang antrian.",
          "en": "Add instances based on metrics like CPU, latency, or queue length."
        },
        "tags": [
          "autoscaling",
          "hpa",
          "horizontal",
          "kubernetes"
        ]
      },
      {
        "id": "scale-async-heavy-work",
        "priority": "must",
        "title": {
          "id": "Pindahkan pekerjaan berat ke background",
          "en": "Move heavy work to the background"
        },
        "summary": {
          "id": "Kirim email, generate PDF, resize gambar, dan proses lambat lain lewat queue.",
          "en": "Send emails, generate PDFs, resize images, and other slow work through a queue."
        },
        "tags": [
          "async",
          "queue",
          "202 accepted",
          "worker"
        ]
      },
      {
        "id": "scale-read-replicas",
        "priority": "should",
        "title": {
          "id": "Read replica untuk beban baca",
          "en": "Read replicas for read-heavy load"
        },
        "summary": {
          "id": "Arahkan query baca yang berat (laporan, listing) ke replica, tulis tetap ke primary.",
          "en": "Send heavy reads (reports, listings) to replicas while writes stay on the primary."
        },
        "tags": [
          "read replica",
          "replication lag",
          "database scaling"
        ]
      },
      {
        "id": "scale-partitioning",
        "priority": "nice",
        "title": {
          "id": "Partisi/sharding saat benar-benar perlu",
          "en": "Partition or shard only when truly needed"
        },
        "summary": {
          "id": "Coba index, cache, replica, dan partisi tabel dulu sebelum sharding antar database.",
          "en": "Try indexes, caching, replicas, and table partitioning before sharding across databases."
        },
        "tags": [
          "sharding",
          "partitioning",
          "shard key",
          "hotspot"
        ]
      },
      {
        "id": "scale-cdn",
        "priority": "should",
        "title": {
          "id": "Sajikan aset statis lewat CDN",
          "en": "Serve static assets via a CDN"
        },
        "summary": {
          "id": "Gambar, JS, CSS, dan file publik dikirim dari CDN yang dekat dengan user.",
          "en": "Images, JS, CSS, and public files are served from a CDN close to users."
        },
        "tags": [
          "cdn",
          "static assets",
          "latency"
        ]
      },
      {
        "id": "scale-load-test",
        "priority": "should",
        "title": {
          "id": "Capacity planning dan load test",
          "en": "Capacity planning and load testing"
        },
        "summary": {
          "id": "Ketahui batas sistem sebelum user yang menemukannya, misalnya menjelang promo besar.",
          "en": "Know your limits before users find them, e.g. ahead of a big promotion."
        },
        "tags": [
          "load test",
          "k6",
          "capacity planning",
          "p99"
        ]
      },
      {
        "id": "scale-backpressure",
        "priority": "should",
        "title": {
          "id": "Terapkan backpressure dan load shedding",
          "en": "Apply backpressure and load shedding"
        },
        "summary": {
          "id": "Saat kewalahan, tolak sebagian request dengan cepat daripada semua request jadi lambat.",
          "en": "When overloaded, reject some requests quickly instead of making every request slow."
        },
        "tags": [
          "backpressure",
          "load shedding",
          "overload",
          "concurrency limit"
        ]
      }
    ]
  },
  {
    "id": "reliability",
    "code": "RE",
    "name": {
      "id": "Reliability & Resilience",
      "en": "Reliability & Resilience"
    },
    "description": {
      "id": "Membuat sistem tetap berjalan (walau terbatas) saat ada komponen yang lambat, error, atau mati.",
      "en": "Keeping the system running, even in a reduced mode, when components are slow, failing, or down."
    },
    "file": "reliability",
    "practices": [
      {
        "id": "rel-timeouts",
        "priority": "must",
        "title": {
          "id": "Timeout di setiap panggilan keluar",
          "en": "Timeouts on every outbound call"
        },
        "summary": {
          "id": "HTTP client, query database, dan panggilan antar service wajib punya timeout yang eksplisit.",
          "en": "HTTP clients, database queries, and service calls all need explicit timeouts."
        },
        "tags": [
          "timeout",
          "deadline",
          "context",
          "hang"
        ]
      },
      {
        "id": "rel-retry-backoff",
        "priority": "must",
        "title": {
          "id": "Retry dengan exponential backoff + jitter",
          "en": "Retries with exponential backoff + jitter"
        },
        "summary": {
          "id": "Ulangi hanya error sementara, beri jeda yang makin panjang dan acak, dan batasi jumlah percobaan.",
          "en": "Retry only transient errors, with growing randomized delays and a capped number of attempts."
        },
        "tags": [
          "retry",
          "backoff",
          "jitter",
          "retry storm"
        ]
      },
      {
        "id": "rel-circuit-breaker",
        "priority": "should",
        "title": {
          "id": "Circuit breaker untuk dependency yang bermasalah",
          "en": "Circuit breakers for failing dependencies"
        },
        "summary": {
          "id": "Berhenti sementara memanggil dependency yang terus gagal, lalu coba lagi secara bertahap.",
          "en": "Temporarily stop calling a dependency that keeps failing, then retry gradually."
        },
        "tags": [
          "circuit breaker",
          "fail fast",
          "fallback"
        ]
      },
      {
        "id": "rel-graceful-degradation",
        "priority": "should",
        "title": {
          "id": "Graceful degradation",
          "en": "Graceful degradation"
        },
        "summary": {
          "id": "Saat fitur pendukung gagal, fitur utama tetap jalan.",
          "en": "When a supporting feature fails, the core feature keeps working."
        },
        "tags": [
          "degradation",
          "fallback",
          "feature flag"
        ]
      },
      {
        "id": "rel-bulkhead",
        "priority": "nice",
        "title": {
          "id": "Bulkhead: pisahkan sumber daya",
          "en": "Bulkheads: isolate resources"
        },
        "summary": {
          "id": "Beri pool koneksi/thread terpisah per dependency supaya satu yang lambat tidak menghabiskan semuanya.",
          "en": "Give each dependency its own connection/thread pool so one slow dependency cannot drain them all."
        },
        "tags": [
          "bulkhead",
          "isolation",
          "semaphore"
        ]
      },
      {
        "id": "rel-health-checks",
        "priority": "must",
        "title": {
          "id": "Health check liveness dan readiness",
          "en": "Liveness and readiness health checks"
        },
        "summary": {
          "id": "Pisahkan \"proses masih hidup?\" (liveness) dari \"siap menerima trafik?\" (readiness).",
          "en": "Separate \"is the process alive?\" (liveness) from \"ready for traffic?\" (readiness)."
        },
        "tags": [
          "health check",
          "liveness",
          "readiness",
          "kubernetes"
        ]
      },
      {
        "id": "rel-graceful-shutdown",
        "priority": "must",
        "title": {
          "id": "Graceful shutdown",
          "en": "Graceful shutdown"
        },
        "summary": {
          "id": "Saat menerima SIGTERM, berhenti menerima request baru, selesaikan yang berjalan, lalu keluar.",
          "en": "On SIGTERM, stop accepting new requests, finish in-flight work, then exit."
        },
        "tags": [
          "graceful shutdown",
          "sigterm",
          "deploy"
        ]
      },
      {
        "id": "rel-slo",
        "priority": "should",
        "title": {
          "id": "Tetapkan SLO dan error budget",
          "en": "Define SLOs and an error budget"
        },
        "summary": {
          "id": "Sepakati target keandalan yang terukur, misalnya 99,9% request sukses di bawah 300 ms.",
          "en": "Agree on measurable reliability targets, e.g. 99.9% of requests succeed under 300 ms."
        },
        "tags": [
          "slo",
          "sla",
          "sli",
          "error budget"
        ]
      },
      {
        "id": "rel-no-spof",
        "priority": "should",
        "title": {
          "id": "Hilangkan single point of failure",
          "en": "Remove single points of failure"
        },
        "summary": {
          "id": "Komponen penting berjalan minimal dua dan tersebar di beberapa availability zone.",
          "en": "Critical components run at least twice and across multiple availability zones."
        },
        "tags": [
          "spof",
          "multi-az",
          "failover",
          "disaster recovery"
        ]
      }
    ]
  },
  {
    "id": "multi-region",
    "code": "MR",
    "name": {
      "id": "Multi-region & Disaster Recovery",
      "en": "Multi-region & Disaster Recovery"
    },
    "description": {
      "id": "Bertahan saat satu data center atau region mati, dan memulihkan sistem sesuai target yang sudah disepakati bisnis.",
      "en": "Surviving the loss of a data center or region, and recovering within targets agreed with the business."
    },
    "file": "multiRegion",
    "practices": [
      {
        "id": "mr-rto-rpo",
        "priority": "must",
        "title": {
          "id": "Sepakati RTO dan RPO per layanan",
          "en": "Agree on RTO and RPO per service"
        },
        "summary": {
          "id": "RTO: berapa lama layanan boleh mati. RPO: berapa banyak data (dalam menit) yang boleh hilang.",
          "en": "RTO: how long a service may be down. RPO: how much data (in minutes) may be lost."
        },
        "tags": [
          "rto",
          "rpo",
          "disaster recovery",
          "business continuity"
        ]
      },
      {
        "id": "mr-strategy",
        "priority": "should",
        "title": {
          "id": "Pilih strategi DR sesuai target",
          "en": "Pick a DR strategy that fits the targets"
        },
        "summary": {
          "id": "Backup & restore, pilot light, warm standby, atau active-active, masing-masing dengan biaya dan waktu pulih yang berbeda.",
          "en": "Backup & restore, pilot light, warm standby, or active-active, each with different cost and recovery time."
        },
        "tags": [
          "pilot light",
          "warm standby",
          "active-active",
          "dr strategy"
        ]
      },
      {
        "id": "mr-replication",
        "priority": "should",
        "title": {
          "id": "Pahami konsekuensi replikasi lintas region",
          "en": "Understand cross-region replication trade-offs"
        },
        "summary": {
          "id": "Replikasi async cepat tapi bisa kehilangan data saat failover; replikasi sync aman tapi menambah latency setiap tulis.",
          "en": "Async replication is fast but can lose data on failover; sync replication is safe but adds latency to every write."
        },
        "tags": [
          "replication",
          "latency",
          "consistency",
          "conflict resolution"
        ]
      },
      {
        "id": "mr-failover-drill",
        "priority": "must",
        "title": {
          "id": "Latih failover secara rutin",
          "en": "Rehearse failover regularly"
        },
        "summary": {
          "id": "Jalankan simulasi pindah region terjadwal, ukur waktunya, dan perbaiki runbook-nya.",
          "en": "Run scheduled region-failover drills, time them, and improve the runbook."
        },
        "tags": [
          "failover",
          "game day",
          "dr drill",
          "dns ttl"
        ]
      },
      {
        "id": "mr-data-residency",
        "priority": "should",
        "title": {
          "id": "Patuhi aturan lokasi data",
          "en": "Respect data residency rules"
        },
        "summary": {
          "id": "Pastikan data (termasuk backup dan replika) disimpan di lokasi yang diizinkan regulasi dan kontrak.",
          "en": "Make sure data, including backups and replicas, lives only where regulations and contracts allow."
        },
        "tags": [
          "data residency",
          "compliance",
          "sovereignty",
          "region"
        ]
      },
      {
        "id": "mr-dependencies",
        "priority": "nice",
        "title": {
          "id": "Cek dependency yang hanya ada di satu region",
          "en": "Check single-region dependencies"
        },
        "summary": {
          "id": "Pastikan layanan pendukung (secret manager, container registry, layanan pihak ketiga) juga tersedia saat region utama mati.",
          "en": "Make sure supporting services (secret manager, container registry, third parties) are still reachable when the primary region is down."
        },
        "tags": [
          "dependencies",
          "registry",
          "secrets",
          "single point of failure"
        ]
      }
    ]
  },
  {
    "id": "distributed-transactions",
    "code": "DT",
    "name": {
      "id": "Distributed Transactions (Saga)",
      "en": "Distributed Transactions (Saga)"
    },
    "description": {
      "id": "Menjaga konsistensi proses bisnis yang melibatkan beberapa service, saat transaksi database biasa tidak bisa dipakai.",
      "en": "Keeping multi-service business processes consistent when a regular database transaction is not an option."
    },
    "file": "distributedTransactions",
    "practices": [
      {
        "id": "dt-avoid-2pc",
        "priority": "should",
        "title": {
          "id": "Hindari two-phase commit lintas service",
          "en": "Avoid two-phase commit across services"
        },
        "summary": {
          "id": "Pakai saga (rangkaian transaksi lokal + kompensasi) daripada 2PC yang mengunci banyak service sekaligus.",
          "en": "Use sagas (local transactions + compensation) instead of 2PC, which locks many services at once."
        },
        "tags": [
          "2pc",
          "saga",
          "eventual consistency",
          "service boundaries"
        ]
      },
      {
        "id": "dt-compensation",
        "priority": "must",
        "title": {
          "id": "Setiap langkah punya aksi kompensasi",
          "en": "Every step has a compensating action"
        },
        "summary": {
          "id": "Untuk setiap langkah yang mengubah data, definisikan cara membatalkannya secara bisnis.",
          "en": "For every step that changes data, define how to undo it in business terms."
        },
        "tags": [
          "compensation",
          "rollback",
          "refund",
          "saga"
        ]
      },
      {
        "id": "dt-orchestration-vs-choreography",
        "priority": "should",
        "title": {
          "id": "Pilih orkestrasi atau koreografi dengan sadar",
          "en": "Choose orchestration or choreography deliberately"
        },
        "summary": {
          "id": "Koreografi: service saling bereaksi lewat event. Orkestrasi: satu koordinator mengatur urutan langkah.",
          "en": "Choreography: services react to each other’s events. Orchestration: one coordinator drives the steps."
        },
        "tags": [
          "orchestration",
          "choreography",
          "temporal",
          "workflow engine"
        ]
      },
      {
        "id": "dt-idempotent-steps",
        "priority": "must",
        "title": {
          "id": "Semua langkah idempotent",
          "en": "All steps are idempotent"
        },
        "summary": {
          "id": "Setiap langkah dan kompensasi aman dijalankan lebih dari sekali dengan ID saga/langkah yang sama.",
          "en": "Every step and compensation is safe to run more than once with the same saga/step ID."
        },
        "tags": [
          "idempotency",
          "saga id",
          "retry"
        ]
      },
      {
        "id": "dt-state-persisted",
        "priority": "must",
        "title": {
          "id": "Simpan state saga secara persisten",
          "en": "Persist saga state"
        },
        "summary": {
          "id": "Catat langkah mana yang sudah selesai, sedang berjalan, atau gagal, supaya proses bisa dilanjutkan setelah crash.",
          "en": "Record which steps are done, running, or failed so the process can resume after a crash."
        },
        "tags": [
          "state machine",
          "persistence",
          "recovery",
          "timeout"
        ]
      },
      {
        "id": "dt-observability",
        "priority": "should",
        "title": {
          "id": "Lacak saga dari awal sampai akhir",
          "en": "Trace sagas end to end"
        },
        "summary": {
          "id": "Tampilkan status setiap saga dan langkahnya, dan hubungkan dengan trace ID.",
          "en": "Show the status of each saga and its steps, linked to trace IDs."
        },
        "tags": [
          "observability",
          "tracing",
          "support",
          "admin tools"
        ]
      }
    ]
  },
  {
    "id": "messaging",
    "code": "MQ",
    "name": {
      "id": "Messaging & Event",
      "en": "Messaging & Events"
    },
    "description": {
      "id": "Komunikasi asinkron lewat queue dan event: aman dari pesan dobel, pesan hilang, dan pesan rusak.",
      "en": "Asynchronous communication through queues and events, safe against duplicate, lost, and malformed messages."
    },
    "file": "messaging",
    "practices": [
      {
        "id": "mq-idempotent-consumer",
        "priority": "must",
        "title": {
          "id": "Consumer harus idempotent",
          "en": "Consumers must be idempotent"
        },
        "summary": {
          "id": "Anggap setiap pesan bisa datang lebih dari sekali, dan pastikan memprosesnya dua kali tidak merusak data.",
          "en": "Assume every message may arrive more than once, and make processing it twice harmless."
        },
        "tags": [
          "idempotent",
          "at least once",
          "duplicate",
          "consumer"
        ]
      },
      {
        "id": "mq-outbox",
        "priority": "should",
        "title": {
          "id": "Pakai outbox pattern",
          "en": "Use the outbox pattern"
        },
        "summary": {
          "id": "Simpan event di tabel outbox dalam transaksi yang sama dengan data, lalu publish secara terpisah.",
          "en": "Save events in an outbox table in the same transaction as the data, then publish separately."
        },
        "tags": [
          "outbox",
          "dual write",
          "cdc",
          "debezium"
        ]
      },
      {
        "id": "mq-dlq",
        "priority": "must",
        "title": {
          "id": "Dead letter queue untuk pesan gagal",
          "en": "Dead letter queues for failed messages"
        },
        "summary": {
          "id": "Setelah beberapa kali retry gagal, pindahkan pesan ke DLQ supaya tidak memblokir antrian.",
          "en": "After several failed retries, move the message to a DLQ so it does not block the queue."
        },
        "tags": [
          "dlq",
          "dead letter",
          "poison message",
          "retry"
        ]
      },
      {
        "id": "mq-schema-versioning",
        "priority": "should",
        "title": {
          "id": "Versioning skema pesan",
          "en": "Version your message schemas"
        },
        "summary": {
          "id": "Perlakukan format pesan sebagai kontrak publik: tambah field boleh, hapus atau ubah arti tidak.",
          "en": "Treat message formats as a public contract: adding fields is fine, removing or changing meaning is not."
        },
        "tags": [
          "schema",
          "versioning",
          "avro",
          "protobuf",
          "contract"
        ]
      },
      {
        "id": "mq-ordering",
        "priority": "should",
        "title": {
          "id": "Jaga urutan hanya di tempat yang perlu",
          "en": "Preserve ordering only where needed"
        },
        "summary": {
          "id": "Pakai partition/message group key (misalnya order_id) supaya event untuk entitas yang sama diproses berurutan.",
          "en": "Use a partition/message group key (e.g. order_id) so events for one entity are processed in order."
        },
        "tags": [
          "ordering",
          "partition key",
          "kafka",
          "fifo"
        ]
      },
      {
        "id": "mq-consumer-lag",
        "priority": "should",
        "title": {
          "id": "Pantau consumer lag",
          "en": "Monitor consumer lag"
        },
        "summary": {
          "id": "Ukur seberapa jauh consumer tertinggal dari pesan terbaru, dan beri alert.",
          "en": "Measure how far consumers lag behind the newest messages, and alert on it."
        },
        "tags": [
          "consumer lag",
          "monitoring",
          "backlog",
          "autoscaling"
        ]
      },
      {
        "id": "mq-event-design",
        "priority": "nice",
        "title": {
          "id": "Desain event yang jelas",
          "en": "Design clear events"
        },
        "summary": {
          "id": "Beri nama event dengan bentuk lampau (OrderPaid), dan sertakan ID, waktu, serta data secukupnya.",
          "en": "Name events in the past tense (OrderPaid), and include an ID, timestamp, and just enough data."
        },
        "tags": [
          "event design",
          "domain event",
          "naming"
        ]
      }
    ]
  },
  {
    "id": "background-jobs",
    "code": "BJ",
    "name": {
      "id": "Background Jobs & Scheduling",
      "en": "Background Jobs & Scheduling"
    },
    "description": {
      "id": "Menjalankan pekerjaan di luar request dan tugas terjadwal secara andal, tanpa dobel dan tanpa macet diam-diam.",
      "en": "Running work outside requests and scheduled tasks reliably, without duplicates or silent stalls."
    },
    "file": "backgroundJobs",
    "practices": [
      {
        "id": "job-idempotent",
        "priority": "must",
        "title": {
          "id": "Job harus idempotent",
          "en": "Jobs must be idempotent"
        },
        "summary": {
          "id": "Menjalankan job yang sama dua kali harus menghasilkan efek yang sama dengan sekali.",
          "en": "Running the same job twice must have the same effect as running it once."
        },
        "tags": [
          "idempotent",
          "job",
          "worker",
          "retry"
        ]
      },
      {
        "id": "job-timeout-retry",
        "priority": "must",
        "title": {
          "id": "Timeout dan retry dengan batas",
          "en": "Bounded timeouts and retries"
        },
        "summary": {
          "id": "Setiap job punya batas waktu, jumlah retry maksimal, dan jeda bertahap.",
          "en": "Every job has a time limit, a maximum retry count, and increasing delays."
        },
        "tags": [
          "timeout",
          "retry",
          "backoff",
          "dead queue"
        ]
      },
      {
        "id": "job-distributed-cron",
        "priority": "must",
        "title": {
          "id": "Cron terdistribusi dengan lock",
          "en": "Distributed cron with locking"
        },
        "summary": {
          "id": "Pastikan job terjadwal hanya jalan sekali walaupun ada banyak instance server.",
          "en": "Make sure scheduled jobs run once even when there are many server instances."
        },
        "tags": [
          "cron",
          "scheduler",
          "distributed lock",
          "kubernetes cronjob"
        ]
      },
      {
        "id": "job-chunking",
        "priority": "should",
        "title": {
          "id": "Proses batch besar dengan chunk dan checkpoint",
          "en": "Process large batches in chunks with checkpoints"
        },
        "summary": {
          "id": "Bagi pekerjaan besar menjadi potongan kecil dan simpan progres, supaya bisa dilanjutkan kalau terputus.",
          "en": "Split big work into small chunks and save progress so it can resume after interruption."
        },
        "tags": [
          "batch",
          "chunking",
          "checkpoint",
          "resume"
        ]
      },
      {
        "id": "job-monitoring",
        "priority": "should",
        "title": {
          "id": "Pantau job yang macet atau tidak jalan",
          "en": "Monitor stuck and missed jobs"
        },
        "summary": {
          "id": "Beri alert untuk job yang gagal, terlalu lama, atau tidak berjalan sesuai jadwal.",
          "en": "Alert on jobs that fail, run too long, or do not run on schedule."
        },
        "tags": [
          "monitoring",
          "heartbeat",
          "dead mans switch",
          "alert"
        ]
      },
      {
        "id": "job-priority-queues",
        "priority": "nice",
        "title": {
          "id": "Pisahkan antrian berdasarkan prioritas",
          "en": "Separate queues by priority"
        },
        "summary": {
          "id": "Job penting (reset password, OTP) tidak boleh antre di belakang job berat (ekspor laporan).",
          "en": "Critical jobs (password reset, OTP) must not wait behind heavy ones (report exports)."
        },
        "tags": [
          "priority",
          "queue",
          "worker pool"
        ]
      },
      {
        "id": "job-safe-cancel",
        "priority": "nice",
        "title": {
          "id": "Job bisa dihentikan dengan aman",
          "en": "Jobs can be cancelled safely"
        },
        "summary": {
          "id": "Sediakan cara membatalkan job panjang tanpa meninggalkan data setengah jadi.",
          "en": "Provide a way to cancel long jobs without leaving half-done data."
        },
        "tags": [
          "cancel",
          "kill switch",
          "job control"
        ]
      }
    ]
  },
  {
    "id": "workflow",
    "code": "WF",
    "name": {
      "id": "Workflow & State Machine",
      "en": "Workflows & State Machines"
    },
    "description": {
      "id": "Mengelola proses bisnis bertahap yang bisa berlangsung berjam-jam sampai berhari-hari, dengan status yang jelas, timeout, dan langkah yang aman diulang.",
      "en": "Managing multi-step business processes that can run for hours or days, with explicit states, timeouts, and safely retryable steps."
    },
    "file": "workflow",
    "practices": [
      {
        "id": "wf-explicit-states",
        "priority": "must",
        "title": {
          "id": "Status dan transisi yang eksplisit",
          "en": "Explicit states and transitions"
        },
        "summary": {
          "id": "Daftarkan status yang ada dan transisi yang diizinkan di satu tempat, lalu tolak transisi lain.",
          "en": "List the states and allowed transitions in one place, and reject every other transition."
        },
        "tags": [
          "state machine",
          "status",
          "transitions",
          "invariants"
        ]
      },
      {
        "id": "wf-timeouts",
        "priority": "must",
        "title": {
          "id": "Setiap status menunggu punya timeout",
          "en": "Every waiting state has a timeout"
        },
        "summary": {
          "id": "Tentukan berapa lama sebuah status boleh menunggu dan apa yang terjadi setelahnya, misalnya batal otomatis dan stok dikembalikan.",
          "en": "Define how long a state may wait and what happens next, e.g. auto-cancel and release reserved stock."
        },
        "tags": [
          "timeout",
          "deadline",
          "reminder",
          "approval"
        ]
      },
      {
        "id": "wf-idempotent-steps",
        "priority": "must",
        "title": {
          "id": "Setiap langkah aman diulang",
          "en": "Every step is safe to retry"
        },
        "summary": {
          "id": "Workflow engine dan job runner akan mengulang langkah yang gagal, jadi setiap langkah harus idempoten.",
          "en": "Workflow engines and job runners retry failed steps, so every step must be idempotent."
        },
        "tags": [
          "idempotency",
          "retry",
          "temporal",
          "activities"
        ]
      },
      {
        "id": "wf-durable-execution",
        "priority": "should",
        "title": {
          "id": "Proses panjang disimpan, bukan ditunggu di memori",
          "en": "Persist long processes, never wait in memory"
        },
        "summary": {
          "id": "Untuk proses yang berlangsung lama, pakai workflow engine (Temporal, AWS Step Functions) atau status yang disimpan di database plus scheduler.",
          "en": "For long-running processes, use a workflow engine (Temporal, AWS Step Functions) or persisted state plus a scheduler."
        },
        "tags": [
          "durable execution",
          "temporal",
          "step functions",
          "long-running"
        ]
      },
      {
        "id": "wf-history",
        "priority": "should",
        "title": {
          "id": "Catat riwayat transisi",
          "en": "Record transition history"
        },
        "summary": {
          "id": "Simpan setiap perpindahan status: dari mana, ke mana, siapa yang memicu, alasannya, dan kapan.",
          "en": "Store every state change: from, to, who triggered it, why, and when."
        },
        "tags": [
          "history",
          "timeline",
          "support",
          "audit"
        ]
      },
      {
        "id": "wf-versioning",
        "priority": "nice",
        "title": {
          "id": "Versi workflow saat definisinya berubah",
          "en": "Version workflows when definitions change"
        },
        "summary": {
          "id": "Proses yang sedang berjalan tetap memakai definisi lamanya, sedangkan proses baru memakai versi baru.",
          "en": "Running processes keep their old definition while new ones use the new version."
        },
        "tags": [
          "versioning",
          "migration",
          "long-running",
          "deploy"
        ]
      }
    ]
  },
  {
    "id": "realtime",
    "code": "RT",
    "name": {
      "id": "Real-time (WebSocket/SSE)",
      "en": "Real-time (WebSocket/SSE)"
    },
    "description": {
      "id": "Mengirim update langsung ke client untuk chat, notifikasi, dan dashboard, tanpa membuat server kewalahan oleh koneksi yang terus terbuka.",
      "en": "Pushing live updates to clients for chat, notifications, and dashboards without long-lived connections overwhelming your servers."
    },
    "file": "realtime",
    "practices": [
      {
        "id": "rt-choose-transport",
        "priority": "should",
        "title": {
          "id": "Pilih transport yang paling sederhana",
          "en": "Pick the simplest transport that works"
        },
        "summary": {
          "id": "Polling untuk update jarang, SSE untuk server → client, WebSocket hanya jika butuh dua arah dengan latensi rendah.",
          "en": "Polling for rare updates, SSE for server → client, WebSocket only when you need low-latency two-way traffic."
        },
        "tags": [
          "websocket",
          "sse",
          "polling",
          "transport"
        ]
      },
      {
        "id": "rt-auth-connection",
        "priority": "must",
        "title": {
          "id": "Autentikasi dan otorisasi koneksi",
          "en": "Authenticate and authorize connections"
        },
        "summary": {
          "id": "Verifikasi identitas saat koneksi dibuka, cek izin setiap kali subscribe ke channel, dan putus koneksi saat sesi dicabut.",
          "en": "Verify identity on connect, check permissions on every channel subscribe, and drop connections when sessions are revoked."
        },
        "tags": [
          "authentication",
          "authorization",
          "websocket",
          "cswsh"
        ]
      },
      {
        "id": "rt-reconnect",
        "priority": "must",
        "title": {
          "id": "Reconnect dengan backoff dan sinkronisasi ulang",
          "en": "Reconnect with backoff and resync"
        },
        "summary": {
          "id": "Client harus menyambung ulang dengan jeda acak yang makin panjang, lalu mengambil event yang terlewat.",
          "en": "Clients must reconnect with growing randomized delays, then fetch the events they missed."
        },
        "tags": [
          "reconnect",
          "backoff",
          "last-event-id",
          "resync"
        ]
      },
      {
        "id": "rt-fanout-pubsub",
        "priority": "must",
        "title": {
          "id": "Fan-out lewat pub/sub saat ada banyak instance",
          "en": "Fan out via pub/sub across instances"
        },
        "summary": {
          "id": "Pakai Redis Pub/Sub, NATS, atau sejenisnya supaya event sampai ke client di instance mana pun.",
          "en": "Use Redis Pub/Sub, NATS, or similar so events reach clients on any instance."
        },
        "tags": [
          "pub/sub",
          "redis",
          "nats",
          "fan-out",
          "scaling"
        ]
      },
      {
        "id": "rt-backpressure",
        "priority": "should",
        "title": {
          "id": "Backpressure untuk client lambat",
          "en": "Backpressure for slow clients"
        },
        "summary": {
          "id": "Batasi buffer pesan per koneksi, dan putus atau gabungkan pesan untuk client yang tidak sanggup mengikuti.",
          "en": "Cap per-connection message buffers, and drop or coalesce messages for clients that can't keep up."
        },
        "tags": [
          "backpressure",
          "slow consumer",
          "memory",
          "coalescing"
        ]
      },
      {
        "id": "rt-heartbeat-limits",
        "priority": "should",
        "title": {
          "id": "Heartbeat dan batas koneksi",
          "en": "Heartbeats and connection limits"
        },
        "summary": {
          "id": "Kirim ping berkala untuk mendeteksi koneksi mati, dan batasi jumlah koneksi per user.",
          "en": "Send periodic pings to detect dead connections, and limit connections per user."
        },
        "tags": [
          "heartbeat",
          "ping",
          "idle timeout",
          "connection limit"
        ]
      }
    ]
  },
  {
    "id": "webhooks",
    "code": "WH",
    "name": {
      "id": "Webhook & Integrasi Pihak Ketiga",
      "en": "Webhooks & Third-party Integrations"
    },
    "description": {
      "id": "Mengirim webhook ke partner dan memanggil API pihak ketiga secara aman, andal, dan mudah di-debug oleh kedua pihak.",
      "en": "Sending webhooks to partners and calling third-party APIs safely, reliably, and in a way both sides can debug."
    },
    "file": "webhooks",
    "practices": [
      {
        "id": "wh-sign-payload",
        "priority": "must",
        "title": {
          "id": "Tanda tangani setiap webhook",
          "en": "Sign every webhook"
        },
        "summary": {
          "id": "Sertakan signature HMAC atas timestamp + body, supaya partner bisa memastikan webhook benar dari kamu dan tidak diubah.",
          "en": "Include an HMAC signature over timestamp + body so partners can verify it came from you and was not altered."
        },
        "tags": [
          "webhook",
          "hmac",
          "signature",
          "replay"
        ]
      },
      {
        "id": "wh-retry-schedule",
        "priority": "must",
        "title": {
          "id": "Retry dengan jadwal bertahap",
          "en": "Retry on an increasing schedule"
        },
        "summary": {
          "id": "Kalau endpoint partner gagal atau timeout, kirim ulang dengan jeda yang makin panjang selama beberapa jam sampai hari.",
          "en": "When a partner endpoint fails or times out, resend with growing delays over hours to days."
        },
        "tags": [
          "retry",
          "backoff",
          "delivery",
          "queue"
        ]
      },
      {
        "id": "wh-event-id",
        "priority": "must",
        "title": {
          "id": "Event ID unik untuk deduplikasi",
          "en": "Unique event IDs for deduplication"
        },
        "summary": {
          "id": "Setiap webhook membawa ID event yang sama di setiap percobaan, supaya partner bisa mengabaikan kiriman dobel.",
          "en": "Every webhook carries the same event ID across attempts so partners can ignore duplicates."
        },
        "tags": [
          "idempotency",
          "event id",
          "at least once",
          "dedupe"
        ]
      },
      {
        "id": "wh-ssrf-safe-urls",
        "priority": "must",
        "title": {
          "id": "Validasi URL tujuan webhook",
          "en": "Validate webhook destination URLs"
        },
        "summary": {
          "id": "URL yang didaftarkan partner wajib HTTPS dan tidak boleh mengarah ke jaringan internal.",
          "en": "Partner-registered URLs must be HTTPS and must not point to internal networks."
        },
        "tags": [
          "ssrf",
          "https",
          "egress",
          "allowlist"
        ]
      },
      {
        "id": "wh-delivery-log",
        "priority": "should",
        "title": {
          "id": "Log pengiriman yang bisa dilihat partner",
          "en": "Delivery logs partners can see"
        },
        "summary": {
          "id": "Tampilkan riwayat pengiriman, status, dan respons di dashboard, plus tombol kirim ulang.",
          "en": "Show delivery history, statuses, and responses in a dashboard, plus a resend button."
        },
        "tags": [
          "developer experience",
          "logs",
          "replay",
          "dashboard"
        ]
      },
      {
        "id": "wh-thin-payload",
        "priority": "should",
        "title": {
          "id": "Payload versioned dan secukupnya",
          "en": "Versioned, minimal payloads"
        },
        "summary": {
          "id": "Kirim tipe event, versi, ID, dan data inti. Data sensitif lebih baik diambil partner lewat API yang terautentikasi.",
          "en": "Send event type, version, ID, and core data. Sensitive data is better fetched by partners through an authenticated API."
        },
        "tags": [
          "payload",
          "versioning",
          "contract",
          "privacy"
        ]
      },
      {
        "id": "wh-outbound-api-calls",
        "priority": "should",
        "title": {
          "id": "Bungkus panggilan API pihak ketiga",
          "en": "Wrap third-party API calls"
        },
        "summary": {
          "id": "Akses setiap API eksternal lewat satu client/adapter dengan timeout, retry, circuit breaker, dan metrik.",
          "en": "Reach every external API through one client/adapter with timeouts, retries, circuit breaking, and metrics."
        },
        "tags": [
          "adapter",
          "third party",
          "circuit breaker",
          "sandbox"
        ]
      }
    ]
  },
  {
    "id": "notification",
    "code": "NT",
    "name": {
      "id": "Notification",
      "en": "Notifications"
    },
    "description": {
      "id": "Mengirim email, push, dan SMS secara andal, tidak dobel, tidak masuk spam, dan menghormati preferensi user.",
      "en": "Sending email, push, and SMS reliably, without duplicates or spam folders, and respecting user preferences."
    },
    "file": "notification",
    "practices": [
      {
        "id": "notif-async",
        "priority": "must",
        "title": {
          "id": "Kirim lewat queue, bukan di dalam request",
          "en": "Send through a queue, not inside the request"
        },
        "summary": {
          "id": "Request cukup mencatat \"perlu kirim notifikasi\"; worker yang benar-benar mengirim.",
          "en": "The request only records \"a notification is needed\"; a worker does the actual sending."
        },
        "tags": [
          "async",
          "queue",
          "email",
          "sms"
        ]
      },
      {
        "id": "notif-dedupe",
        "priority": "must",
        "title": {
          "id": "Cegah notifikasi dobel",
          "en": "Prevent duplicate notifications"
        },
        "summary": {
          "id": "Pakai kunci unik per notifikasi (misalnya order_id + tipe) supaya retry tidak mengirim dua kali.",
          "en": "Use a unique key per notification (e.g. order_id + type) so retries never send twice."
        },
        "tags": [
          "dedupe",
          "idempotent",
          "duplicate"
        ]
      },
      {
        "id": "notif-preferences",
        "priority": "must",
        "title": {
          "id": "Preferensi dan unsubscribe per kanal",
          "en": "Per-channel preferences and unsubscribe"
        },
        "summary": {
          "id": "User bisa memilih jenis dan kanal notifikasi, dan email marketing punya tautan unsubscribe satu klik.",
          "en": "Users choose notification types and channels, and marketing email has one-click unsubscribe."
        },
        "tags": [
          "preferences",
          "unsubscribe",
          "consent",
          "marketing"
        ]
      },
      {
        "id": "notif-email-auth",
        "priority": "must",
        "title": {
          "id": "Konfigurasi SPF, DKIM, dan DMARC",
          "en": "Configure SPF, DKIM, and DMARC"
        },
        "summary": {
          "id": "Autentikasi domain pengirim supaya email tidak masuk spam dan domain tidak dipalsukan.",
          "en": "Authenticate your sending domain so email avoids spam folders and cannot be spoofed."
        },
        "tags": [
          "spf",
          "dkim",
          "dmarc",
          "deliverability",
          "email"
        ]
      },
      {
        "id": "notif-bounce-handling",
        "priority": "should",
        "title": {
          "id": "Tangani bounce dan complaint",
          "en": "Handle bounces and complaints"
        },
        "summary": {
          "id": "Berhenti mengirim ke alamat yang bounce permanen atau menandai email sebagai spam.",
          "en": "Stop sending to addresses that hard-bounce or mark your email as spam."
        },
        "tags": [
          "bounce",
          "complaint",
          "reputation",
          "suppression list"
        ]
      },
      {
        "id": "notif-rate-limit",
        "priority": "should",
        "title": {
          "id": "Batasi jumlah notifikasi per user",
          "en": "Limit notifications per user"
        },
        "summary": {
          "id": "Gabungkan (digest) atau tunda notifikasi yang terlalu sering, dan hormati jam tenang.",
          "en": "Batch (digest) or delay notifications that come too often, and respect quiet hours."
        },
        "tags": [
          "rate limit",
          "digest",
          "quiet hours",
          "push"
        ]
      },
      {
        "id": "notif-templates",
        "priority": "nice",
        "title": {
          "id": "Template terpisah dari kode",
          "en": "Templates separate from code"
        },
        "summary": {
          "id": "Simpan template notifikasi per bahasa dengan variabel, dan bisa dipratinjau sebelum dikirim.",
          "en": "Keep per-language notification templates with variables that can be previewed before sending."
        },
        "tags": [
          "template",
          "i18n",
          "email design"
        ]
      }
    ]
  },
  {
    "id": "payment",
    "code": "PY",
    "name": {
      "id": "Payment & Transaksi",
      "en": "Payments & Transactions"
    },
    "description": {
      "id": "Memproses uang dengan benar: tidak dobel, tidak hilang, bisa diaudit, dan cocok dengan laporan payment gateway.",
      "en": "Handling money correctly: no duplicates, nothing lost, auditable, and matching the payment gateway reports."
    },
    "file": "payment",
    "practices": [
      {
        "id": "pay-money-type",
        "priority": "must",
        "title": {
          "id": "Simpan uang sebagai integer atau decimal",
          "en": "Store money as integers or decimals"
        },
        "summary": {
          "id": "Pakai satuan terkecil (sen/rupiah) dalam integer, atau tipe DECIMAL. Jangan pakai float.",
          "en": "Use the smallest unit (cents) as an integer, or a DECIMAL type. Never floats."
        },
        "tags": [
          "money",
          "decimal",
          "float",
          "currency"
        ]
      },
      {
        "id": "pay-idempotency",
        "priority": "must",
        "title": {
          "id": "Idempotency key di setiap charge",
          "en": "Idempotency key on every charge"
        },
        "summary": {
          "id": "Setiap permintaan pembayaran ke gateway menyertakan key unik supaya retry tidak menagih dua kali.",
          "en": "Every payment request to the gateway carries a unique key so retries never charge twice."
        },
        "tags": [
          "idempotency",
          "double charge",
          "retry",
          "gateway"
        ]
      },
      {
        "id": "pay-verify-webhook",
        "priority": "must",
        "title": {
          "id": "Verifikasi signature webhook",
          "en": "Verify webhook signatures"
        },
        "summary": {
          "id": "Pastikan webhook benar-benar dari payment gateway sebelum mengubah status jadi PAID.",
          "en": "Make sure a webhook really comes from the payment gateway before marking anything PAID."
        },
        "tags": [
          "webhook",
          "signature",
          "hmac",
          "verification"
        ]
      },
      {
        "id": "pay-state-machine",
        "priority": "must",
        "title": {
          "id": "Status pembayaran sebagai state machine",
          "en": "Payment status as a state machine"
        },
        "summary": {
          "id": "Definisikan status dan transisi yang sah, lalu tolak transisi lainnya.",
          "en": "Define valid statuses and transitions, and reject everything else."
        },
        "tags": [
          "state machine",
          "status",
          "transition",
          "webhook ordering"
        ]
      },
      {
        "id": "pay-reconciliation",
        "priority": "should",
        "title": {
          "id": "Rekonsiliasi harian dengan gateway",
          "en": "Daily reconciliation with the gateway"
        },
        "summary": {
          "id": "Bandingkan transaksi di sistem kamu dengan laporan settlement gateway setiap hari.",
          "en": "Compare your system's transactions with the gateway's settlement report every day."
        },
        "tags": [
          "reconciliation",
          "settlement",
          "finance",
          "audit"
        ]
      },
      {
        "id": "pay-no-card-data",
        "priority": "must",
        "title": {
          "id": "Jangan simpan data kartu",
          "en": "Never store card data"
        },
        "summary": {
          "id": "Pakai tokenisasi atau hosted payment page dari gateway, jadi nomor kartu tidak pernah menyentuh server kamu.",
          "en": "Use the gateway's tokenization or hosted payment page so card numbers never touch your servers."
        },
        "tags": [
          "pci dss",
          "tokenization",
          "card data",
          "compliance"
        ]
      },
      {
        "id": "pay-ledger",
        "priority": "should",
        "title": {
          "id": "Ledger double-entry yang append-only",
          "en": "Append-only double-entry ledger"
        },
        "summary": {
          "id": "Catat setiap pergerakan uang sebagai entri debit dan kredit yang tidak pernah diedit atau dihapus.",
          "en": "Record every money movement as debit and credit entries that are never edited or deleted."
        },
        "tags": [
          "ledger",
          "double entry",
          "accounting",
          "audit trail"
        ]
      }
    ]
  },
  {
    "id": "ai-llm",
    "code": "AI",
    "name": {
      "id": "AI/LLM Integration",
      "en": "AI/LLM Integration"
    },
    "description": {
      "id": "Menambahkan fitur berbasis LLM dengan aman, terkendali biayanya, dan tetap berjalan saat model lambat atau salah jawab.",
      "en": "Adding LLM-powered features safely, with controlled cost, and resilient to slow or wrong model answers."
    },
    "file": "aiLlm",
    "practices": [
      {
        "id": "ai-prompt-injection",
        "priority": "must",
        "title": {
          "id": "Antisipasi prompt injection",
          "en": "Defend against prompt injection"
        },
        "summary": {
          "id": "Teks dari user, dokumen, email, atau halaman web bisa berisi instruksi yang membajak model. Jangan beri model akses lebih dari yang dibutuhkan.",
          "en": "Text from users, documents, emails, or web pages can carry instructions that hijack the model. Never give the model more access than it needs."
        },
        "tags": [
          "prompt injection",
          "owasp llm",
          "tool use",
          "agent"
        ]
      },
      {
        "id": "ai-data-privacy",
        "priority": "must",
        "title": {
          "id": "Lindungi data yang dikirim ke model",
          "en": "Protect data sent to the model"
        },
        "summary": {
          "id": "Kirim hanya data yang dibutuhkan, samarkan data pribadi, dan pahami kebijakan retensi provider.",
          "en": "Send only the data you need, mask personal data, and understand the provider's retention policy."
        },
        "tags": [
          "privacy",
          "pii",
          "redaction",
          "data retention"
        ]
      },
      {
        "id": "ai-structured-output",
        "priority": "must",
        "title": {
          "id": "Validasi output sebelum dipakai",
          "en": "Validate output before using it"
        },
        "summary": {
          "id": "Minta output terstruktur (JSON schema/tool call) lalu validasi di kode, seperti memvalidasi input user.",
          "en": "Request structured output (JSON schema/tool calls) and validate it in code, just like user input."
        },
        "tags": [
          "structured output",
          "json schema",
          "validation",
          "hallucination"
        ]
      },
      {
        "id": "ai-cost-limits",
        "priority": "must",
        "title": {
          "id": "Batasi biaya token",
          "en": "Cap token spend"
        },
        "summary": {
          "id": "Tetapkan batas token per request, kuota per user, dan alert anggaran harian.",
          "en": "Set per-request token limits, per-user quotas, and daily budget alerts."
        },
        "tags": [
          "cost",
          "tokens",
          "quota",
          "model routing"
        ]
      },
      {
        "id": "ai-timeout-fallback",
        "priority": "should",
        "title": {
          "id": "Timeout, streaming, dan model cadangan",
          "en": "Timeouts, streaming, and fallback models"
        },
        "summary": {
          "id": "Respons LLM bisa lambat atau gagal. Siapkan timeout, retry terbatas, dan jalur cadangan.",
          "en": "LLM responses can be slow or fail. Prepare timeouts, bounded retries, and a fallback path."
        },
        "tags": [
          "timeout",
          "streaming",
          "fallback",
          "rate limit"
        ]
      },
      {
        "id": "ai-evals",
        "priority": "should",
        "title": {
          "id": "Evaluasi kualitas dengan dataset uji",
          "en": "Evaluate quality with a test set"
        },
        "summary": {
          "id": "Siapkan kumpulan contoh input + jawaban yang diharapkan, lalu jalankan setiap kali prompt atau model diganti.",
          "en": "Keep a set of example inputs + expected outcomes and run it whenever the prompt or model changes."
        },
        "tags": [
          "evals",
          "regression",
          "prompt versioning",
          "quality"
        ]
      },
      {
        "id": "ai-rag-permissions",
        "priority": "should",
        "title": {
          "id": "RAG harus menghormati izin akses",
          "en": "RAG must respect access permissions"
        },
        "summary": {
          "id": "Saat mengambil dokumen untuk konteks (retrieval), filter berdasarkan izin user sebelum dokumen masuk ke prompt.",
          "en": "When retrieving documents for context, filter by user permissions before anything enters the prompt."
        },
        "tags": [
          "rag",
          "vector store",
          "retrieval",
          "authorization"
        ]
      },
      {
        "id": "ai-observability",
        "priority": "nice",
        "title": {
          "id": "Observability khusus LLM",
          "en": "LLM-specific observability"
        },
        "summary": {
          "id": "Catat model, versi prompt, latency, token, biaya, dan feedback user untuk setiap pemanggilan.",
          "en": "Record model, prompt version, latency, tokens, cost, and user feedback for every call."
        },
        "tags": [
          "observability",
          "tracing",
          "feedback",
          "cost tracking"
        ]
      }
    ]
  },
  {
    "id": "data-pipeline",
    "code": "DA",
    "name": {
      "id": "Data Pipeline & Analytics",
      "en": "Data Pipeline & Analytics"
    },
    "description": {
      "id": "Memindahkan data dari sistem operasional ke analytics secara andal, bisa diulang, terjaga kualitasnya, dan aman untuk data pribadi.",
      "en": "Moving data from operational systems to analytics reliably, repeatably, with quality checks, and safely for personal data."
    },
    "file": "dataPipeline",
    "practices": [
      {
        "id": "da-separate-workloads",
        "priority": "must",
        "title": {
          "id": "Pisahkan analytics dari database aplikasi",
          "en": "Keep analytics off the application database"
        },
        "summary": {
          "id": "Query laporan berat dijalankan di warehouse atau replica khusus, bukan di database production.",
          "en": "Run heavy reporting queries in a warehouse or dedicated replica, not the production database."
        },
        "tags": [
          "oltp",
          "olap",
          "warehouse",
          "cdc"
        ]
      },
      {
        "id": "da-idempotent-jobs",
        "priority": "must",
        "title": {
          "id": "Job data yang bisa diulang dengan aman",
          "en": "Re-runnable, idempotent data jobs"
        },
        "summary": {
          "id": "Menjalankan ulang job untuk periode yang sama harus menghasilkan data yang sama, tanpa dobel.",
          "en": "Re-running a job for the same period must produce the same data, without duplicates."
        },
        "tags": [
          "idempotent",
          "backfill",
          "partition",
          "merge"
        ]
      },
      {
        "id": "da-data-contracts",
        "priority": "should",
        "title": {
          "id": "Kontrak data dengan tim sumber",
          "en": "Data contracts with source teams"
        },
        "summary": {
          "id": "Sepakati skema, arti kolom, dan aturan perubahan untuk data yang dipakai analytics.",
          "en": "Agree on schemas, column meanings, and change rules for data consumed by analytics."
        },
        "tags": [
          "data contract",
          "schema",
          "ownership",
          "lineage"
        ]
      },
      {
        "id": "da-quality-tests",
        "priority": "should",
        "title": {
          "id": "Uji kualitas data otomatis",
          "en": "Automated data quality tests"
        },
        "summary": {
          "id": "Cek keunikan, nilai kosong, rentang, relasi, dan kesegaran data setiap kali pipeline jalan.",
          "en": "Check uniqueness, nulls, ranges, relationships, and freshness every time the pipeline runs."
        },
        "tags": [
          "data quality",
          "dbt",
          "great expectations",
          "freshness"
        ]
      },
      {
        "id": "da-event-time",
        "priority": "should",
        "title": {
          "id": "Bedakan waktu kejadian dan waktu diproses",
          "en": "Distinguish event time from processing time"
        },
        "summary": {
          "id": "Simpan kapan event terjadi (event time) terpisah dari kapan event diterima, dan siapkan data yang terlambat datang.",
          "en": "Store when an event happened (event time) separately from when it arrived, and plan for late data."
        },
        "tags": [
          "event time",
          "late data",
          "streaming",
          "utc"
        ]
      },
      {
        "id": "da-pii",
        "priority": "must",
        "title": {
          "id": "Lindungi data pribadi di warehouse",
          "en": "Protect personal data in the warehouse"
        },
        "summary": {
          "id": "Bawa data pribadi seperlunya, samarkan (pseudonymize) identitas, dan batasi akses per kolom.",
          "en": "Bring only the personal data you need, pseudonymize identities, and restrict access per column."
        },
        "tags": [
          "pii",
          "pseudonymization",
          "column security",
          "privacy"
        ]
      }
    ]
  },
  {
    "id": "media-processing",
    "code": "MP",
    "name": {
      "id": "Media Processing",
      "en": "Media Processing"
    },
    "description": {
      "id": "Memproses gambar dan video dari user dengan aman dan hemat: validasi, resize, transcode, dan penyajian lewat CDN.",
      "en": "Processing user images and video safely and efficiently: validation, resizing, transcoding, and CDN delivery."
    },
    "file": "mediaProcessing",
    "practices": [
      {
        "id": "mp-async",
        "priority": "must",
        "title": {
          "id": "Proses media di luar request",
          "en": "Process media off the request path"
        },
        "summary": {
          "id": "Resize dan transcode dijalankan oleh worker lewat antrean, sementara user melihat status \"sedang diproses\".",
          "en": "Resizing and transcoding run in workers via a queue while the user sees a \"processing\" status."
        },
        "tags": [
          "async",
          "queue",
          "workers",
          "status"
        ]
      },
      {
        "id": "mp-validate",
        "priority": "must",
        "title": {
          "id": "Validasi file sebelum diproses",
          "en": "Validate files before processing"
        },
        "summary": {
          "id": "Cek tipe asli dari isi file (magic bytes), batasi ukuran file dan dimensi gambar, dan hapus metadata EXIF.",
          "en": "Check the real type from file contents (magic bytes), cap file size and image dimensions, and strip EXIF metadata."
        },
        "tags": [
          "validation",
          "magic bytes",
          "exif",
          "decompression bomb"
        ]
      },
      {
        "id": "mp-isolate-workers",
        "priority": "should",
        "title": {
          "id": "Isolasi worker media",
          "en": "Isolate media workers"
        },
        "summary": {
          "id": "Jalankan library media di worker terpisah dengan batas memori, CPU, waktu, dan izin jaringan yang minimal.",
          "en": "Run media libraries in separate workers with tight memory, CPU, time, and network limits."
        },
        "tags": [
          "sandbox",
          "imagemagick",
          "ffmpeg",
          "least privilege"
        ]
      },
      {
        "id": "mp-variants",
        "priority": "should",
        "title": {
          "id": "Buat varian ukuran dan format modern",
          "en": "Generate size variants and modern formats"
        },
        "summary": {
          "id": "Sediakan beberapa ukuran gambar dalam AVIF/WebP dengan fallback, atau pakai image CDN dengan daftar ukuran yang diizinkan.",
          "en": "Serve several image sizes in AVIF/WebP with fallbacks, or use an image CDN with an allowlist of sizes."
        },
        "tags": [
          "avif",
          "webp",
          "srcset",
          "image cdn"
        ]
      },
      {
        "id": "mp-video-streaming",
        "priority": "should",
        "title": {
          "id": "Video lewat adaptive streaming",
          "en": "Serve video with adaptive streaming"
        },
        "summary": {
          "id": "Transcode video ke beberapa kualitas dalam format HLS atau DASH, jangan sajikan file MP4 asli yang besar.",
          "en": "Transcode videos into several quality levels in HLS or DASH instead of serving large original MP4s."
        },
        "tags": [
          "hls",
          "dash",
          "transcoding",
          "video"
        ]
      },
      {
        "id": "mp-lifecycle",
        "priority": "nice",
        "title": {
          "id": "Kelola file asli dan varian",
          "en": "Manage originals and variants"
        },
        "summary": {
          "id": "Simpan file asli untuk diproses ulang nanti, pakai URL varian yang immutable, dan hapus semua varian saat file asli dihapus.",
          "en": "Keep originals for future reprocessing, use immutable variant URLs, and delete all variants when the original is deleted."
        },
        "tags": [
          "originals",
          "immutable urls",
          "lifecycle",
          "storage cost"
        ]
      }
    ]
  },
  {
    "id": "frontend-performance",
    "code": "FP",
    "name": {
      "id": "Frontend Performance",
      "en": "Frontend Performance"
    },
    "description": {
      "id": "Membuat halaman cepat tampil, cepat merespons, dan stabil, terutama di HP dengan jaringan lambat.",
      "en": "Making pages render fast, respond quickly, and stay stable, especially on phones with slow networks."
    },
    "file": "frontendPerformance",
    "practices": [
      {
        "id": "fp-measure-field",
        "priority": "must",
        "title": {
          "id": "Ukur dari user nyata, bukan hanya laptop developer",
          "en": "Measure real users, not just your laptop"
        },
        "summary": {
          "id": "Pantau Core Web Vitals dari data lapangan (RUM), lalu pakai Lighthouse untuk mencari penyebabnya.",
          "en": "Track Core Web Vitals from field data (RUM), and use Lighthouse to find causes."
        },
        "tags": [
          "core web vitals",
          "rum",
          "lighthouse",
          "lcp",
          "inp",
          "cls"
        ]
      },
      {
        "id": "fp-js-budget",
        "priority": "should",
        "title": {
          "id": "Batasi ukuran JavaScript dan pecah per halaman",
          "en": "Budget JavaScript and split it per route"
        },
        "summary": {
          "id": "Tetapkan batas ukuran bundle, pecah kode per halaman, dan muat fitur berat hanya saat dibutuhkan.",
          "en": "Set a bundle size budget, split code per route, and load heavy features only when needed."
        },
        "tags": [
          "bundle size",
          "code splitting",
          "lazy loading",
          "performance budget"
        ]
      },
      {
        "id": "fp-images",
        "priority": "must",
        "title": {
          "id": "Optimalkan gambar",
          "en": "Optimize images"
        },
        "summary": {
          "id": "Pakai format modern, ukuran sesuai layar, lazy load di bawah layar, dan selalu tulis width/height.",
          "en": "Use modern formats, right-sized images, lazy loading below the fold, and always set width/height."
        },
        "tags": [
          "images",
          "avif",
          "webp",
          "srcset",
          "lazy loading",
          "cls"
        ]
      },
      {
        "id": "fp-critical-path",
        "priority": "should",
        "title": {
          "id": "Percepat jalur render pertama",
          "en": "Speed up the critical rendering path"
        },
        "summary": {
          "id": "Kurangi resource yang memblokir render: font, CSS, dan script pihak ketiga.",
          "en": "Reduce render-blocking resources: fonts, CSS, and third-party scripts."
        },
        "tags": [
          "render blocking",
          "fonts",
          "third party",
          "preconnect"
        ]
      },
      {
        "id": "fp-responsiveness",
        "priority": "should",
        "title": {
          "id": "Jaga main thread tetap ringan",
          "en": "Keep the main thread light"
        },
        "summary": {
          "id": "Pecah pekerjaan panjang, virtualisasi daftar panjang, dan hindari render ulang yang tidak perlu.",
          "en": "Break up long tasks, virtualize long lists, and avoid unnecessary re-renders."
        },
        "tags": [
          "inp",
          "long tasks",
          "web worker",
          "virtualization"
        ]
      },
      {
        "id": "fp-caching-assets",
        "priority": "should",
        "title": {
          "id": "Cache aset statis dengan benar",
          "en": "Cache static assets correctly"
        },
        "summary": {
          "id": "Aset dengan hash di nama file di-cache selamanya; HTML selalu dicek ulang.",
          "en": "Hashed asset files are cached forever; HTML is always revalidated."
        },
        "tags": [
          "cache-control",
          "cdn",
          "brotli",
          "http2"
        ]
      }
    ]
  },
  {
    "id": "accessibility",
    "code": "AX",
    "name": {
      "id": "Accessibility",
      "en": "Accessibility"
    },
    "description": {
      "id": "Membuat aplikasi bisa dipakai semua orang, termasuk pengguna screen reader, keyboard, dan penglihatan terbatas.",
      "en": "Making the app usable by everyone, including screen reader, keyboard-only, and low-vision users."
    },
    "file": "accessibility",
    "practices": [
      {
        "id": "a11y-semantic-html",
        "priority": "must",
        "title": {
          "id": "Pakai elemen HTML yang semestinya",
          "en": "Use the right HTML elements"
        },
        "summary": {
          "id": "Tombol pakai <button>, link pakai <a>, form pakai <label>. ARIA hanya untuk yang tidak bisa diwakili HTML.",
          "en": "Buttons use <button>, links use <a>, forms use <label>. Use ARIA only for what HTML cannot express."
        },
        "tags": [
          "semantic html",
          "aria",
          "landmarks",
          "headings"
        ]
      },
      {
        "id": "a11y-keyboard",
        "priority": "must",
        "title": {
          "id": "Semua fitur bisa dipakai dengan keyboard",
          "en": "Everything works with a keyboard"
        },
        "summary": {
          "id": "Setiap aksi bisa dicapai dengan Tab/Enter/Space/Esc, dan fokus selalu terlihat jelas.",
          "en": "Every action is reachable with Tab/Enter/Space/Esc, and focus is always clearly visible."
        },
        "tags": [
          "keyboard",
          "focus",
          "focus trap",
          "dialog"
        ]
      },
      {
        "id": "a11y-contrast",
        "priority": "must",
        "title": {
          "id": "Kontras warna yang cukup",
          "en": "Sufficient color contrast"
        },
        "summary": {
          "id": "Teks normal minimal 4,5:1, teks besar dan komponen UI minimal 3:1. Jangan sampaikan informasi hanya lewat warna.",
          "en": "Normal text at least 4.5:1, large text and UI components at least 3:1. Never convey information by color alone."
        },
        "tags": [
          "contrast",
          "color",
          "wcag",
          "dark mode"
        ]
      },
      {
        "id": "a11y-forms",
        "priority": "must",
        "title": {
          "id": "Form yang aksesibel",
          "en": "Accessible forms"
        },
        "summary": {
          "id": "Setiap input punya label, error dijelaskan dalam teks dan terhubung ke field-nya.",
          "en": "Every input has a label, and errors are described in text and linked to their field."
        },
        "tags": [
          "forms",
          "labels",
          "errors",
          "aria-describedby"
        ]
      },
      {
        "id": "a11y-images-media",
        "priority": "should",
        "title": {
          "id": "Teks alternatif untuk gambar dan media",
          "en": "Text alternatives for images and media"
        },
        "summary": {
          "id": "Gambar bermakna diberi alt yang menjelaskan isinya; gambar dekoratif diberi alt kosong. Video diberi caption.",
          "en": "Meaningful images get alt text describing them; decorative images get empty alt. Videos get captions."
        },
        "tags": [
          "alt text",
          "captions",
          "icons",
          "media"
        ]
      },
      {
        "id": "a11y-target-motion",
        "priority": "should",
        "title": {
          "id": "Target sentuh besar dan hormati preferensi gerak",
          "en": "Large touch targets and respect motion preferences"
        },
        "summary": {
          "id": "Target sentuh minimal 24×24 px (lebih baik 44×44), dan kurangi animasi saat prefers-reduced-motion aktif.",
          "en": "Touch targets at least 24×24 px (44×44 is better), and reduce animation when prefers-reduced-motion is on."
        },
        "tags": [
          "touch target",
          "mobile",
          "reduced motion",
          "animation"
        ]
      },
      {
        "id": "a11y-testing",
        "priority": "should",
        "title": {
          "id": "Uji aksesibilitas secara otomatis dan manual",
          "en": "Test accessibility automatically and manually"
        },
        "summary": {
          "id": "Jalankan axe di CI, lalu uji manual dengan keyboard dan screen reader untuk alur utama.",
          "en": "Run axe in CI, then test key flows manually with a keyboard and a screen reader."
        },
        "tags": [
          "axe",
          "screen reader",
          "testing",
          "wcag"
        ]
      }
    ]
  },
  {
    "id": "i18n",
    "code": "IN",
    "name": {
      "id": "Internationalization (i18n)",
      "en": "Internationalization (i18n)"
    },
    "description": {
      "id": "Menyiapkan aplikasi untuk banyak bahasa, zona waktu, mata uang, dan format angka sejak awal.",
      "en": "Preparing the app for many languages, time zones, currencies, and number formats from the start."
    },
    "file": "i18n",
    "practices": [
      {
        "id": "i18n-externalize-strings",
        "priority": "must",
        "title": {
          "id": "Pisahkan semua teks dari kode",
          "en": "Externalize all user-facing text"
        },
        "summary": {
          "id": "Simpan teks UI di file terjemahan dengan kunci, bukan hardcode di komponen.",
          "en": "Keep UI text in translation files with keys, not hardcoded in components."
        },
        "tags": [
          "translation",
          "i18next",
          "formatjs",
          "strings"
        ]
      },
      {
        "id": "i18n-no-concatenation",
        "priority": "must",
        "title": {
          "id": "Jangan merangkai kalimat dari potongan",
          "en": "Don't build sentences from fragments"
        },
        "summary": {
          "id": "Pakai template dengan placeholder dan aturan jamak (plural), bukan menggabungkan string.",
          "en": "Use templates with placeholders and plural rules, not string concatenation."
        },
        "tags": [
          "plural",
          "icu messageformat",
          "concatenation"
        ]
      },
      {
        "id": "i18n-dates-timezones",
        "priority": "must",
        "title": {
          "id": "Simpan waktu dalam UTC, tampilkan di zona waktu user",
          "en": "Store time in UTC, display in the user time zone"
        },
        "summary": {
          "id": "Database menyimpan timestamp UTC; konversi ke zona waktu user hanya saat ditampilkan.",
          "en": "The database stores UTC timestamps; convert to the user time zone only when displaying."
        },
        "tags": [
          "timezone",
          "utc",
          "iso 8601",
          "iana",
          "timestamptz"
        ]
      },
      {
        "id": "i18n-numbers-currency",
        "priority": "should",
        "title": {
          "id": "Format angka dan mata uang sesuai locale",
          "en": "Format numbers and currency per locale"
        },
        "summary": {
          "id": "Pakai Intl.NumberFormat; jangan format manual dengan titik dan koma.",
          "en": "Use Intl.NumberFormat; never format by hand with dots and commas."
        },
        "tags": [
          "intl",
          "currency",
          "number format",
          "iso 4217"
        ]
      },
      {
        "id": "i18n-layout-flex",
        "priority": "should",
        "title": {
          "id": "Layout yang tahan teks lebih panjang dan RTL",
          "en": "Layouts that survive longer text and RTL"
        },
        "summary": {
          "id": "Siapkan ruang untuk teks yang lebih panjang dan gunakan CSS logical properties.",
          "en": "Leave room for longer text and use CSS logical properties."
        },
        "tags": [
          "rtl",
          "logical properties",
          "pseudo-locale",
          "layout"
        ]
      },
      {
        "id": "i18n-locale-negotiation",
        "priority": "nice",
        "title": {
          "id": "Penentuan bahasa yang bisa diubah user",
          "en": "Language selection users can override"
        },
        "summary": {
          "id": "Tebak bahasa dari browser, tapi selalu sediakan pilihan bahasa dan simpan pilihannya.",
          "en": "Guess from the browser language, but always offer a switcher and remember the choice."
        },
        "tags": [
          "locale",
          "language switcher",
          "hreflang",
          "seo"
        ]
      }
    ]
  },
  {
    "id": "mobile-offline",
    "code": "MO",
    "name": {
      "id": "Mobile & Offline Sync",
      "en": "Mobile & Offline Sync"
    },
    "description": {
      "id": "Backend dan aplikasi mobile yang tetap berfungsi dengan sinyal buruk, sinkron dengan aman, dan tidak rusak oleh versi aplikasi lama.",
      "en": "Backends and mobile apps that keep working on bad connections, sync safely, and survive old app versions."
    },
    "file": "mobileOffline",
    "practices": [
      {
        "id": "mo-old-versions",
        "priority": "must",
        "title": {
          "id": "API harus mendukung versi aplikasi lama",
          "en": "APIs must support old app versions"
        },
        "summary": {
          "id": "Aplikasi mobile tidak ter-update serentak. Jaga kompatibilitas mundur dan tetapkan versi minimum yang didukung.",
          "en": "Mobile apps do not update all at once. Stay backward compatible and set a minimum supported version."
        },
        "tags": [
          "backward compatibility",
          "force update",
          "app version",
          "api versioning"
        ]
      },
      {
        "id": "mo-offline-first",
        "priority": "should",
        "title": {
          "id": "Offline-first untuk alur utama",
          "en": "Offline-first for core flows"
        },
        "summary": {
          "id": "Simpan data dan aksi user secara lokal dulu, lalu sinkronkan saat koneksi tersedia.",
          "en": "Store data and user actions locally first, then sync when a connection is available."
        },
        "tags": [
          "offline first",
          "local database",
          "sqlite",
          "indexeddb"
        ]
      },
      {
        "id": "mo-idempotent-sync",
        "priority": "must",
        "title": {
          "id": "Sinkronisasi yang idempotent",
          "en": "Idempotent sync"
        },
        "summary": {
          "id": "Setiap aksi di antrian punya ID unik dari client, supaya pengiriman ulang tidak membuat data dobel.",
          "en": "Every queued action carries a client-generated unique ID so resends never create duplicates."
        },
        "tags": [
          "idempotency",
          "sync",
          "retry",
          "uuid"
        ]
      },
      {
        "id": "mo-conflict-resolution",
        "priority": "should",
        "title": {
          "id": "Tentukan cara menyelesaikan konflik",
          "en": "Decide how conflicts are resolved"
        },
        "summary": {
          "id": "Pilih aturan yang jelas saat data diubah di dua tempat: last-write-wins, versi/merge per field, atau CRDT.",
          "en": "Pick a clear rule for data edited in two places: last-write-wins, per-field versioning/merge, or CRDTs."
        },
        "tags": [
          "conflict resolution",
          "last write wins",
          "crdt",
          "versioning"
        ]
      },
      {
        "id": "mo-secure-storage",
        "priority": "must",
        "title": {
          "id": "Simpan token di secure storage",
          "en": "Keep tokens in secure storage"
        },
        "summary": {
          "id": "Token dan secret di perangkat disimpan di Keychain (iOS) atau dienkripsi dengan kunci dari Android Keystore, bukan SharedPreferences/AsyncStorage biasa.",
          "en": "Tokens and secrets on device go into Keychain (iOS) or encrypted with an Android Keystore key, not plain SharedPreferences/AsyncStorage."
        },
        "tags": [
          "keychain",
          "keystore",
          "secure storage",
          "tokens"
        ]
      },
      {
        "id": "mo-network-efficiency",
        "priority": "nice",
        "title": {
          "id": "Hemat kuota dan baterai",
          "en": "Save data and battery"
        },
        "summary": {
          "id": "Kirim data secukupnya, gabungkan request, dan hindari polling yang terlalu sering.",
          "en": "Send only what is needed, batch requests, and avoid frequent polling."
        },
        "tags": [
          "battery",
          "data usage",
          "push",
          "polling"
        ]
      }
    ]
  },
  {
    "id": "observability",
    "code": "OB",
    "name": {
      "id": "Observability",
      "en": "Observability"
    },
    "description": {
      "id": "Log, metrik, dan tracing supaya tim bisa tahu apa yang terjadi di production dan menemukan penyebab masalah dengan cepat.",
      "en": "Logs, metrics, and traces so the team knows what happens in production and finds root causes fast."
    },
    "file": "observability",
    "practices": [
      {
        "id": "obs-structured-logging",
        "priority": "must",
        "title": {
          "id": "Structured logging",
          "en": "Structured logging"
        },
        "summary": {
          "id": "Tulis log dalam format JSON dengan field yang konsisten, bukan kalimat bebas.",
          "en": "Write logs as JSON with consistent fields, not free-form sentences."
        },
        "tags": [
          "logging",
          "json",
          "structured",
          "log level"
        ]
      },
      {
        "id": "obs-correlation-id",
        "priority": "must",
        "title": {
          "id": "Correlation / trace ID di setiap request",
          "en": "Correlation / trace ID on every request"
        },
        "summary": {
          "id": "Buat ID unik per request dan teruskan ke semua service, log, dan respons error.",
          "en": "Create a unique ID per request and pass it to every service, log line, and error response."
        },
        "tags": [
          "trace id",
          "correlation id",
          "traceparent",
          "w3c"
        ]
      },
      {
        "id": "obs-no-secrets-in-logs",
        "priority": "must",
        "title": {
          "id": "Jangan log secret dan data pribadi",
          "en": "Don't log secrets or personal data"
        },
        "summary": {
          "id": "Password, token, nomor kartu, dan data pribadi harus disamarkan sebelum ditulis ke log.",
          "en": "Passwords, tokens, card numbers, and personal data must be masked before logging."
        },
        "tags": [
          "pii",
          "redaction",
          "secret",
          "privacy"
        ]
      },
      {
        "id": "obs-red-use-metrics",
        "priority": "must",
        "title": {
          "id": "Metrik RED dan USE",
          "en": "RED and USE metrics"
        },
        "summary": {
          "id": "Untuk service: Rate, Errors, Duration. Untuk resource: Utilization, Saturation, Errors.",
          "en": "For services: Rate, Errors, Duration. For resources: Utilization, Saturation, Errors."
        },
        "tags": [
          "metrics",
          "red",
          "use",
          "prometheus",
          "percentile"
        ]
      },
      {
        "id": "obs-tracing",
        "priority": "should",
        "title": {
          "id": "Distributed tracing",
          "en": "Distributed tracing"
        },
        "summary": {
          "id": "Lacak satu request yang melewati banyak service untuk melihat di mana waktu habis.",
          "en": "Follow one request across many services to see where time is spent."
        },
        "tags": [
          "tracing",
          "opentelemetry",
          "jaeger",
          "span",
          "sampling"
        ]
      },
      {
        "id": "obs-symptom-alerts",
        "priority": "should",
        "title": {
          "id": "Alert berdasarkan gejala yang dirasakan user",
          "en": "Alert on user-facing symptoms"
        },
        "summary": {
          "id": "Alert untuk error rate dan latency yang melanggar SLO, bukan untuk setiap CPU yang sempat 80%.",
          "en": "Alert on error rates and latency that breach SLOs, not on every CPU spike to 80%."
        },
        "tags": [
          "alerting",
          "slo",
          "burn rate",
          "runbook",
          "on-call"
        ]
      },
      {
        "id": "obs-dashboards",
        "priority": "nice",
        "title": {
          "id": "Dashboard per service",
          "en": "A dashboard per service"
        },
        "summary": {
          "id": "Setiap service punya dashboard standar: trafik, error, latency, saturasi, dan dependency.",
          "en": "Each service has a standard dashboard: traffic, errors, latency, saturation, and dependencies."
        },
        "tags": [
          "dashboard",
          "grafana",
          "deploy annotation"
        ]
      }
    ]
  },
  {
    "id": "incident-management",
    "code": "IM",
    "name": {
      "id": "Incident Management & On-call",
      "en": "Incident Management & On-call"
    },
    "description": {
      "id": "Menangani gangguan production dengan tenang dan terstruktur: siapa melakukan apa, bagaimana berkomunikasi, dan bagaimana belajar darinya.",
      "en": "Handling production incidents calmly and in a structured way: who does what, how to communicate, and how to learn from them."
    },
    "file": "incidentManagement",
    "practices": [
      {
        "id": "im-severity-levels",
        "priority": "must",
        "title": {
          "id": "Definisikan level severity",
          "en": "Define severity levels"
        },
        "summary": {
          "id": "Tetapkan kriteria SEV1–SEV3 yang jelas, beserta siapa yang dilibatkan dan seberapa cepat harus direspons.",
          "en": "Set clear SEV1–SEV3 criteria, with who gets involved and how fast they must respond."
        },
        "tags": [
          "severity",
          "sev1",
          "triage",
          "escalation"
        ]
      },
      {
        "id": "im-roles",
        "priority": "should",
        "title": {
          "id": "Bagi peran saat insiden",
          "en": "Assign roles during incidents"
        },
        "summary": {
          "id": "Pisahkan incident commander, pemegang komunikasi, dan engineer yang memperbaiki.",
          "en": "Separate the incident commander, the communications lead, and the engineers fixing it."
        },
        "tags": [
          "incident commander",
          "roles",
          "communication"
        ]
      },
      {
        "id": "im-mitigate-first",
        "priority": "must",
        "title": {
          "id": "Pulihkan dulu, cari akar masalah kemudian",
          "en": "Mitigate first, find root cause later"
        },
        "summary": {
          "id": "Prioritaskan langkah tercepat yang mengembalikan layanan: rollback, matikan feature flag, atau tambah kapasitas.",
          "en": "Prioritize the fastest way to restore service: rollback, flip a feature flag, or add capacity."
        },
        "tags": [
          "mitigation",
          "rollback",
          "kill switch",
          "mttr"
        ]
      },
      {
        "id": "im-runbooks",
        "priority": "should",
        "title": {
          "id": "Runbook untuk setiap alert",
          "en": "A runbook for every alert"
        },
        "summary": {
          "id": "Setiap alert menautkan dokumen singkat: artinya apa, cara cek, dan langkah perbaikan.",
          "en": "Every alert links a short doc: what it means, how to check, and how to fix it."
        },
        "tags": [
          "runbook",
          "on-call",
          "alerting",
          "automation"
        ]
      },
      {
        "id": "im-status-communication",
        "priority": "should",
        "title": {
          "id": "Komunikasi status yang jujur dan rutin",
          "en": "Honest, regular status communication"
        },
        "summary": {
          "id": "Umumkan gangguan di status page, beri update berkala walaupun belum ada kabar baru.",
          "en": "Announce incidents on a status page and post regular updates even when nothing has changed."
        },
        "tags": [
          "status page",
          "communication",
          "customer trust"
        ]
      },
      {
        "id": "im-healthy-oncall",
        "priority": "should",
        "title": {
          "id": "Rotasi on-call yang sehat",
          "en": "A healthy on-call rotation"
        },
        "summary": {
          "id": "Rotasi adil, ada cadangan, alert berisik dikurangi, dan beban on-call diakui (kompensasi atau libur pengganti).",
          "en": "Fair rotations, a backup person, fewer noisy alerts, and recognized on-call load (pay or time off)."
        },
        "tags": [
          "on-call",
          "burnout",
          "rotation",
          "alert fatigue"
        ]
      },
      {
        "id": "im-postmortem-actions",
        "priority": "must",
        "title": {
          "id": "Postmortem dengan action item yang dilacak",
          "en": "Postmortems with tracked action items"
        },
        "summary": {
          "id": "Setiap insiden SEV1/SEV2 menghasilkan postmortem tanpa menyalahkan, dengan tindakan perbaikan yang punya pemilik dan tenggat.",
          "en": "Every SEV1/SEV2 gets a blameless postmortem with fixes that have owners and deadlines."
        },
        "tags": [
          "postmortem",
          "blameless",
          "action items",
          "learning"
        ]
      }
    ]
  },
  {
    "id": "finops",
    "code": "FO",
    "name": {
      "id": "Cost Efficiency (FinOps)",
      "en": "Cost Efficiency (FinOps)"
    },
    "description": {
      "id": "Menjaga biaya cloud tetap terlihat, terkendali, dan sebanding dengan nilai yang dihasilkan.",
      "en": "Keeping cloud cost visible, under control, and proportional to the value it delivers."
    },
    "file": "finops",
    "practices": [
      {
        "id": "fo-tagging",
        "priority": "must",
        "title": {
          "id": "Tag semua resource",
          "en": "Tag every resource"
        },
        "summary": {
          "id": "Setiap resource cloud diberi tag tim, service, dan environment supaya biaya bisa dipecah.",
          "en": "Every cloud resource carries team, service, and environment tags so costs can be broken down."
        },
        "tags": [
          "tagging",
          "cost allocation",
          "showback"
        ]
      },
      {
        "id": "fo-budget-alerts",
        "priority": "must",
        "title": {
          "id": "Budget dan alert anomali biaya",
          "en": "Budgets and cost anomaly alerts"
        },
        "summary": {
          "id": "Pasang anggaran per akun/tim dan alert untuk lonjakan biaya yang tidak wajar.",
          "en": "Set budgets per account/team and alerts for unusual cost spikes."
        },
        "tags": [
          "budget",
          "anomaly detection",
          "alert"
        ]
      },
      {
        "id": "fo-right-sizing",
        "priority": "should",
        "title": {
          "id": "Right-sizing berdasarkan pemakaian nyata",
          "en": "Right-size from real usage"
        },
        "summary": {
          "id": "Sesuaikan ukuran instance, database, dan request/limit container dengan pemakaian aktual.",
          "en": "Match instance, database, and container request/limit sizes to actual usage."
        },
        "tags": [
          "right-sizing",
          "utilization",
          "autoscaling"
        ]
      },
      {
        "id": "fo-cleanup",
        "priority": "should",
        "title": {
          "id": "Bersihkan resource yang terlupa",
          "en": "Clean up forgotten resources"
        },
        "summary": {
          "id": "Hapus environment preview, snapshot lama, disk yang tidak terpasang, dan IP yang tidak dipakai.",
          "en": "Delete preview environments, old snapshots, unattached disks, and unused IPs."
        },
        "tags": [
          "cleanup",
          "orphaned resources",
          "non-production",
          "ttl"
        ]
      },
      {
        "id": "fo-hidden-costs",
        "priority": "should",
        "title": {
          "id": "Waspadai biaya tersembunyi",
          "en": "Watch for hidden costs"
        },
        "summary": {
          "id": "Biaya egress, NAT gateway, log/metrik, dan request API sering lebih besar dari perkiraan.",
          "en": "Egress, NAT gateways, logs/metrics, and API request charges are often bigger than expected."
        },
        "tags": [
          "egress",
          "nat gateway",
          "logging cost",
          "data transfer"
        ]
      },
      {
        "id": "fo-commitments",
        "priority": "nice",
        "title": {
          "id": "Manfaatkan diskon komitmen dan spot",
          "en": "Use commitment discounts and spot"
        },
        "summary": {
          "id": "Beban yang stabil memakai reserved/savings plan; beban yang bisa dihentikan memakai spot/preemptible.",
          "en": "Stable workloads use reserved/savings plans; interruptible workloads use spot/preemptible."
        },
        "tags": [
          "reserved instances",
          "savings plan",
          "spot",
          "discount"
        ]
      },
      {
        "id": "fo-unit-cost",
        "priority": "nice",
        "title": {
          "id": "Ukur biaya per unit bisnis",
          "en": "Measure cost per business unit"
        },
        "summary": {
          "id": "Hitung biaya per user aktif, per transaksi, atau per tenant, bukan hanya total tagihan.",
          "en": "Track cost per active user, per transaction, or per tenant, not just the total bill."
        },
        "tags": [
          "unit economics",
          "cost per user",
          "design review"
        ]
      }
    ]
  },
  {
    "id": "testing",
    "code": "TS",
    "name": {
      "id": "Testing & Quality",
      "en": "Testing & Quality"
    },
    "description": {
      "id": "Strategi test yang memberi rasa aman saat deploy, tanpa membuat pipeline lambat dan rapuh.",
      "en": "A test strategy that makes deploys feel safe without making the pipeline slow and flaky."
    },
    "file": "testing",
    "practices": [
      {
        "id": "test-pyramid",
        "priority": "should",
        "title": {
          "id": "Ikuti piramida test",
          "en": "Follow the test pyramid"
        },
        "summary": {
          "id": "Banyak unit test, integration test secukupnya, dan E2E hanya untuk alur paling kritis.",
          "en": "Many unit tests, enough integration tests, and E2E only for the most critical flows."
        },
        "tags": [
          "test pyramid",
          "unit",
          "integration",
          "e2e"
        ]
      },
      {
        "id": "test-real-db",
        "priority": "should",
        "title": {
          "id": "Integration test dengan database asli",
          "en": "Integration tests with a real database"
        },
        "summary": {
          "id": "Jalankan test terhadap engine database yang sama dengan production (misalnya lewat Testcontainers).",
          "en": "Run tests against the same database engine as production (e.g. via Testcontainers)."
        },
        "tags": [
          "testcontainers",
          "integration test",
          "database"
        ]
      },
      {
        "id": "test-failure-paths",
        "priority": "must",
        "title": {
          "id": "Test skenario gagal, bukan hanya skenario sukses",
          "en": "Test failure paths, not just happy paths"
        },
        "summary": {
          "id": "Uji timeout, input tidak valid, izin ditolak, pesan dobel, dan dependency yang mati.",
          "en": "Test timeouts, invalid input, denied permissions, duplicate messages, and dead dependencies."
        },
        "tags": [
          "negative test",
          "edge case",
          "fault injection",
          "idor"
        ]
      },
      {
        "id": "test-contract",
        "priority": "nice",
        "title": {
          "id": "Contract test antar service",
          "en": "Contract tests between services"
        },
        "summary": {
          "id": "Pastikan perubahan di provider tidak merusak consumer, tanpa harus menjalankan seluruh sistem.",
          "en": "Make sure provider changes do not break consumers without running the whole system."
        },
        "tags": [
          "contract test",
          "pact",
          "microservices"
        ]
      },
      {
        "id": "test-migrations",
        "priority": "should",
        "title": {
          "id": "Test migrasi database",
          "en": "Test database migrations"
        },
        "summary": {
          "id": "Jalankan migrasi naik (dan turun, kalau ada) di CI terhadap salinan skema yang realistis.",
          "en": "Run migrations up (and down, if supported) in CI against a realistic schema copy."
        },
        "tags": [
          "migration",
          "ci",
          "schema"
        ]
      },
      {
        "id": "test-quality-gate",
        "priority": "must",
        "title": {
          "id": "Quality gate di CI",
          "en": "A quality gate in CI"
        },
        "summary": {
          "id": "Lint, typecheck, test, dan security scan wajib lulus sebelum merge.",
          "en": "Lint, typecheck, tests, and security scans must pass before merging."
        },
        "tags": [
          "ci",
          "quality gate",
          "lint",
          "branch protection"
        ]
      },
      {
        "id": "test-flaky",
        "priority": "should",
        "title": {
          "id": "Tangani flaky test dengan serius",
          "en": "Treat flaky tests seriously"
        },
        "summary": {
          "id": "Test yang kadang lulus kadang gagal harus segera diperbaiki atau dikarantina.",
          "en": "Tests that pass and fail randomly must be fixed or quarantined quickly."
        },
        "tags": [
          "flaky",
          "reliability",
          "ci"
        ]
      }
    ]
  },
  {
    "id": "configuration",
    "code": "CM",
    "name": {
      "id": "Configuration Management",
      "en": "Configuration Management"
    },
    "description": {
      "id": "Mengelola konfigurasi aplikasi supaya tervalidasi, terlacak, bisa di-rollback, dan tidak tercampur dengan secret.",
      "en": "Managing app configuration so it is validated, tracked, revertible, and kept separate from secrets."
    },
    "file": "configuration",
    "practices": [
      {
        "id": "cm-validate-startup",
        "priority": "must",
        "title": {
          "id": "Validasi konfigurasi saat aplikasi start",
          "en": "Validate configuration at startup"
        },
        "summary": {
          "id": "Baca semua konfigurasi di satu tempat, validasi dengan skema, dan gagalkan startup kalau ada yang salah.",
          "en": "Load all configuration in one place, validate it with a schema, and fail startup if anything is wrong."
        },
        "tags": [
          "validation",
          "schema",
          "fail fast",
          "startup"
        ]
      },
      {
        "id": "cm-separate-secrets",
        "priority": "must",
        "title": {
          "id": "Pisahkan konfigurasi dari secret",
          "en": "Separate configuration from secrets"
        },
        "summary": {
          "id": "Nilai biasa (timeout, URL publik) boleh di repo; password dan API key hanya dari secret manager.",
          "en": "Plain values (timeouts, public URLs) can live in the repo; passwords and API keys come only from a secret manager."
        },
        "tags": [
          "secrets",
          "configuration",
          "secret manager",
          "review"
        ]
      },
      {
        "id": "cm-as-code",
        "priority": "should",
        "title": {
          "id": "Konfigurasi sebagai kode yang di-review",
          "en": "Configuration as reviewed code"
        },
        "summary": {
          "id": "Perubahan konfigurasi production melewati PR dan pipeline yang sama dengan kode.",
          "en": "Production config changes go through the same PRs and pipeline as code."
        },
        "tags": [
          "gitops",
          "config as code",
          "audit",
          "review"
        ]
      },
      {
        "id": "cm-dynamic-rollout",
        "priority": "should",
        "title": {
          "id": "Konfigurasi dinamis diluncurkan bertahap",
          "en": "Roll out dynamic config gradually"
        },
        "summary": {
          "id": "Konfigurasi yang bisa berubah tanpa deploy tetap divalidasi, diluncurkan bertahap, dan bisa dikembalikan dengan cepat.",
          "en": "Config that changes without a deploy is still validated, rolled out gradually, and quickly revertible."
        },
        "tags": [
          "dynamic config",
          "rollout",
          "rollback",
          "last known good"
        ]
      },
      {
        "id": "cm-documented-keys",
        "priority": "nice",
        "title": {
          "id": "Dokumentasikan setiap kunci konfigurasi",
          "en": "Document every configuration key"
        },
        "summary": {
          "id": "Setiap kunci punya penjelasan, satuan, nilai default, dan contoh di .env.example atau README.",
          "en": "Every key has a description, unit, default, and example in .env.example or the README."
        },
        "tags": [
          "documentation",
          "env example",
          "onboarding"
        ]
      },
      {
        "id": "cm-drift-detection",
        "priority": "nice",
        "title": {
          "id": "Deteksi drift konfigurasi",
          "en": "Detect configuration drift"
        },
        "summary": {
          "id": "Bandingkan konfigurasi yang berjalan dengan yang ada di repo, dan beri alert saat berbeda.",
          "en": "Compare running configuration with what is in the repo, and alert when they differ."
        },
        "tags": [
          "drift",
          "gitops",
          "terraform",
          "argo cd"
        ]
      }
    ]
  },
  {
    "id": "infrastructure",
    "code": "IC",
    "name": {
      "id": "Infrastructure & Containers",
      "en": "Infrastructure & Containers"
    },
    "description": {
      "id": "Mengelola infrastruktur sebagai kode dan menjalankan container dengan resource, health check, dan shutdown yang benar.",
      "en": "Managing infrastructure as code and running containers with the right resources, health checks, and shutdown behavior."
    },
    "file": "infrastructure",
    "practices": [
      {
        "id": "ic-iac",
        "priority": "must",
        "title": {
          "id": "Semua infrastruktur ditulis sebagai kode",
          "en": "All infrastructure defined as code"
        },
        "summary": {
          "id": "Server, database, jaringan, dan izin dibuat lewat Terraform/OpenTofu/Pulumi dan diubah lewat PR, bukan klik di console.",
          "en": "Servers, databases, networks, and permissions are created with Terraform/OpenTofu/Pulumi and changed via PRs, not console clicks."
        },
        "tags": [
          "terraform",
          "opentofu",
          "infrastructure as code",
          "gitops"
        ]
      },
      {
        "id": "ic-remote-state",
        "priority": "must",
        "title": {
          "id": "State remote dengan locking dan akses terbatas",
          "en": "Remote state with locking and restricted access"
        },
        "summary": {
          "id": "Simpan state Terraform di backend remote yang terenkripsi dan punya lock, dan pisahkan state per environment.",
          "en": "Keep Terraform state in an encrypted remote backend with locking, split per environment."
        },
        "tags": [
          "terraform state",
          "locking",
          "blast radius",
          "secrets"
        ]
      },
      {
        "id": "ic-resources",
        "priority": "must",
        "title": {
          "id": "Atur resource request dan limit",
          "en": "Set resource requests and limits"
        },
        "summary": {
          "id": "Setiap container punya request CPU dan memori, plus limit memori, berdasarkan pemakaian yang diukur.",
          "en": "Every container has CPU and memory requests, plus a memory limit, based on measured usage."
        },
        "tags": [
          "kubernetes",
          "requests",
          "limits",
          "oomkilled"
        ]
      },
      {
        "id": "ic-probes",
        "priority": "must",
        "title": {
          "id": "Bedakan liveness, readiness, dan startup probe",
          "en": "Distinguish liveness, readiness, and startup probes"
        },
        "summary": {
          "id": "Readiness menentukan pod menerima trafik atau tidak. Liveness hanya mengecek proses macet. Startup probe memberi waktu untuk aplikasi yang lambat start.",
          "en": "Readiness decides whether a pod gets traffic. Liveness only checks for a stuck process. Startup probes give slow-starting apps time."
        },
        "tags": [
          "liveness",
          "readiness",
          "health check",
          "kubernetes"
        ]
      },
      {
        "id": "ic-graceful-shutdown",
        "priority": "should",
        "title": {
          "id": "Shutdown yang rapi",
          "en": "Graceful shutdown"
        },
        "summary": {
          "id": "Saat menerima SIGTERM, aplikasi berhenti menerima request baru dan menyelesaikan yang sedang berjalan sebelum keluar.",
          "en": "On SIGTERM, the app stops accepting new requests and finishes in-flight ones before exiting."
        },
        "tags": [
          "sigterm",
          "graceful shutdown",
          "zero downtime",
          "prestop"
        ]
      },
      {
        "id": "ic-immutable",
        "priority": "nice",
        "title": {
          "id": "Infrastruktur immutable dan environment yang mirip",
          "en": "Immutable infrastructure and similar environments"
        },
        "summary": {
          "id": "Jangan patch server lewat SSH. Ganti dengan image baru, dan pakai modul yang sama untuk dev, staging, dan production.",
          "en": "Don't patch servers over SSH. Replace them with new images, and use the same modules for dev, staging, and production."
        },
        "tags": [
          "immutable infrastructure",
          "environment parity",
          "modules",
          "preview environments"
        ]
      }
    ]
  },
  {
    "id": "feature-flags",
    "code": "FF",
    "name": {
      "id": "Feature Flags & Experimentation",
      "en": "Feature Flags & Experimentation"
    },
    "description": {
      "id": "Mengendalikan siapa melihat fitur apa tanpa deploy ulang, dan menguji perubahan dengan eksperimen yang jujur.",
      "en": "Controlling who sees which feature without redeploying, and testing changes with honest experiments."
    },
    "file": "featureFlags",
    "practices": [
      {
        "id": "ff-flag-types",
        "priority": "should",
        "title": {
          "id": "Bedakan jenis flag",
          "en": "Distinguish flag types"
        },
        "summary": {
          "id": "Flag rilis (sementara), kill switch operasional (jangka panjang), flag eksperimen, dan flag izin/paket punya aturan berbeda.",
          "en": "Release flags (temporary), ops kill switches (long-lived), experiment flags, and permission/plan flags follow different rules."
        },
        "tags": [
          "feature flags",
          "kill switch",
          "release toggle",
          "flag types"
        ]
      },
      {
        "id": "ff-safe-defaults",
        "priority": "must",
        "title": {
          "id": "Default yang aman saat flag service gagal",
          "en": "Safe defaults when the flag service fails"
        },
        "summary": {
          "id": "Setiap flag punya nilai default di kode, dan aplikasi tetap jalan kalau flag service lambat atau mati.",
          "en": "Every flag has a default in code, and the app keeps working if the flag service is slow or down."
        },
        "tags": [
          "defaults",
          "resilience",
          "flag service",
          "cache"
        ]
      },
      {
        "id": "ff-consistent-assignment",
        "priority": "should",
        "title": {
          "id": "Pembagian user yang konsisten",
          "en": "Consistent user assignment"
        },
        "summary": {
          "id": "Untuk rollout persentase, hash ID user (atau tenant) supaya user yang sama selalu mendapat variasi yang sama.",
          "en": "For percentage rollouts, hash the user (or tenant) ID so the same user always gets the same variation."
        },
        "tags": [
          "rollout",
          "bucketing",
          "hashing",
          "consistency"
        ]
      },
      {
        "id": "ff-cleanup",
        "priority": "should",
        "title": {
          "id": "Hapus flag yang sudah selesai",
          "en": "Remove finished flags"
        },
        "summary": {
          "id": "Flag rilis yang sudah 100% aktif dihapus dari kode dan dari flag service dalam waktu yang ditentukan.",
          "en": "Release flags at 100% are removed from code and the flag service within a set time."
        },
        "tags": [
          "technical debt",
          "cleanup",
          "expiry",
          "ownership"
        ]
      },
      {
        "id": "ff-experiment-design",
        "priority": "should",
        "title": {
          "id": "Rancang eksperimen sebelum menjalankannya",
          "en": "Design experiments before running them"
        },
        "summary": {
          "id": "Tentukan metrik utama, metrik pengaman (guardrail), dan ukuran sampel sebelum A/B test dimulai.",
          "en": "Define the primary metric, guardrail metrics, and sample size before an A/B test starts."
        },
        "tags": [
          "a/b testing",
          "experiment",
          "statistics",
          "guardrail metrics"
        ]
      },
      {
        "id": "ff-audit-test",
        "priority": "nice",
        "title": {
          "id": "Audit perubahan flag dan uji kedua jalur",
          "en": "Audit flag changes and test both paths"
        },
        "summary": {
          "id": "Catat siapa mengubah flag kapan, dan pastikan test mencakup kondisi flag aktif maupun mati.",
          "en": "Log who changed which flag and when, and make sure tests cover both flag-on and flag-off."
        },
        "tags": [
          "audit",
          "testing",
          "observability",
          "access control"
        ]
      }
    ]
  },
  {
    "id": "deployment",
    "code": "DP",
    "name": {
      "id": "Deployment & Operations",
      "en": "Deployment & Operations"
    },
    "description": {
      "id": "Merilis perubahan dengan sering, aman, dan bisa dibatalkan dengan cepat kalau ada masalah.",
      "en": "Shipping changes often and safely, with a fast way back when something goes wrong."
    },
    "file": "deployment",
    "practices": [
      {
        "id": "deploy-ci-cd",
        "priority": "must",
        "title": {
          "id": "Deploy otomatis lewat CI/CD",
          "en": "Automated deploys through CI/CD"
        },
        "summary": {
          "id": "Setiap deploy berjalan lewat pipeline yang sama, bukan perintah manual dari laptop.",
          "en": "Every deploy goes through the same pipeline, not manual commands from a laptop."
        },
        "tags": [
          "ci/cd",
          "pipeline",
          "artifact",
          "automation"
        ]
      },
      {
        "id": "deploy-progressive",
        "priority": "should",
        "title": {
          "id": "Rilis bertahap (canary / blue-green)",
          "en": "Progressive delivery (canary / blue-green)"
        },
        "summary": {
          "id": "Kirim versi baru ke sebagian kecil trafik dulu, pantau, lalu naikkan bertahap.",
          "en": "Send the new version to a small slice of traffic first, watch it, then ramp up."
        },
        "tags": [
          "canary",
          "blue green",
          "progressive delivery",
          "argo rollouts"
        ]
      },
      {
        "id": "deploy-rollback",
        "priority": "must",
        "title": {
          "id": "Rollback cepat dan teruji",
          "en": "Fast, tested rollback"
        },
        "summary": {
          "id": "Pastikan versi sebelumnya bisa dikembalikan dalam hitungan menit.",
          "en": "Make sure you can return to the previous version within minutes."
        },
        "tags": [
          "rollback",
          "incident",
          "release"
        ]
      },
      {
        "id": "deploy-feature-flags",
        "priority": "should",
        "title": {
          "id": "Pisahkan deploy dan rilis dengan feature flag",
          "en": "Separate deploy from release with feature flags"
        },
        "summary": {
          "id": "Kode baru bisa sudah ter-deploy tapi belum aktif, lalu dinyalakan bertahap untuk user tertentu.",
          "en": "New code can be deployed but inactive, then switched on gradually for chosen users."
        },
        "tags": [
          "feature flag",
          "toggle",
          "dark launch"
        ]
      },
      {
        "id": "deploy-iac",
        "priority": "should",
        "title": {
          "id": "Infrastructure as code",
          "en": "Infrastructure as code"
        },
        "summary": {
          "id": "Definisikan server, jaringan, database, dan izin dalam kode (Terraform, Pulumi) yang di-review.",
          "en": "Define servers, networks, databases, and permissions in reviewed code (Terraform, Pulumi)."
        },
        "tags": [
          "iac",
          "terraform",
          "pulumi",
          "gitops"
        ]
      },
      {
        "id": "deploy-env-config",
        "priority": "must",
        "title": {
          "id": "Konfigurasi terpisah per environment",
          "en": "Separate configuration per environment"
        },
        "summary": {
          "id": "Kode sama di semua environment; perbedaan hanya di konfigurasi dan secret.",
          "en": "The same code runs everywhere; only configuration and secrets differ."
        },
        "tags": [
          "config",
          "environment",
          "12 factor",
          "staging"
        ]
      },
      {
        "id": "deploy-zero-downtime",
        "priority": "should",
        "title": {
          "id": "Deploy tanpa downtime",
          "en": "Zero-downtime deploys"
        },
        "summary": {
          "id": "Pakai rolling update dengan readiness check dan graceful shutdown.",
          "en": "Use rolling updates with readiness checks and graceful shutdown."
        },
        "tags": [
          "rolling update",
          "zero downtime",
          "kubernetes"
        ]
      },
      {
        "id": "deploy-postmortem",
        "priority": "nice",
        "title": {
          "id": "Postmortem tanpa menyalahkan",
          "en": "Blameless postmortems"
        },
        "summary": {
          "id": "Setelah insiden, tulis kronologi, akar masalah, dan tindakan perbaikan tanpa mencari kambing hitam.",
          "en": "After incidents, write the timeline, root cause, and action items without assigning blame."
        },
        "tags": [
          "postmortem",
          "incident",
          "blameless",
          "learning"
        ]
      }
    ]
  }
];

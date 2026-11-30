import type { Module } from '../types';

export const authentication: Module = {
  id: 'authentication',
  code: 'AN',
  name: { id: 'Authentication', en: 'Authentication' },
  description: {
    id: 'Memastikan pengguna memang orang yang dia klaim: login, sesi, token, MFA, dan pemulihan akun.',
    en: 'Proving users are who they claim to be: login, sessions, tokens, MFA, and account recovery.',
  },
  diagram: {
    title: { id: 'Alur autentikasi umum', en: 'Typical authentication flow' },
    rows: [
      [{ id: 'user', label: { id: 'User', en: 'User' }, sub: { id: 'email + password', en: 'email + password' } }],
      [{ id: 'limit', label: { id: 'Rate limiter', en: 'Rate limiter' }, sub: { id: 'per akun + IP', en: 'per account + IP' }, tone: 'warning' }],
      [{ id: 'verify', label: { id: 'Verifikasi hash', en: 'Verify hash' }, sub: { id: 'Argon2id / bcrypt', en: 'Argon2id / bcrypt' }, tone: 'primary' }],
      [{ id: 'mfa', label: { id: 'Faktor kedua', en: 'Second factor' }, sub: { id: 'passkey / TOTP', en: 'passkey / TOTP' }, tone: 'accent' }],
      [
        { id: 'session', label: { id: 'Cookie sesi', en: 'Session cookie' }, sub: { id: 'web', en: 'web' }, tone: 'success' },
        { id: 'token', label: { id: 'Access + refresh token', en: 'Access + refresh token' }, sub: { id: 'mobile / API', en: 'mobile / API' }, tone: 'success' },
      ],
    ],
    edges: [
      { from: 'user', to: 'limit' },
      { from: 'limit', to: 'verify', label: { id: 'lolos', en: 'allowed' } },
      { from: 'verify', to: 'mfa', label: { id: 'cocok', en: 'match' } },
      { from: 'mfa', to: 'session' },
      { from: 'mfa', to: 'token' },
    ],
    caption: {
      id: 'Setiap lapisan menutup satu jenis serangan: brute force, kebocoran database, dan pencurian password.',
      en: 'Each layer blocks one kind of attack: brute force, database leaks, and stolen passwords.',
    },
  },
  practices: [
    {
      id: 'auth-password-hashing',
      priority: 'must',
      title: { id: 'Hash password dengan algoritma adaptif', en: 'Hash passwords with an adaptive algorithm' },
      summary: {
        id: 'Simpan password memakai Argon2id, scrypt, atau bcrypt. Jangan plaintext, MD5, atau SHA-256 polos.',
        en: 'Store passwords with Argon2id, scrypt, or bcrypt. Never plaintext, MD5, or bare SHA-256.',
      },
      why: {
        id: 'Kalau database bocor, hash yang sengaja dibuat lambat dan memakai salt membuat penyerang butuh waktu sangat lama untuk menebak password. Hash cepat seperti SHA-256 bisa dicoba miliaran kali per detik dengan GPU.',
        en: 'If the database leaks, a deliberately slow, salted hash makes guessing passwords take a very long time. Fast hashes like SHA-256 can be tried billions of times per second on a GPU.',
      },
      how: {
        id: [
          'Pakai Argon2id (OWASP: minimal 19 MiB memori, 2 iterasi, 1 paralelisme). Kalau tidak tersedia, pakai bcrypt dengan cost minimal 10, dan ingat bcrypt hanya membaca 72 byte pertama.',
          'Biarkan library membuat salt unik per user, jangan bikin sendiri.',
          'Simpan parameter di string hash supaya bisa di-upgrade bertahap saat user login berikutnya.',
          'Izinkan password panjang (minimal sampai 64 karakter) dan cek terhadap daftar password yang pernah bocor.',
        ],
        en: [
          'Use Argon2id (OWASP minimum: 19 MiB memory, 2 iterations, parallelism 1). If unavailable, use bcrypt with a cost of at least 10, and remember bcrypt only reads the first 72 bytes.',
          'Let the library generate a unique salt per user; never roll your own.',
          'Keep the parameters inside the hash string so you can upgrade them gradually on next login.',
          'Allow long passwords (at least up to 64 characters) and check them against known breached passwords.',
        ],
      },
      avoid: {
        id: ['MD5, SHA-1, atau SHA-256 tanpa key stretching', 'Mengenkripsi password (bisa didekripsi balik)', 'Aturan komposisi yang aneh tapi panjang maksimal pendek'],
        en: ['MD5, SHA-1, or SHA-256 without key stretching', 'Encrypting passwords (they can be decrypted)', 'Odd composition rules with a short maximum length'],
      },
      example: {
        lang: 'ts',
        caption: { id: 'Node.js dengan library argon2', en: 'Node.js with the argon2 library' },
        code: `import argon2 from 'argon2';

// saat registrasi / ganti password
const hash = await argon2.hash(password, { type: argon2.argon2id });

// saat login
const ok = await argon2.verify(user.passwordHash, inputPassword);
if (ok && argon2.needsRehash(user.passwordHash)) {
  await saveHash(user.id, await argon2.hash(inputPassword));
}`,
      },
      diagram: {
        title: { id: 'Simpan dan verifikasi password', en: 'Storing and verifying a password' },
        rows: [
          [
            { id: 'reg', label: { id: 'Registrasi', en: 'Sign up' }, tone: 'neutral' },
            { id: 'login', label: { id: 'Login', en: 'Log in' }, tone: 'neutral' },
          ],
          [
            { id: 'h1', label: { id: 'argon2.hash()', en: 'argon2.hash()' }, sub: { id: 'salt acak otomatis', en: 'random salt built in' }, tone: 'primary' },
            { id: 'h2', label: { id: 'argon2.verify()', en: 'argon2.verify()' }, sub: { id: 'bandingkan hash', en: 'compare hashes' }, tone: 'primary' },
          ],
          [{ id: 'db', label: { id: 'Database', en: 'Database' }, sub: { id: 'hanya menyimpan hash', en: 'stores only the hash' }, tone: 'accent' }],
        ],
        edges: [
          { from: 'reg', to: 'h1' },
          { from: 'login', to: 'h2' },
          { from: 'h1', to: 'db', label: { id: 'simpan', en: 'save' } },
          { from: 'db', to: 'h2', label: { id: 'baca hash', en: 'read hash' }, dashed: true },
        ],
      },
      scenario: {
        id: 'Database sebuah forum komunitas dengan 200.000 akun bocor, dan password-nya disimpan sebagai MD5 tanpa salt. Dengan satu GPU, penyerang memecahkan sebagian besar password dalam beberapa jam, lalu mencobanya ke akun email dan e-wallet korban. Kalau disimpan dengan Argon2id, setiap tebakan jadi ribuan kali lebih mahal, sehingga waktu yang ada cukup untuk memaksa semua user mengganti password.',
        en: 'A community forum\'s database with 200,000 accounts leaked, and passwords were stored as unsalted MD5. With a single GPU, the attacker cracked most of them in hours and then tried them on victims\' email and e-wallet accounts. Stored with Argon2id, every guess would be thousands of times more expensive, buying enough time to force every user to change their password.',
      },
      references: [
        { label: 'OWASP Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html' },
      ],
      tags: ['password', 'hashing', 'argon2', 'bcrypt', 'crypto'],
    },
    {
      id: 'auth-rate-limit-login',
      priority: 'must',
      title: { id: 'Batasi percobaan login', en: 'Rate limit login attempts' },
      summary: {
        id: 'Terapkan rate limit per akun dan per IP pada login, OTP, dan reset password.',
        en: 'Apply per-account and per-IP rate limits to login, OTP, and password reset.',
      },
      why: {
        id: 'Tanpa batas, penyerang bisa melakukan brute force atau credential stuffing, yaitu mencoba ribuan pasangan email-password hasil bocoran situs lain.',
        en: 'Without limits, attackers can brute force or run credential stuffing, trying thousands of email and password pairs leaked from other sites.',
      },
      how: {
        id: [
          'Batasi kombinasi akun + IP, misalnya 5 kali gagal per 15 menit.',
          'Tambahkan jeda bertahap atau CAPTCHA setelah beberapa kegagalan, bukan langsung mengunci permanen.',
          'Batasi juga per IP secara global untuk menahan serangan yang menyebar ke banyak akun.',
          'Pantau lonjakan login gagal dan kirim alert.',
        ],
        en: [
          'Limit per account + IP, e.g. 5 failures per 15 minutes.',
          'Add progressive delays or a CAPTCHA after several failures instead of a permanent lockout.',
          'Also limit per IP globally to slow down attacks spread across many accounts.',
          'Monitor spikes in failed logins and alert on them.',
        ],
      },
      avoid: {
        id: ['Lockout permanen yang bisa dipakai orang lain untuk mengunci akun korban', 'Rate limit hanya di frontend'],
        en: ['Permanent lockouts that let anyone lock a victim out', 'Rate limiting only in the frontend'],
      },
      scenario: {
        id: 'Aplikasi e-wallet menerima 300.000 percobaan login dalam satu malam dari ribuan IP, memakai daftar email-password hasil kebocoran situs lain. Tanpa rate limit, sekitar 0,5% berhasil masuk dan saldo beberapa akun dipindahkan. Batas per akun + IP, CAPTCHA setelah beberapa kegagalan, dan alert lonjakan login gagal akan membuat serangan itu terdeteksi dan melambat sejak jam pertama.',
        en: 'An e-wallet app received 300,000 login attempts in one night from thousands of IPs, using email and password lists leaked from other sites. Without rate limits, about 0.5% got in and balances in several accounts were moved out. Per-account + IP limits, a CAPTCHA after a few failures, and an alert on failed-login spikes would have detected and slowed the attack within the first hour.',
      },
      references: [
        { label: 'OWASP Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html' },
        { label: 'OWASP — Credential Stuffing Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html' },
      ],
      tags: ['brute force', 'credential stuffing', 'rate limit', 'login', 'captcha'],
    },
    {
      id: 'auth-generic-error',
      priority: 'must',
      title: { id: 'Pesan error login yang generik', en: 'Generic login error messages' },
      summary: {
        id: 'Balas "Email atau password salah" untuk semua kegagalan login.',
        en: 'Reply "Incorrect email or password" for every failed login.',
      },
      why: {
        id: 'Pesan yang berbeda ("email tidak terdaftar" vs "password salah") membocorkan email mana yang terdaftar. Ini disebut user enumeration dan jadi bahan phishing atau brute force terarah.',
        en: 'Different messages ("email not found" vs "wrong password") reveal which emails are registered. This is called user enumeration and feeds phishing or targeted brute force.',
      },
      how: {
        id: [
          'Samakan pesan dan kode status untuk login, lupa password, dan registrasi.',
          'Samakan waktu respons: tetap jalankan verifikasi hash walaupun user tidak ditemukan.',
          'Untuk lupa password, selalu tampilkan "Kalau email terdaftar, link reset sudah dikirim".',
        ],
        en: [
          'Use the same message and status code for login, forgot password, and sign-up.',
          'Equalize response time: still run a hash verification when the user is not found.',
          'For forgot password, always show "If that email exists, we sent a reset link".',
        ],
      },
      example: {
        lang: 'ts',
        code: `const user = await users.findByEmail(email);
// verifikasi tetap jalan supaya waktu respons sama
const ok = await argon2.verify(user?.passwordHash ?? DUMMY_HASH, password);
if (!user || !ok) {
  throw new UnauthorizedError('Email atau password salah');
}`,
      },
      scenario: {
        id: 'Halaman login aplikasi pinjaman online membalas "Email tidak terdaftar" atau "Password salah" secara berbeda. Penipu memakai perbedaan itu untuk menyaring 50.000 email dan menemukan 4.000 yang terdaftar, lalu mengirim email phishing yang meniru aplikasi tersebut khusus ke mereka. Pesan generik dan waktu respons yang sama membuat daftar email itu tidak bisa disaring.',
        en: 'An online lending app\'s login page replied "Email not registered" or "Wrong password" differently. Scammers used that difference to filter 50,000 emails and found 4,000 registered ones, then sent them phishing emails imitating the app. A generic message and equal response times make that email list impossible to filter.',
      },
      references: [
        { label: 'OWASP — Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html' },
      ],
      tags: ['user enumeration', 'error message', 'login', 'timing attack'],
    },
    {
      id: 'auth-secure-cookie',
      priority: 'must',
      title: { id: 'Cookie sesi dengan atribut aman', en: 'Session cookies with secure attributes' },
      summary: {
        id: 'Set cookie sesi dengan HttpOnly, Secure, SameSite, dan cakupan path/domain seketat mungkin.',
        en: 'Set session cookies with HttpOnly, Secure, SameSite, and the narrowest path/domain scope.',
      },
      why: {
        id: 'HttpOnly mencegah JavaScript (termasuk script XSS) membaca cookie. Secure memastikan cookie hanya dikirim lewat HTTPS. SameSite mengurangi risiko CSRF.',
        en: 'HttpOnly stops JavaScript (including XSS payloads) from reading the cookie. Secure keeps it on HTTPS only. SameSite reduces CSRF risk.',
      },
      how: {
        id: [
          'Pakai prefix __Host- supaya cookie terikat ke domain persis dan wajib Secure.',
          'Buat session ID baru setelah login untuk mencegah session fixation.',
          'Tetapkan idle timeout (misalnya 30 menit) dan absolute timeout (misalnya 12 jam).',
        ],
        en: [
          'Use the __Host- prefix so the cookie is bound to the exact host and must be Secure.',
          'Issue a new session ID after login to prevent session fixation.',
          'Set an idle timeout (e.g. 30 minutes) and an absolute timeout (e.g. 12 hours).',
        ],
      },
      example: {
        lang: 'http',
        code: 'Set-Cookie: __Host-sid=8f3c...; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=1800',
      },
      scenario: {
        id: 'Kolom komentar di portal berita punya celah XSS, dan cookie sesinya tidak memakai HttpOnly. Script yang disisipkan penyerang mengirim document.cookie setiap pembaca ke server miliknya, termasuk cookie milik admin redaksi. Dengan HttpOnly, script yang sama tidak bisa membaca cookie sesi, sehingga XSS tidak langsung berubah menjadi pengambilalihan akun.',
        en: 'A news portal\'s comment section had an XSS hole, and its session cookie lacked HttpOnly. The attacker\'s injected script sent every reader\'s document.cookie to the attacker\'s server, including the editorial admin\'s cookie. With HttpOnly, the same script cannot read the session cookie, so the XSS does not instantly become an account takeover.',
      },
      references: [
        { label: 'OWASP — Session Management Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html' },
        { label: 'MDN — Using HTTP cookies', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies' },
      ],
      tags: ['cookie', 'session', 'xss', 'csrf', 'samesite'],
    },
    {
      id: 'auth-short-lived-tokens',
      priority: 'must',
      title: { id: 'Access token berumur pendek + refresh token rotation', en: 'Short-lived access tokens with refresh rotation' },
      summary: {
        id: 'Access token cukup 5–15 menit. Refresh token diganti setiap dipakai dan bisa dicabut.',
        en: 'Keep access tokens to 5–15 minutes. Rotate refresh tokens on every use and make them revocable.',
      },
      why: {
        id: 'Token yang bocor cepat jadi tidak berguna. Rotasi juga membantu mendeteksi pencurian: kalau refresh token lama dipakai lagi, berarti ada pihak lain yang menyalinnya.',
        en: 'A leaked token stops being useful quickly. Rotation also reveals theft: if an old refresh token is used again, someone else has copied it.',
      },
      how: {
        id: [
          'Simpan hash refresh token di server supaya bisa dicabut.',
          'Kalau refresh token lama dipakai ulang, cabut seluruh "keluarga" token itu dan paksa login ulang.',
          'Verifikasi signature, exp, iss, dan aud di setiap request. Tolak alg "none".',
        ],
        en: [
          'Store a hash of each refresh token server-side so it can be revoked.',
          'If an old refresh token is reused, revoke the whole token family and force a re-login.',
          'Verify signature, exp, iss, and aud on every request. Reject alg "none".',
        ],
      },
      avoid: {
        id: ['JWT berumur berhari-hari tanpa cara mencabutnya', 'Menyimpan token di localStorage pada aplikasi yang rawan XSS'],
        en: ['JWTs that live for days with no way to revoke them', 'Keeping tokens in localStorage in apps exposed to XSS'],
      },
      diagram: {
        title: { id: 'Refresh token rotation', en: 'Refresh token rotation' },
        rows: [
          [{ id: 'c', label: { id: 'Client kirim RT #1', en: 'Client sends RT #1' } }],
          [{ id: 'q', label: { id: 'RT #1 pernah dipakai?', en: 'Was RT #1 used before?' }, tone: 'accent' }],
          [
            { id: 'ok', label: { id: 'Terbitkan AT + RT #2', en: 'Issue AT + RT #2' }, sub: { id: 'RT #1 dinonaktifkan', en: 'RT #1 invalidated' }, tone: 'success' },
            { id: 'theft', label: { id: 'Indikasi pencurian', en: 'Likely theft' }, sub: { id: 'cabut semua RT', en: 'revoke the family' }, tone: 'danger' },
          ],
          [{ id: 'relogin', label: { id: 'Paksa login ulang', en: 'Force re-login' } }],
        ],
        edges: [
          { from: 'c', to: 'q' },
          { from: 'q', to: 'ok', label: { id: 'belum', en: 'no' } },
          { from: 'q', to: 'theft', label: { id: 'sudah', en: 'yes' } },
          { from: 'theft', to: 'relogin' },
        ],
      },
      scenario: {
        id: 'Aplikasi mobile sebuah koperasi memakai JWT berumur 30 hari tanpa refresh token. Saat HP seorang pengurus dicuri, admin tidak bisa mencabut tokennya, dan pencuri masih bisa membuka data anggota selama berminggu-minggu. Access token 10 menit plus refresh token yang disimpan dan bisa dicabut di server akan memutus akses itu dalam hitungan menit.',
        en: 'A cooperative\'s mobile app used 30-day JWTs with no refresh token. When a board member\'s phone was stolen, admins could not revoke the token, and the thief could still open member data for weeks. A 10-minute access token plus a refresh token stored and revocable on the server would have cut that access within minutes.',
      },
      references: [
        { label: 'RFC 9700 — OAuth 2.0 Security Best Current Practice', url: 'https://www.rfc-editor.org/rfc/rfc9700' },
        { label: 'RFC 8725 — JSON Web Token Best Current Practices', url: 'https://www.rfc-editor.org/rfc/rfc8725' },
      ],
      tags: ['jwt', 'token', 'refresh token', 'oauth', 'rotation'],
    },
    {
      id: 'auth-secure-reset',
      priority: 'must',
      title: { id: 'Alur reset password yang aman', en: 'Secure password reset flow' },
      summary: {
        id: 'Token reset acak, sekali pakai, berumur pendek, dan disimpan dalam bentuk hash.',
        en: 'Reset tokens must be random, single-use, short-lived, and stored hashed.',
      },
      why: {
        id: 'Reset password adalah pintu belakang ke akun. Token yang bisa ditebak atau dipakai berulang sama saja dengan melewati login.',
        en: 'Password reset is a back door into the account. A guessable or reusable token is the same as bypassing login.',
      },
      how: {
        id: [
          'Buat token minimal 128-bit dari generator acak yang aman (CSPRNG), simpan hash-nya, berlaku 15–60 menit.',
          'Nonaktifkan token setelah dipakai, lalu cabut semua sesi aktif begitu password diganti.',
          'Kirim email pemberitahuan bahwa password baru saja diubah.',
          'Jangan pakai header Host dari request untuk membuat link reset; pakai base URL dari konfigurasi.',
        ],
        en: [
          'Generate at least 128 bits from a secure random generator (CSPRNG), store only its hash, valid for 15–60 minutes.',
          'Invalidate the token after use, then revoke all active sessions once the password changes.',
          'Email the user that their password was just changed.',
          "Don't build the reset link from the request's Host header; use a configured base URL.",
        ],
      },
      diagram: {
        title: { id: 'Alur reset password', en: 'Password reset flow' },
        rows: [
          [{ id: 'req', label: { id: 'User minta reset', en: 'User requests reset' } }],
          [{ id: 'gen', label: { id: 'Buat token acak', en: 'Generate random token' }, sub: { id: 'simpan hash + expiry', en: 'store hash + expiry' }, tone: 'primary' }],
          [{ id: 'mail', label: { id: 'Kirim link via email', en: 'Email the link' }, tone: 'accent' }],
          [{ id: 'use', label: { id: 'Token valid dan belum dipakai?', en: 'Token valid and unused?' }, tone: 'warning' }],
          [
            { id: 'set', label: { id: 'Ganti password', en: 'Set new password' }, sub: { id: 'cabut semua sesi', en: 'revoke all sessions' }, tone: 'success' },
            { id: 'rej', label: { id: 'Tolak', en: 'Reject' }, tone: 'danger' },
          ],
        ],
        edges: [
          { from: 'req', to: 'gen' },
          { from: 'gen', to: 'mail' },
          { from: 'mail', to: 'use' },
          { from: 'use', to: 'set', label: { id: 'ya', en: 'yes' } },
          { from: 'use', to: 'rej', label: { id: 'tidak', en: 'no' } },
        ],
      },
      scenario: {
        id: 'Aplikasi SaaS membuat link reset password dari header Host request. Penyerang mengirim permintaan reset untuk email korban dengan Host palsu miliknya, korban menerima email asli berisi link ke domain penyerang, dan token reset bocor saat link diklik. Base URL dari konfigurasi plus token sekali pakai berumur 30 menit menutup celah ini.',
        en: 'A SaaS app built password reset links from the request\'s Host header. An attacker requested a reset for the victim\'s email with their own fake Host, the victim received a genuine email linking to the attacker\'s domain, and the reset token leaked when the link was clicked. A base URL from config plus a single-use, 30-minute token closes this hole.',
      },
      references: [
        { label: 'OWASP Forgot Password Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html' },
      ],
      tags: ['reset password', 'token', 'recovery', 'host header'],
    },
    {
      id: 'auth-mfa',
      priority: 'should',
      title: { id: 'Dukung multi-factor authentication', en: 'Support multi-factor authentication' },
      summary: {
        id: 'Sediakan MFA (passkey/WebAuthn atau TOTP) dan wajibkan untuk akun admin.',
        en: 'Offer MFA (passkeys/WebAuthn or TOTP) and require it for admin accounts.',
      },
      why: {
        id: 'Password saja mudah dicuri lewat phishing atau kebocoran. Faktor kedua memblokir sebagian besar upaya pengambilalihan akun.',
        en: 'Passwords alone are easily stolen through phishing or leaks. A second factor blocks most account takeover attempts.',
      },
      how: {
        id: [
          'Prioritaskan passkey/WebAuthn karena tahan phishing, dengan TOTP sebagai alternatif.',
          'Berikan recovery code sekali pakai saat MFA diaktifkan.',
          'Minta autentikasi ulang (step-up) untuk aksi sensitif, misalnya ganti email atau hapus akun.',
        ],
        en: [
          'Prefer passkeys/WebAuthn because they resist phishing; offer TOTP as a fallback.',
          'Provide single-use recovery codes when MFA is enabled.',
          'Require step-up re-authentication for sensitive actions like changing email or deleting the account.',
        ],
      },
      avoid: {
        id: ['SMS OTP sebagai satu-satunya faktor untuk akun bernilai tinggi (rawan SIM swap)'],
        en: ['SMS OTP as the only factor for high-value accounts (SIM swap risk)'],
      },
      scenario: {
        id: 'Seorang admin toko online tertipu halaman login palsu dan memasukkan password serta kode OTP SMS-nya. Penyerang langsung memakai keduanya secara real time dan mengganti rekening pencairan dana toko. Passkey terikat ke domain asli, jadi halaman palsu tidak bisa memakainya, dan step-up autentikasi saat ganti rekening menambah satu lapis pengaman lagi.',
        en: 'An online store admin fell for a fake login page and entered their password and SMS OTP code. The attacker used both in real time and changed the store\'s payout bank account. Passkeys are bound to the real domain, so a fake page cannot use them, and step-up authentication when changing bank details adds another layer.',
      },
      references: [
        { label: 'OWASP — Multifactor Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html' },
        { label: 'NIST SP 800-63B-4 — Authentication and Authenticator Management', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
      ],
      tags: ['mfa', '2fa', 'webauthn', 'passkey', 'totp'],
    },
    {
      id: 'auth-session-revocation',
      priority: 'should',
      title: { id: 'Sesi bisa dilihat dan dicabut', en: 'Visible and revocable sessions' },
      summary: {
        id: 'User bisa melihat perangkat yang sedang login dan logout dari semua perangkat.',
        en: 'Users can see which devices are signed in and sign out everywhere.',
      },
      why: {
        id: 'Kalau HP hilang atau akun disusupi, user dan admin perlu cara cepat memutus akses yang sedang berjalan.',
        en: 'When a phone is lost or an account is compromised, users and admins need a fast way to cut off active access.',
      },
      how: {
        id: [
          'Simpan metadata sesi: perangkat, perkiraan lokasi dari IP, dan waktu aktif terakhir.',
          'Sediakan tombol "logout dari semua perangkat", dan jalankan otomatis saat password diganti.',
        ],
        en: [
          'Store session metadata: device, approximate location from IP, and last active time.',
          'Provide a "sign out of all devices" action and trigger it automatically on password change.',
        ],
      },
      scenario: {
        id: 'Laptop seorang karyawan bagian keuangan tertinggal di kafe dalam keadaan masih login ke aplikasi akuntansi. Tanpa daftar sesi, satu-satunya cara memutus akses adalah menunggu sesi kedaluwarsa 7 hari kemudian. Dengan halaman "perangkat aktif", karyawan itu mencabut sesi laptopnya dari HP dalam satu menit.',
        en: 'A finance employee left their laptop at a café while still logged in to the accounting app. Without a session list, the only way to cut access was to wait for the session to expire 7 days later. With an "active devices" page, the employee revoked the laptop\'s session from their phone in one minute.',
      },
      references: [
        { label: 'OWASP — Session Management Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html' },
      ],
      tags: ['session', 'logout', 'revoke', 'device'],
    },
    {
      id: 'auth-use-standards',
      priority: 'should',
      title: { id: 'Pakai standar dan library yang teruji', en: 'Use proven standards and libraries' },
      summary: {
        id: 'Gunakan OpenID Connect / OAuth 2.1 lewat library atau identity provider yang matang.',
        en: 'Use OpenID Connect / OAuth 2.1 through mature libraries or identity providers.',
      },
      why: {
        id: 'Protokol autentikasi penuh jebakan halus seperti replay, redirect URI, dan state/nonce. Library yang matang sudah menutup celah yang sering terlewat.',
        en: 'Auth protocols are full of subtle traps like replay, redirect URIs, and state/nonce. Mature libraries already close the gaps people usually miss.',
      },
      how: {
        id: [
          'Untuk SPA dan mobile, pakai Authorization Code + PKCE, bukan implicit flow.',
          'Cocokkan redirect_uri secara persis (exact match), jangan pakai wildcard.',
          'Kalau tim kecil, pertimbangkan identity provider siap pakai: layanan terkelola (Auth0, Cognito, dll.) atau Keycloak yang di-host sendiri.',
        ],
        en: [
          'For SPAs and mobile apps, use Authorization Code + PKCE, not the implicit flow.',
          'Match redirect_uri exactly; never use wildcards.',
          'For small teams, consider a ready-made identity provider: a managed service (Auth0, Cognito, etc.) or self-hosted Keycloak.',
        ],
      },
      scenario: {
        id: 'Tim aplikasi sekolah membuat login Google sendiri dan menerima redirect_uri dengan wildcard *.sekolahku.id. Penyerang yang menguasai subdomain lama yang lupa dihapus bisa menerima authorization code milik siswa. Library OIDC yang matang dengan redirect_uri exact match dan PKCE menolak alur seperti itu secara default.',
        en: 'A school app team built its own Google login and accepted a wildcard redirect_uri of *.sekolahku.id. An attacker who took over a forgotten old subdomain could receive students\' authorization codes. A mature OIDC library with exact-match redirect_uri and PKCE rejects that flow by default.',
      },
      references: [
        { label: 'OAuth 2.1 draft', url: 'https://oauth.net/2.1/' },
        { label: 'OpenID Connect Core 1.0', url: 'https://openid.net/specs/openid-connect-core-1_0.html' },
      ],
      tags: ['oidc', 'oauth', 'sso', 'pkce', 'identity provider'],
    },
  ],
};

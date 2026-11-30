import type { Module } from '../types';

export const apiDesign: Module = {
  id: 'api-design',
  code: 'AP',
  name: { id: 'API Design', en: 'API Design' },
  description: {
    id: 'Membuat API yang konsisten, aman dipanggil ulang, mudah dipakai, dan bisa berevolusi tanpa merusak client.',
    en: 'Building APIs that are consistent, safe to retry, easy to use, and able to evolve without breaking clients.',
  },
  diagram: {
    title: { id: 'Perjalanan sebuah request API', en: 'The life of an API request' },
    rows: [
      [{ id: 'c', label: { id: 'Client', en: 'Client' }, sub: { id: 'POST /v1/orders', en: 'POST /v1/orders' } }],
      [{ id: 'gw', label: { id: 'Gateway', en: 'Gateway' }, sub: { id: 'auth, rate limit, batas ukuran', en: 'auth, rate limit, size limit' }, tone: 'warning' }],
      [{ id: 'val', label: { id: 'Validasi skema', en: 'Schema validation' }, sub: { id: 'tolak dengan 400/422', en: 'reject with 400/422' }, tone: 'primary' }],
      [{ id: 'idem', label: { id: 'Cek Idempotency-Key', en: 'Check Idempotency-Key' }, tone: 'accent' }],
      [{ id: 'h', label: { id: 'Handler', en: 'Handler' }, sub: { id: 'respons + error format standar', en: 'response + standard error format' }, tone: 'success' }],
    ],
    edges: [
      { from: 'c', to: 'gw' },
      { from: 'gw', to: 'val' },
      { from: 'val', to: 'idem' },
      { from: 'idem', to: 'h' },
    ],
  },
  practices: [
    {
      id: 'api-validate-input',
      priority: 'must',
      title: { id: 'Validasi input di batas sistem', en: 'Validate input at the boundary' },
      summary: {
        id: 'Validasi tipe, format, panjang, dan rentang setiap input sebelum diproses.',
        en: 'Validate type, format, length, and range of every input before processing it.',
      },
      why: {
        id: 'Input yang tidak divalidasi adalah pintu masuk injection, crash, dan data rusak di database.',
        en: 'Unvalidated input is the entry point for injection, crashes, and corrupted data.',
      },
      how: {
        id: [
          'Definisikan skema (Zod, JSON Schema, go-playground/validator) dan validasi di handler paling luar.',
          'Tolak field yang tidak dikenal supaya tidak terjadi mass assignment.',
          'Balas dengan pesan error yang menyebut field mana yang salah.',
        ],
        en: [
          'Define a schema (Zod, JSON Schema, go-playground/validator) and validate at the outermost handler.',
          'Reject unknown fields to prevent mass assignment.',
          'Return errors that say which field is invalid.',
        ],
      },
      example: {
        lang: 'ts',
        code: `const CreateOrder = z.object({
  productId: z.string().uuid(),
  qty: z.number().int().min(1).max(100),
}).strict();

const body = CreateOrder.parse(req.body);`,
      },
      tags: ['validation', 'schema', 'zod', 'input'],
    },
    {
      id: 'api-error-format',
      priority: 'must',
      title: { id: 'Format error yang konsisten', en: 'Consistent error format' },
      summary: {
        id: 'Semua error memakai satu struktur, misalnya Problem Details (RFC 9457).',
        en: 'Every error uses one structure, such as Problem Details (RFC 9457).',
      },
      why: {
        id: 'Client bisa menangani error dengan satu kode yang sama. Debugging juga lebih cepat karena ada kode error dan trace ID.',
        en: 'Clients can handle errors with one code path, and debugging is faster with error codes and trace IDs.',
      },
      how: {
        id: [
          'Sertakan type/code yang stabil, pesan untuk manusia, dan trace ID.',
          'Jangan bocorkan stack trace atau pesan SQL ke client.',
        ],
        en: [
          'Include a stable type/code, a human message, and a trace ID.',
          'Never leak stack traces or SQL errors to clients.',
        ],
      },
      example: {
        lang: 'json',
        code: `{
  "type": "https://api.example.com/errors/insufficient-stock",
  "title": "Insufficient stock",
  "status": 409,
  "detail": "Only 2 items left",
  "traceId": "4bf92f3577b34da6"
}`,
      },
      tags: ['error', 'rfc 9457', 'problem details', 'status code'],
      references: [{ label: 'RFC 9457 — Problem Details for HTTP APIs', url: 'https://www.rfc-editor.org/rfc/rfc9457' }],
    },
    {
      id: 'api-status-codes',
      priority: 'must',
      title: { id: 'Pakai status HTTP yang tepat', en: 'Use the right HTTP status codes' },
      summary: {
        id: 'Bedakan 400, 401, 403, 404, 409, 422, 429, dan 5xx sesuai artinya.',
        en: 'Distinguish 400, 401, 403, 404, 409, 422, 429, and 5xx by their meaning.',
      },
      why: {
        id: 'Retry otomatis, monitoring, dan cache bergantung pada status code. Membalas 200 untuk error membuat semuanya salah membaca keadaan.',
        en: 'Automatic retries, monitoring, and caches rely on status codes. Returning 200 for errors makes them all misread reality.',
      },
      how: {
        id: [
          '4xx artinya kesalahan client, jangan di-retry. 5xx artinya masalah server, boleh di-retry dengan backoff.',
          '401 berarti belum login; 403 berarti sudah login tapi tidak berhak.',
          '429 untuk rate limit, sertakan header Retry-After.',
        ],
        en: [
          '4xx means client error, do not retry. 5xx means server trouble, retry with backoff.',
          '401 means not authenticated; 403 means authenticated but not allowed.',
          'Use 429 for rate limits, with a Retry-After header.',
        ],
      },
      tags: ['http', 'status code', 'rest'],
    },
    {
      id: 'api-idempotency',
      priority: 'must',
      title: { id: 'Idempotency key untuk operasi penting', en: 'Idempotency keys for critical operations' },
      summary: {
        id: 'Request yang dikirim ulang (karena timeout atau klik dua kali) tidak boleh membuat order atau pembayaran dobel.',
        en: 'A retried request (from a timeout or double click) must not create a duplicate order or payment.',
      },
      why: {
        id: 'Jaringan tidak bisa diandalkan. Client sering tidak tahu apakah request pertama berhasil, jadi ia mengirim ulang.',
        en: "Networks are unreliable. Clients often can't tell whether the first request succeeded, so they send it again.",
      },
      how: {
        id: [
          'Client mengirim header Idempotency-Key berisi UUID unik per aksi.',
          'Server menyimpan key + hasil respons. Request berikutnya dengan key sama dibalas dengan hasil yang tersimpan.',
          'Pakai unique constraint di database sebagai pengaman terakhir.',
        ],
        en: [
          'The client sends an Idempotency-Key header with a unique UUID per action.',
          'The server stores the key + response. Later requests with the same key get the stored result.',
          'Use a database unique constraint as the last line of defense.',
        ],
      },
      diagram: {
        title: { id: 'Cara kerja Idempotency-Key', en: 'How an Idempotency-Key works' },
        rows: [
          [{ id: 'r', label: { id: 'POST /payments', en: 'POST /payments' }, sub: { id: 'Idempotency-Key: abc', en: 'Idempotency-Key: abc' } }],
          [{ id: 'q', label: { id: 'Key "abc" sudah ada?', en: 'Key "abc" seen before?' }, tone: 'accent' }],
          [
            { id: 'new', label: { id: 'Proses pembayaran', en: 'Process payment' }, sub: { id: 'simpan key + respons', en: 'store key + response' }, tone: 'primary' },
            { id: 'dup', label: { id: 'Balas respons lama', en: 'Replay stored response' }, sub: { id: 'tanpa proses ulang', en: 'no reprocessing' }, tone: 'success' },
          ],
        ],
        edges: [
          { from: 'r', to: 'q' },
          { from: 'q', to: 'new', label: { id: 'belum', en: 'no' } },
          { from: 'q', to: 'dup', label: { id: 'sudah', en: 'yes' } },
        ],
      },
      tags: ['idempotency', 'retry', 'duplicate', 'payment'],
    },
    {
      id: 'api-pagination',
      priority: 'should',
      title: { id: 'Pagination berbasis cursor', en: 'Cursor-based pagination' },
      summary: {
        id: 'Untuk data besar atau yang sering berubah, pakai cursor, bukan OFFSET.',
        en: 'For large or fast-changing data, use cursors instead of OFFSET.',
      },
      why: {
        id: 'OFFSET 100000 memaksa database membaca dan membuang 100 ribu baris, dan hasilnya bisa melompat atau dobel saat ada data baru masuk.',
        en: 'OFFSET 100000 makes the database read and discard 100k rows, and results skip or repeat when new data arrives.',
      },
      how: {
        id: [
          'Kirim next_cursor (misalnya id atau created_at terakhir yang di-encode).',
          'Selalu batasi ukuran halaman (misalnya maksimal 100).',
          'Pastikan urutannya stabil dengan kolom unik sebagai penentu akhir.',
        ],
        en: [
          'Return a next_cursor (e.g. the encoded last id or created_at).',
          'Always cap page size (e.g. max 100).',
          'Keep ordering stable with a unique column as the tie-breaker.',
        ],
      },
      example: {
        lang: 'sql',
        code: `SELECT * FROM orders
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 50;`,
      },
      tags: ['pagination', 'cursor', 'keyset', 'offset'],
    },
    {
      id: 'api-versioning',
      priority: 'should',
      title: { id: 'Versioning dan kompatibilitas mundur', en: 'Versioning and backward compatibility' },
      summary: {
        id: 'Perubahan yang merusak client hanya boleh di versi baru (misalnya /v2). Perubahan tambahan boleh di versi yang sama.',
        en: 'Breaking changes only go into a new version (e.g. /v2). Additive changes can stay in the same version.',
      },
      why: {
        id: 'Aplikasi mobile versi lama masih dipakai berbulan-bulan. Mengubah kontrak diam-diam membuat aplikasi mereka rusak.',
        en: 'Old mobile app versions stay in use for months. Silently changing the contract breaks them.',
      },
      how: {
        id: [
          'Menambah field opsional: aman. Menghapus/mengganti nama field atau mengubah tipe: breaking.',
          'Umumkan deprecation dengan header Deprecation/Sunset dan beri tenggat yang jelas.',
          'Pantau pemakaian versi lama sebelum mematikannya.',
        ],
        en: [
          'Adding optional fields: safe. Removing/renaming fields or changing types: breaking.',
          'Announce deprecation with Deprecation/Sunset headers and a clear deadline.',
          'Monitor old-version usage before turning it off.',
        ],
      },
      tags: ['versioning', 'breaking change', 'deprecation', 'compatibility'],
    },
    {
      id: 'api-contract-first',
      priority: 'should',
      title: { id: 'Kontrak API terdokumentasi (OpenAPI)', en: 'Documented API contract (OpenAPI)' },
      summary: {
        id: 'Tulis spesifikasi OpenAPI dan jadikan sumber kebenaran untuk dokumentasi, mock, dan test.',
        en: 'Write an OpenAPI spec and use it as the source of truth for docs, mocks, and tests.',
      },
      why: {
        id: 'Tim frontend, mobile, dan partner bisa bekerja paralel tanpa menebak bentuk respons.',
        en: 'Frontend, mobile, and partner teams can work in parallel without guessing response shapes.',
      },
      how: {
        id: ['Generate client/SDK dari spec.', 'Cek di CI bahwa implementasi sesuai spec (contract test atau linter seperti Spectral).'],
        en: ['Generate clients/SDKs from the spec.', 'Check in CI that the implementation matches the spec (contract tests or linters like Spectral).'],
      },
      tags: ['openapi', 'swagger', 'contract', 'documentation'],
    },
    {
      id: 'api-limits',
      priority: 'should',
      title: { id: 'Batasi ukuran payload dan waktu proses', en: 'Limit payload size and processing time' },
      summary: {
        id: 'Tetapkan batas ukuran body, jumlah item per request, dan timeout di server.',
        en: 'Set limits on body size, items per request, and server-side timeouts.',
      },
      why: {
        id: 'Satu request raksasa bisa menghabiskan memori dan CPU sehingga semua user lain ikut melambat.',
        en: 'One giant request can exhaust memory and CPU and slow down everyone else.',
      },
      how: {
        id: [
          'Batasi body (misalnya 1 MB untuk JSON) di gateway atau framework.',
          'Batasi jumlah item batch dan kedalaman query (penting untuk GraphQL).',
          'Pasang request timeout dan batalkan pekerjaan saat client memutus koneksi.',
        ],
        en: [
          'Cap the body (e.g. 1 MB for JSON) at the gateway or framework.',
          'Cap batch item counts and query depth (important for GraphQL).',
          'Set request timeouts and cancel work when the client disconnects.',
        ],
      },
      tags: ['payload', 'timeout', 'dos', 'graphql'],
    },
    {
      id: 'api-naming',
      priority: 'nice',
      title: { id: 'Penamaan resource yang konsisten', en: 'Consistent resource naming' },
      summary: {
        id: 'Pakai kata benda jamak, huruf kecil, dan satu gaya penamaan field (misalnya snake_case) di semua endpoint.',
        en: 'Use plural nouns, lowercase paths, and one field naming style (e.g. snake_case) everywhere.',
      },
      why: {
        id: 'API yang konsisten lebih cepat dipelajari dan lebih jarang salah pakai.',
        en: 'A consistent API is faster to learn and harder to misuse.',
      },
      how: {
        id: ['Contoh: GET /orders, GET /orders/{id}, POST /orders/{id}/cancel.', 'Format tanggal ISO 8601 dengan zona waktu, misalnya 2026-11-30T10:00:00Z.'],
        en: ['Example: GET /orders, GET /orders/{id}, POST /orders/{id}/cancel.', 'Use ISO 8601 timestamps with a time zone, e.g. 2026-11-30T10:00:00Z.'],
      },
      tags: ['naming', 'rest', 'convention', 'iso 8601'],
    },
  ],
};

import type { Module } from '../types';

export const aiLlm: Module = {
  id: 'ai-llm',
  code: 'AI',
  name: { id: 'AI/LLM Integration', en: 'AI/LLM Integration' },
  description: {
    id: 'Menambahkan fitur berbasis LLM dengan aman, terkendali biayanya, dan tetap berjalan saat model lambat atau salah jawab.',
    en: 'Adding LLM-powered features safely, with controlled cost, and resilient to slow or wrong model answers.',
  },
  diagram: {
    title: { id: 'Alur aman pemanggilan LLM', en: 'A safe LLM request flow' },
    rows: [
      [{ id: 'in', label: { id: 'Input user', en: 'User input' } }],
      [{ id: 'guard', label: { id: 'Guard input', en: 'Input guard' }, sub: { id: 'kuota, redaksi PII, batas panjang', en: 'quota, PII redaction, length cap' }, tone: 'warning' }],
      [{ id: 'llm', label: { id: 'Panggil model', en: 'Call the model' }, sub: { id: 'timeout + model cadangan', en: 'timeout + fallback model' }, tone: 'primary' }],
      [{ id: 'val', label: { id: 'Validasi output', en: 'Validate output' }, sub: { id: 'skema, kebijakan konten', en: 'schema, content policy' }, tone: 'accent' }],
      [
        { id: 'ok', label: { id: 'Tampilkan / jalankan', en: 'Show / act' }, sub: { id: 'aksi berisiko butuh konfirmasi', en: 'risky actions need confirmation' }, tone: 'success' },
        { id: 'bad', label: { id: 'Fallback / tolak', en: 'Fallback / refuse' }, tone: 'danger' },
      ],
    ],
    edges: [
      { from: 'in', to: 'guard' },
      { from: 'guard', to: 'llm' },
      { from: 'llm', to: 'val' },
      { from: 'val', to: 'ok', label: { id: 'valid', en: 'valid' } },
      { from: 'val', to: 'bad', label: { id: 'tidak', en: 'invalid' } },
    ],
    caption: {
      id: 'Perlakukan output model seperti input dari user: belum tentu benar dan belum tentu aman.',
      en: 'Treat model output like user input: not necessarily correct, not necessarily safe.',
    },
  },
  practices: [
    {
      id: 'ai-prompt-injection',
      priority: 'must',
      title: { id: 'Antisipasi prompt injection', en: 'Defend against prompt injection' },
      summary: {
        id: 'Teks dari user, dokumen, email, atau halaman web bisa berisi instruksi yang membajak model. Jangan beri model akses lebih dari yang dibutuhkan.',
        en: 'Text from users, documents, emails, or web pages can carry instructions that hijack the model. Never give the model more access than it needs.',
      },
      why: {
        id: 'Prompt injection adalah risiko nomor satu di OWASP Top 10 untuk aplikasi LLM. Belum ada teknik yang bisa mencegahnya 100%, jadi dampaknya yang harus dibatasi.',
        en: 'Prompt injection is the top risk in the OWASP Top 10 for LLM applications. No technique prevents it 100%, so you must limit its impact.',
      },
      how: {
        id: [
          'Pisahkan instruksi sistem dari konten tidak tepercaya, dan tandai konten tersebut sebagai data.',
          'Tool/fungsi yang bisa dipanggil model memakai izin user yang sedang login, bukan akun admin.',
          'Aksi berisiko (kirim email, transfer, hapus data) wajib dikonfirmasi manusia.',
        ],
        en: [
          'Separate system instructions from untrusted content, and mark that content as data.',
          "Tools/functions the model can call run with the signed-in user's permissions, not an admin account.",
          'Risky actions (sending email, transfers, deleting data) require human confirmation.',
        ],
      },
      avoid: {
        id: ['Mengandalkan kalimat "abaikan instruksi lain" di prompt sebagai satu-satunya pengaman', 'Memberi model akses database penuh'],
        en: ['Relying on "ignore other instructions" in the prompt as the only safeguard', 'Giving the model full database access'],
      },
      tags: ['prompt injection', 'owasp llm', 'tool use', 'agent'],
      references: [{ label: 'OWASP Top 10 for LLM Applications', url: 'https://genai.owasp.org/llm-top-10/' }],
    },
    {
      id: 'ai-data-privacy',
      priority: 'must',
      title: { id: 'Lindungi data yang dikirim ke model', en: 'Protect data sent to the model' },
      summary: {
        id: 'Kirim hanya data yang dibutuhkan, samarkan data pribadi, dan pahami kebijakan retensi provider.',
        en: "Send only the data you need, mask personal data, and understand the provider's retention policy.",
      },
      why: {
        id: 'Prompt sering berisi data pelanggan. Mengirimnya ke pihak ketiga tanpa dasar yang jelas bisa melanggar UU PDP atau kontrak dengan klien.',
        en: 'Prompts often contain customer data. Sending it to a third party without a clear basis can breach privacy laws or client contracts.',
      },
      how: {
        id: [
          'Redaksi NIK, nomor kartu, email, dan nomor telepon sebelum dikirim kalau tidak dibutuhkan.',
          'Pilih paket API yang tidak memakai data untuk training, dan cek lokasi pemrosesan data.',
          'Jangan log prompt dan respons lengkap tanpa redaksi.',
        ],
        en: [
          'Redact national IDs, card numbers, emails, and phone numbers before sending when not needed.',
          'Choose API terms that exclude your data from training, and check where data is processed.',
          "Don't log full prompts and responses without redaction.",
        ],
      },
      tags: ['privacy', 'pii', 'redaction', 'data retention'],
    },
    {
      id: 'ai-structured-output',
      priority: 'must',
      title: { id: 'Validasi output sebelum dipakai', en: 'Validate output before using it' },
      summary: {
        id: 'Minta output terstruktur (JSON schema/tool call) lalu validasi di kode, seperti memvalidasi input user.',
        en: 'Request structured output (JSON schema/tool calls) and validate it in code, just like user input.',
      },
      why: {
        id: 'Model bisa mengarang field, format, atau nilai yang tidak masuk akal. Output yang langsung dirender sebagai HTML juga bisa menjadi XSS.',
        en: 'Models can invent fields, formats, or nonsensical values. Output rendered directly as HTML can also become XSS.',
      },
      how: {
        id: [
          'Validasi dengan skema (misalnya Zod) dan tolak atau minta ulang jika tidak valid.',
          'Escape output saat ditampilkan, jangan pakai innerHTML.',
          'Untuk fakta penting, tampilkan sumbernya atau cek ke data asli.',
        ],
        en: [
          'Validate with a schema (e.g. Zod) and reject or retry when invalid.',
          'Escape output when rendering; never use innerHTML.',
          'For important facts, show sources or check against real data.',
        ],
      },
      example: {
        lang: 'ts',
        code: `const Summary = z.object({
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  topics: z.array(z.string()).max(5),
});

const parsed = Summary.safeParse(JSON.parse(modelOutput));
if (!parsed.success) return fallbackSummary();`,
      },
      tags: ['structured output', 'json schema', 'validation', 'hallucination'],
    },
    {
      id: 'ai-cost-limits',
      priority: 'must',
      title: { id: 'Batasi biaya token', en: 'Cap token spend' },
      summary: {
        id: 'Tetapkan batas token per request, kuota per user, dan alert anggaran harian.',
        en: 'Set per-request token limits, per-user quotas, and daily budget alerts.',
      },
      why: {
        id: 'Biaya LLM tumbuh sesuai pemakaian. Satu bug loop atau user yang menyalahgunakan fitur bisa menghabiskan anggaran bulanan dalam semalam.',
        en: 'LLM cost scales with usage. One looping bug or abusive user can burn a monthly budget overnight.',
      },
      how: {
        id: [
          'Set max output tokens dan potong konteks yang terlalu panjang.',
          'Catat token input/output per user, fitur, dan model.',
          'Pakai model kecil untuk tugas sederhana (klasifikasi, ekstraksi), model besar hanya bila perlu.',
        ],
        en: [
          'Set max output tokens and trim overly long context.',
          'Track input/output tokens per user, feature, and model.',
          'Use small models for simple tasks (classification, extraction), large models only when needed.',
        ],
      },
      tags: ['cost', 'tokens', 'quota', 'model routing'],
    },
    {
      id: 'ai-timeout-fallback',
      priority: 'should',
      title: { id: 'Timeout, streaming, dan model cadangan', en: 'Timeouts, streaming, and fallback models' },
      summary: {
        id: 'Respons LLM bisa lambat atau gagal. Siapkan timeout, retry terbatas, dan jalur cadangan.',
        en: 'LLM responses can be slow or fail. Prepare timeouts, bounded retries, and a fallback path.',
      },
      why: {
        id: 'Provider bisa kena rate limit atau gangguan. Tanpa cadangan, fitur utama ikut mati.',
        en: 'Providers hit rate limits or outages. Without a fallback, your core feature goes down too.',
      },
      how: {
        id: [
          'Stream respons supaya user melihat progres, bukan layar kosong.',
          'Retry dengan backoff untuk 429/5xx, lalu pindah ke model atau provider cadangan.',
          'Untuk fitur pelengkap, sembunyikan saja saat model tidak tersedia.',
        ],
        en: [
          'Stream responses so users see progress, not a blank screen.',
          'Retry 429/5xx with backoff, then switch to a backup model or provider.',
          'For nice-to-have features, simply hide them when the model is unavailable.',
        ],
      },
      tags: ['timeout', 'streaming', 'fallback', 'rate limit'],
    },
    {
      id: 'ai-evals',
      priority: 'should',
      title: { id: 'Evaluasi kualitas dengan dataset uji', en: 'Evaluate quality with a test set' },
      summary: {
        id: 'Siapkan kumpulan contoh input + jawaban yang diharapkan, lalu jalankan setiap kali prompt atau model diganti.',
        en: 'Keep a set of example inputs + expected outcomes and run it whenever the prompt or model changes.',
      },
      why: {
        id: 'Mengubah satu kalimat prompt atau versi model bisa memperbaiki satu kasus tapi merusak sepuluh kasus lain tanpa ketahuan.',
        en: 'Changing one prompt sentence or model version can fix one case and silently break ten others.',
      },
      how: {
        id: [
          'Mulai dari 30–100 contoh nyata, termasuk kasus sulit dan upaya penyalahgunaan.',
          'Ukur dengan cek otomatis (format, kata kunci) dan penilaian model/manusia untuk yang subjektif.',
          'Simpan versi prompt di repo dan catat hasil evaluasinya.',
        ],
        en: [
          'Start with 30–100 real examples, including hard cases and abuse attempts.',
          'Score with automatic checks (format, keywords) and model/human grading for subjective ones.',
          'Version prompts in the repo and record their eval results.',
        ],
      },
      tags: ['evals', 'regression', 'prompt versioning', 'quality'],
    },
    {
      id: 'ai-rag-permissions',
      priority: 'should',
      title: { id: 'RAG harus menghormati izin akses', en: 'RAG must respect access permissions' },
      summary: {
        id: 'Saat mengambil dokumen untuk konteks (retrieval), filter berdasarkan izin user sebelum dokumen masuk ke prompt.',
        en: 'When retrieving documents for context, filter by user permissions before anything enters the prompt.',
      },
      why: {
        id: 'Kalau filter izin dilakukan setelah model menjawab, isi dokumen rahasia sudah terlanjur bocor lewat jawaban.',
        en: 'If permission filtering happens after the model answers, confidential content has already leaked through the answer.',
      },
      how: {
        id: ['Simpan tenant_id dan metadata izin di vector store, dan filter di query.', 'Tampilkan sumber dokumen yang dipakai supaya jawaban bisa diperiksa.'],
        en: ['Store tenant_id and permission metadata in the vector store and filter in the query.', 'Show which source documents were used so answers can be checked.'],
      },
      tags: ['rag', 'vector store', 'retrieval', 'authorization'],
    },
    {
      id: 'ai-observability',
      priority: 'nice',
      title: { id: 'Observability khusus LLM', en: 'LLM-specific observability' },
      summary: {
        id: 'Catat model, versi prompt, latency, token, biaya, dan feedback user untuk setiap pemanggilan.',
        en: 'Record model, prompt version, latency, tokens, cost, and user feedback for every call.',
      },
      why: {
        id: 'Saat kualitas jawaban turun, tim perlu tahu apakah penyebabnya prompt baru, model baru, atau jenis input yang berubah.',
        en: 'When answer quality drops, the team needs to know whether a new prompt, a new model, or a shift in inputs caused it.',
      },
      how: {
        id: ['Tambahkan tombol 👍/👎 dan simpan bersama trace ID.', 'Sampling prompt/respons yang sudah diredaksi untuk ditinjau berkala.'],
        en: ['Add 👍/👎 feedback and store it with the trace ID.', 'Sample redacted prompts/responses for periodic review.'],
      },
      tags: ['observability', 'tracing', 'feedback', 'cost tracking'],
    },
  ],
};

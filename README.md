# KanonGrid

**Katalog best practice system design, lengkap dengan diagram dan checklist.**
_A catalog of system design best practices, with diagrams and checklists._

🔗 **Live:** https://ragbuaj.github.io/KanonGrid/

KanonGrid mengelompokkan best practice system design per modul (Authentication, Authorization, Caching, Payment, dan lainnya) supaya mudah dicari, dipahami, dan dicentang saat membangun atau me-review sebuah sistem. Tersedia dalam **Bahasa Indonesia** dan **English**.

KanonGrid groups system design best practices into modules so they are easy to find, understand, and check off while building or reviewing a system. Available in **Indonesian** and **English**.

---

## Fitur / Features

| | Indonesia | English |
|---|---|---|
| 📚 | 41 modul, 284 best practice dengan prioritas Wajib / Disarankan / Opsional | 41 modules, 284 practices prioritized Must / Should / Nice to have |
| 🧭 | Setiap item berisi: kenapa penting, contoh kasus, cara praktik, hal yang dihindari, contoh kode, dan referensi | Each item covers why it matters, an example case, how to apply it, what to avoid, code examples, and references |
| 🗺️ | 57 diagram alur (SVG) yang ikut dark mode dan bisa diperbesar | 57 flow diagrams (SVG) that follow dark mode and can be zoomed |
| 🔎 | Pencarian lintas bahasa di judul, ringkasan, dan tag (`/` atau `Ctrl+K`) | Cross-language search over titles, summaries, and tags (`/` or `Ctrl+K`) |
| ⚡ | Detail modul dimuat saat dibuka, jadi halaman awal tetap ringan | Module details load on demand, keeping the first load light |
| ✅ | Checklist dengan status selesai / N/A, progres tersimpan di browser | Checklist with done / N/A states, progress saved in the browser |
| 🎯 | **Profil proyek**: jawab 8 pertanyaan ya/tidak (pembayaran, multi-tenant, mobile/offline, AI, real-time, data pipeline, media, multi-region), modul yang tidak relevan ditandai N/A sekaligus. Item yang sudah selesai tidak diubah dan profil bisa dihapus kapan saja | **Project profile**: answer 8 yes/no questions (payments, multi-tenant, mobile/offline, AI, real-time, data pipeline, media, multi-region) and modules that don’t apply are marked N/A in one go. Done items stay untouched, and the profile can be cleared anytime |
| 📝 | Catatan/bukti per item (mis. `src/auth/hash.go:42` atau link PR), ikut di cadangan, ekspor Markdown, dan prompt AI | Per-item notes/evidence (e.g. `src/auth/hash.go:42` or a PR link), carried in backups, Markdown export, and the AI prompt |
| 🗂️ | Banyak proyek (mis. "API toko" dan "service notifikasi"), masing-masing dengan progres, catatan, dan profil sendiri. Data lama otomatis pindah ke proyek pertama | Multiple projects (e.g. a "store API" and a "notification service"), each with its own progress, notes, and profile. Existing data moves into the first project automatically |
| 📤 | Ekspor checklist ke Markdown untuk PR, Jira, atau design review | Export checklists to Markdown for PRs, Jira, or design reviews |
| 🤖 | Ekspor **Untuk AI**: prompt untuk Claude Code, Codex, Cursor, atau ChatGPT yang mengecek repo kamu, lalu balasan JSON-nya bisa ditempel balik sebagai progres | **For AI** export: a prompt for Claude Code, Codex, Cursor, or ChatGPT that audits your repo; paste its JSON reply back in as progress |
| 📱 | Responsive, dengan bottom navigation dan bottom sheet di mobile | Responsive, with bottom navigation and bottom sheets on mobile |
| 🌐 | Bahasa ada di URL, link yang dibagikan langsung terbuka di bahasa yang benar | Language lives in the URL, so shared links open in the right language |

### Modul / Modules

| Kelompok / Group | Modul / Modules |
|---|---|
| Keamanan & privasi / Security & privacy | Authentication · Authorization · Application Security · Supply Chain Security · Privacy & Data Protection · Audit Log & Compliance · Rate Limiting |
| Fondasi desain / Design foundations | Architecture & Service Boundaries · API Design · Multi-tenancy & SaaS · Database & Data · Concurrency & Data Consistency · Caching · Search · File Storage |
| Skala & keandalan / Scale & reliability | Scalability · Reliability & Resilience · Multi-region & Disaster Recovery · Distributed Transactions (Saga) |
| Async & integrasi / Async & integration | Messaging & Events · Background Jobs · Workflows & State Machines · Real-time · Webhooks & Integrations · Notifications |
| Domain khusus / Specialized domains | Payments · AI/LLM Integration · Data Pipeline & Analytics · Media Processing |
| Frontend & klien / Frontend & clients | Frontend Performance · Accessibility · Internationalization (i18n) · Mobile & Offline Sync |
| Operasional / Operations | Observability · Incident Management & On-call · Cost Efficiency (FinOps) |
| Delivery | Testing & Quality · Configuration Management · Infrastructure & Containers · Feature Flags & Experimentation · Deployment & Operations |

---

## Pakai dengan AI / Use with AI agents

1. Buka **Ekspor** → pilih **Untuk AI** → unduh `kanongrid-ai-all-id.md` (atau satu modul saja).
2. Taruh file itu di repo kamu, lalu minta agen mengerjakannya. Contoh di Claude Code:

   ```text
   Kerjakan tugas di kanongrid-ai-all-id.md untuk repo ini.
   ```

   Di ChatGPT atau chat lain, cukup salin prompt-nya lalu tempel bersama kode yang relevan.
3. Agen membalas dengan tabel bukti (`path/file:baris`) dan blok JSON progres. Bukti atau alasan N/A tiap item ikut ditulis di `notes`. Kalau agennya bisa menulis file, JSON itu juga disimpan sebagai `kanongrid-progress.json`.
4. Kembali ke KanonGrid → **Ekspor** → **Tempel dari AI** (atau **Impor file**) → **Gabungkan**. Buktinya muncul sebagai **Catatan** di tiap item, dan catatan yang sudah ada ikut dikirim sebagai konteks di prompt berikutnya.

Prompt hanya berisi checklist, tidak ada data dari repo kamu yang dikirim ke KanonGrid. Semuanya tetap di browser.

_EN: Export → **For AI** gives a prompt any coding agent can run against your repo. It replies with evidence and a progress JSON you paste back via **Paste from AI**. The evidence lands in each item's **Note**, and existing notes are sent as context in the next prompt._

## MCP server

Server [MCP](https://modelcontextprotocol.io/) lokal (stdio) supaya agen coding (Claude Code, Codex, Cursor, dll.) bisa membaca checklist dan mencatat progres langsung, tanpa salin-tempel prompt. Progres ditulis ke `kanongrid-progress.json` di repo yang sedang dikerjakan agen, lalu kamu impor di KanonGrid lewat **Ekspor** → **Impor file** → **Gabungkan**.

_EN: A local stdio [MCP](https://modelcontextprotocol.io/) server, so coding agents can query the checklist and record progress directly. Progress goes to `kanongrid-progress.json` in the repo the agent works in; import it in KanonGrid via **Export** → **Import file** → **Merge**._

1. Build sekali di folder KanonGrid / Build once in the KanonGrid folder:

   ```bash
   npm install
   npm run mcp:build   # menghasilkan / outputs mcp/dist/server.js
   ```

2. Daftarkan ke Claude Code (sekali untuk semua repo) / Register with Claude Code (once, for every repo):

   ```bash
   claude mcp add --scope user kanongrid -- node /path/to/KanonGrid/mcp/dist/server.js
   ```

3. Klien lain (Cursor, Codex, Claude Desktop, dll.) / Other clients, generic JSON config:

   ```json
   {
     "mcpServers": {
       "kanongrid": {
         "command": "node",
         "args": ["/path/to/KanonGrid/mcp/dist/server.js"],
         "env": { "KANONGRID_ROOT": "/path/to/your/repo" }
       }
     }
   }
   ```

   `KANONGRID_ROOT` opsional: default-nya folder kerja (cwd) saat klien menjalankan server. Isi kalau klienmu tidak menjalankan server dari folder repo. / Optional: defaults to the working directory the client starts the server in. Set it if your client does not start servers from the repo folder.

Jangan daftarkan `npm run mcp` ke klien: npm menulis log ke stdout (mengganggu protokol) dan mengganti cwd ke folder KanonGrid. `npm run mcp` hanya untuk mencoba server secara manual. / Don't register `npm run mcp` with a client: npm prints to stdout and changes the cwd to the KanonGrid folder. Use it only to try the server by hand.

| Tool | Fungsi / What it does |
|---|---|
| `list_modules(lang?)` | Semua modul: id, nama, jumlah practice, jumlah Wajib / All modules with practice and must counts |
| `get_module(id, lang?)` | Practice satu modul: prioritas + ringkasan / A module's practices with priority and summary |
| `get_practice(id, lang?)` | Detail lengkap: why, how, avoid, contoh, referensi / Full detail |
| `search_practices(query, lang?, limit?)` | Cari lintas bahasa di judul, ringkasan, tag / Cross-language search |
| `get_progress(path?)` | Baca file progres / Read the progress file |
| `list_open_items(module?, priority?, path?, lang?)` | Item yang belum `done`/`na` / Items not yet done or N/A |
| `set_progress(items, path?)` | Gabungkan `{id, status: 'done' \| 'na' \| null, note?}` ke file progres / Merge status and notes into the progress file |

`lang` = `id` atau `en` (default `en`). Contoh permintaan ke agen / Example prompt:

```text
Pakai tool kanongrid: cek modul authentication di repo ini, lalu catat yang sudah ada dengan set_progress (bukti path/file:baris di note).
```

Keamanan / Safety: `set_progress` mengecek semua ID dulu (satu ID salah = tidak ada yang ditulis), hanya menulis file `.json`, tidak menimpa file yang bukan format KanonGrid, dan menulis secara atomik (file sementara + rename). Path relatif tidak boleh keluar dari folder kerja (termasuk lewat symlink); path absolut hanya dipakai kalau disebut eksplisit. / Validates every id first, writes only `.json` files, never overwrites a non-KanonGrid file, writes atomically, and keeps relative paths inside the working directory (symlinks included).

## Menjalankan secara lokal / Running locally

Butuh Node.js 22.18+ (untuk menjalankan generator ringkasan modul) / Requires Node.js 22.18+ (to run the module summary generator).

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit test + validasi konten / unit tests + content validation
npm run build      # build production ke dist/
```

## Teknologi / Tech stack

- [Vite](https://vite.dev/) + [React](https://react.dev/) + TypeScript
- Tanpa backend: konten berupa data TypeScript, progres di `localStorage`
  _No backend: content is TypeScript data, progress lives in `localStorage`_
- [Vitest](https://vitest.dev/) untuk test / for tests
- GitHub Actions → GitHub Pages untuk deploy / for deployment

## Struktur / Project structure

```
src/
├── data/
│   ├── types.ts            # tipe Module, Practice, DiagramSpec
│   ├── order.json          # kelompok + urutan modul
│   ├── meta.generated.ts   # ringkasan modul (dibuat otomatis, jangan diedit)
│   ├── index.ts            # ringkasan + lazy loader per modul
│   └── modules/*.ts        # konten per modul (ID + EN)
├── components/             # UI: kartu, diagram, search, dialog
├── i18n/                   # teks UI dua bahasa
├── lib/                    # router, progres, search, ekspor, layout diagram
└── __tests__/              # unit test + validasi konten
```

## Menambah konten / Adding content

1. Buat atau ubah file di `src/data/modules/`. Setiap teks memakai format dua bahasa:
   _Create or edit a file in `src/data/modules/`. Every text uses the bilingual shape:_

   ```ts
   title: { id: 'Batasi percobaan login', en: 'Rate limit login attempts' },
   how: { id: ['Langkah 1', 'Langkah 2'], en: ['Step 1', 'Step 2'] },
   ```

2. Diagram ditulis sebagai data, disusun per baris dari atas ke bawah (1–3 node per baris):
   _Diagrams are written as data, laid out top-to-bottom in rows of 1–3 nodes:_

   ```ts
   diagram: {
     title: { id: 'Alur', en: 'Flow' },
     rows: [
       [{ id: 'a', label: { id: 'Mulai', en: 'Start' } }],
       [{ id: 'b', label: { id: 'Selesai', en: 'Done' }, tone: 'success' }],
     ],
     edges: [{ from: 'a', to: 'b' }],
   },
   ```

3. Daftarkan ID modul baru ke salah satu kelompok di `src/data/order.json` (urutan tampil), lalu jalankan `npm test`. Test akan gagal kalau ada teks yang hanya satu bahasa, ID dobel, atau panah diagram yang menunjuk ke node yang tidak ada.
   _Add the new module ID to a group in `src/data/order.json` (display order), then run `npm test`. Tests fail on single-language text, duplicate IDs, or diagram edges pointing to missing nodes._

4. Setiap item wajib punya `scenario` (contoh kasus konkret) dan minimal satu `references` yang link-nya aktif. Test akan gagal kalau salah satunya kosong.
   _Every item must have a `scenario` (a concrete example case) and at least one live `references` link. Tests fail if either is missing._

> ⚠️ ID practice dipakai sebagai kunci progres di browser user. Jangan ganti ID yang sudah dirilis.
> _Practice IDs are used as progress keys in users' browsers. Don't rename released IDs._

## Deploy

Setiap push ke `main` menjalankan workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): typecheck → test → build → deploy ke GitHub Pages. Build yang gagal test tidak akan ter-publish.
_Every push to `main` runs typecheck → test → build → deploy to GitHub Pages. Builds that fail tests are never published._

## Catatan / Disclaimer

Konten ini adalah panduan umum. Sesuaikan dengan konteks, skala, dan regulasi project kamu (misalnya UU PDP atau GDPR).
_This content is general guidance. Adapt it to your project's context, scale, and regulations._

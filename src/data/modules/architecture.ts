import type { Module } from '../types';

export const architecture: Module = {
  id: 'architecture',
  code: 'AR',
  name: { id: 'Architecture & Service Boundaries', en: 'Architecture & Service Boundaries' },
  description: {
    id: 'Menentukan bentuk sistem: kapan cukup satu aplikasi, kapan dipecah, dan bagaimana menarik batas antar bagian supaya tim bisa bergerak cepat.',
    en: 'Shaping the system: when one app is enough, when to split, and where to draw boundaries so teams can move fast.',
  },
  diagram: {
    title: { id: 'Evolusi yang disarankan', en: 'A recommended evolution' },
    rows: [
      [{ id: 'mono', label: { id: 'Modular monolith', en: 'Modular monolith' }, sub: { id: 'satu deploy, modul terpisah', en: 'one deploy, separate modules' }, tone: 'primary' }],
      [{ id: 'q', label: { id: 'Ada alasan kuat untuk memecah?', en: 'A strong reason to split?' }, sub: { id: 'skala, tim, keamanan, rilis', en: 'scale, teams, security, release' }, tone: 'warning' }],
      [
        { id: 'stay', label: { id: 'Tetap monolith', en: 'Stay a monolith' }, sub: { id: 'rapikan batas modul', en: 'tidy module boundaries' }, tone: 'success' },
        { id: 'split', label: { id: 'Ekstrak satu service', en: 'Extract one service' }, sub: { id: 'mulai dari batas paling jelas', en: 'start at the clearest seam' }, tone: 'accent' },
      ],
    ],
    edges: [
      { from: 'mono', to: 'q' },
      { from: 'q', to: 'stay', label: { id: 'tidak', en: 'no' } },
      { from: 'q', to: 'split', label: { id: 'ya', en: 'yes' } },
    ],
    caption: {
      id: 'Memecah sistem itu mahal dan sulit dibatalkan. Lakukan karena ada masalah nyata, bukan karena tren.',
      en: 'Splitting a system is costly and hard to undo. Do it to solve a real problem, not to follow a trend.',
    },
  },
  practices: [
    {
      id: 'arch-modular-monolith-first',
      priority: 'should',
      title: { id: 'Mulai dari modular monolith', en: 'Start with a modular monolith' },
      summary: {
        id: 'Satu aplikasi yang dibagi menjadi modul dengan batas jelas, sebelum memecah jadi microservice.',
        en: 'One application split into clearly bounded modules, before breaking it into microservices.',
      },
      why: {
        id: 'Microservice menambah biaya besar: jaringan antar service, deploy terpisah, data terdistribusi, dan observability. Di awal, batas domain biasanya juga belum benar-benar dipahami.',
        en: 'Microservices add heavy costs: network calls, separate deploys, distributed data, and observability. Early on, domain boundaries are rarely well understood either.',
      },
      how: {
        id: [
          'Pisahkan kode per domain (order, billing, inventory), bukan per lapisan teknis.',
          'Modul hanya berkomunikasi lewat interface publiknya, bukan membaca tabel modul lain.',
          'Cek aturan dependency antar modul secara otomatis (misalnya dependency-cruiser, ArchUnit).',
        ],
        en: [
          'Organize code by domain (order, billing, inventory), not by technical layer.',
          "Modules talk only through public interfaces, never by reading another module's tables.",
          'Enforce module dependency rules automatically (e.g. dependency-cruiser, ArchUnit).',
        ],
      },
      tags: ['modular monolith', 'microservices', 'architecture'],
    },
    {
      id: 'arch-split-reasons',
      priority: 'should',
      title: { id: 'Pecah service karena alasan yang jelas', en: 'Split services for clear reasons' },
      summary: {
        id: 'Pisahkan service kalau ada kebutuhan nyata: skala berbeda, tim berbeda, batas keamanan/regulasi, atau siklus rilis berbeda.',
        en: 'Split a service when there is a real need: different scale, different teams, a security/regulatory boundary, or a different release cycle.',
      },
      why: {
        id: 'Memecah tanpa alasan menghasilkan "distributed monolith": service yang harus di-deploy bersama dan saling panggil terus, sehingga dapat semua kerugian tanpa manfaatnya.',
        en: 'Splitting without reason yields a "distributed monolith": services that must deploy together and call each other constantly, so you get all the costs and none of the benefits.',
      },
      how: {
        id: [
          'Tulis alasan dan trade-off-nya dalam ADR sebelum memecah.',
          'Ekstrak satu service dulu, ukur dampaknya, baru lanjut.',
        ],
        en: [
          'Write the reason and trade-offs in an ADR before splitting.',
          'Extract one service first, measure the impact, then continue.',
        ],
      },
      avoid: {
        id: ['Satu service per tabel database', 'Service yang tidak bisa di-deploy tanpa service lain'],
        en: ['One service per database table', 'Services that cannot deploy without another service'],
      },
      tags: ['microservices', 'distributed monolith', 'service boundaries'],
    },
    {
      id: 'arch-bounded-context',
      priority: 'should',
      title: { id: 'Tarik batas berdasarkan domain bisnis', en: 'Draw boundaries along business domains' },
      summary: {
        id: 'Pakai konsep bounded context dari Domain-Driven Design: setiap bagian punya model dan bahasanya sendiri.',
        en: 'Use bounded contexts from Domain-Driven Design: each part owns its own model and language.',
      },
      why: {
        id: 'Kata "customer" bisa berarti hal berbeda bagi tim billing, support, dan marketing. Memaksa satu model untuk semua membuat model membengkak dan saling mengunci.',
        en: '"Customer" can mean different things to billing, support, and marketing. Forcing one model on everyone bloats it and couples teams.',
      },
      how: {
        id: [
          'Buat peta konteks: konteks apa saja yang ada dan bagaimana mereka berhubungan.',
          'Satu konteks satu pemilik data; konteks lain mendapat salinan lewat event atau API.',
          'Pakai event storming bersama tim bisnis untuk menemukan batas.',
        ],
        en: [
          'Draw a context map: which contexts exist and how they relate.',
          'One context owns each piece of data; others get copies through events or APIs.',
          'Run event storming with business folks to discover boundaries.',
        ],
      },
      diagram: {
        title: { id: 'Bounded context: satu kata, beda arti', en: 'Bounded contexts: one word, different meanings' },
        rows: [
          [{ id: 'cust', label: { id: '"Customer"', en: '"Customer"' } }],
          [
            { id: 'bill', label: { id: 'Billing', en: 'Billing' }, sub: { id: 'NPWP, metode bayar', en: 'tax ID, payment method' }, tone: 'primary' },
            { id: 'sup', label: { id: 'Support', en: 'Support' }, sub: { id: 'tiket, SLA', en: 'tickets, SLA' }, tone: 'accent' },
            { id: 'mkt', label: { id: 'Marketing', en: 'Marketing' }, sub: { id: 'segmen, consent', en: 'segment, consent' }, tone: 'warning' },
          ],
        ],
        edges: [
          { from: 'cust', to: 'bill' },
          { from: 'cust', to: 'sup' },
          { from: 'cust', to: 'mkt' },
        ],
      },
      tags: ['ddd', 'bounded context', 'domain', 'event storming'],
    },
    {
      id: 'arch-data-ownership',
      priority: 'must',
      title: { id: 'Satu data, satu pemilik', en: 'One owner per dataset' },
      summary: {
        id: 'Setiap tabel atau dataset dimiliki satu modul/service. Pihak lain membaca lewat API atau event, bukan query langsung.',
        en: 'Every table or dataset is owned by one module/service. Others read through APIs or events, not direct queries.',
      },
      why: {
        id: 'Database bersama yang dibaca banyak service membuat perubahan skema sekecil apa pun berisiko merusak service lain yang tidak terlihat.',
        en: 'A shared database read by many services makes even tiny schema changes risk breaking services you cannot see.',
      },
      how: {
        id: ['Catat pemilik setiap tabel.', 'Untuk laporan lintas domain, salin data ke data warehouse, jangan JOIN lintas service di production.'],
        en: ['Record the owner of every table.', 'For cross-domain reports, copy data into a warehouse instead of joining across services in production.'],
      },
      tags: ['data ownership', 'shared database', 'coupling'],
    },
    {
      id: 'arch-adr',
      priority: 'should',
      title: { id: 'Catat keputusan arsitektur (ADR)', en: 'Record architecture decisions (ADRs)' },
      summary: {
        id: 'Tulis keputusan penting dalam dokumen singkat: konteks, pilihan, keputusan, dan konsekuensinya.',
        en: 'Write important decisions as short documents: context, options, decision, and consequences.',
      },
      why: {
        id: 'Setahun kemudian, tidak ada yang ingat kenapa sistem dibuat seperti itu. Tanpa catatan, keputusan bagus bisa dibatalkan, atau keputusan buruk dipertahankan.',
        en: 'A year later nobody remembers why the system looks the way it does. Without records, good decisions get undone and bad ones get kept.',
      },
      how: {
        id: ['Simpan ADR di repo (misalnya docs/adr/0007-pakai-postgres.md).', 'ADR tidak diedit; keputusan baru menulis ADR baru yang menggantikan yang lama.'],
        en: ['Keep ADRs in the repo (e.g. docs/adr/0007-use-postgres.md).', 'ADRs are not edited; a new decision gets a new ADR that supersedes the old one.'],
      },
      references: [{ label: 'ADR GitHub organization', url: 'https://adr.github.io/' }],
      tags: ['adr', 'documentation', 'decision record'],
    },
    {
      id: 'arch-team-alignment',
      priority: 'nice',
      title: { id: 'Selaraskan batas sistem dengan tim', en: 'Align system boundaries with teams' },
      summary: {
        id: 'Satu tim sebaiknya memiliki satu area sistem secara utuh, dari kode sampai on-call.',
        en: 'One team should fully own one area of the system, from code to on-call.',
      },
      why: {
        id: "Struktur sistem cenderung meniru struktur organisasi (Conway's law). Area yang dimiliki banyak tim biasanya lambat berubah dan tidak jelas penanggung jawabnya.",
        en: "Systems tend to mirror org structure (Conway's law). Areas owned by many teams change slowly and lack clear accountability.",
      },
      how: {
        id: ['Tetapkan pemilik di CODEOWNERS dan katalog service.', 'Kalau dua tim selalu harus rilis bersama, pertimbangkan ulang batasnya.'],
        en: ['Set owners in CODEOWNERS and a service catalog.', 'If two teams always have to release together, rethink the boundary.'],
      },
      tags: ['conways law', 'ownership', 'codeowners', 'team topology'],
    },
  ],
};

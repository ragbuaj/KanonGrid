import type { Module } from '../types';

export const testing: Module = {
  id: 'testing',
  code: 'TS',
  name: { id: 'Testing & Quality', en: 'Testing & Quality' },
  description: {
    id: 'Strategi test yang memberi rasa aman saat deploy, tanpa membuat pipeline lambat dan rapuh.',
    en: 'A test strategy that makes deploys feel safe without making the pipeline slow and flaky.',
  },
  diagram: {
    title: { id: 'Piramida test', en: 'The test pyramid' },
    rows: [
      [{ id: 'e2e', label: { id: 'E2E', en: 'E2E' }, sub: { id: 'sedikit, alur kritis', en: 'few, critical flows' }, tone: 'danger' }],
      [
        { id: 'int', label: { id: 'Integration', en: 'Integration' }, sub: { id: 'DB asli, API', en: 'real DB, APIs' }, tone: 'warning' },
        { id: 'contract', label: { id: 'Contract', en: 'Contract' }, sub: { id: 'antar service', en: 'between services' }, tone: 'warning' },
      ],
      [
        { id: 'u1', label: { id: 'Unit', en: 'Unit' }, tone: 'success' },
        { id: 'u2', label: { id: 'Unit', en: 'Unit' }, tone: 'success' },
        { id: 'u3', label: { id: 'Unit', en: 'Unit' }, sub: { id: 'banyak, cepat', en: 'many, fast' }, tone: 'success' },
      ],
    ],
    edges: [],
    caption: {
      id: 'Makin ke atas, test makin lambat dan mahal, jadi jumlahnya makin sedikit.',
      en: 'Higher up, tests get slower and costlier, so there should be fewer of them.',
    },
  },
  practices: [
    {
      id: 'test-pyramid',
      priority: 'should',
      title: { id: 'Ikuti piramida test', en: 'Follow the test pyramid' },
      summary: {
        id: 'Banyak unit test, integration test secukupnya, dan E2E hanya untuk alur paling kritis.',
        en: 'Many unit tests, enough integration tests, and E2E only for the most critical flows.',
      },
      why: {
        id: 'Suite yang didominasi E2E lambat, rapuh, dan sulit menunjukkan sumber masalah.',
        en: 'A suite dominated by E2E tests is slow, flaky, and bad at pinpointing failures.',
      },
      how: {
        id: ['Unit: logika bisnis murni tanpa I/O.', 'Integration: repository, handler, dan dependency nyata.', 'E2E: login, checkout, dan alur yang menghasilkan uang.'],
        en: ['Unit: pure business logic without I/O.', 'Integration: repositories, handlers, and real dependencies.', 'E2E: login, checkout, and revenue-critical flows.'],
      },
      scenario: {
        id: 'Suite test sebuah aplikasi e-commerce berisi 400 test E2E browser dan hampir tanpa unit test. CI butuh 90 menit, dan setiap kegagalan hanya bilang "tombol bayar tidak muncul" tanpa petunjuk penyebabnya. Memindahkan logika harga dan diskon ke unit test memangkas CI jadi 12 menit, dan kegagalan langsung menunjuk fungsi yang salah.',
        en: 'An e-commerce app\'s suite had 400 browser E2E tests and almost no unit tests. CI took 90 minutes, and every failure just said "pay button not visible" with no hint of the cause. Moving pricing and discount logic into unit tests cut CI to 12 minutes, and failures pointed straight at the broken function.',
      },
      references: [
        { label: 'Martin Fowler — The Practical Test Pyramid', url: 'https://martinfowler.com/articles/practical-test-pyramid.html' },
      ],
      tags: ['test pyramid', 'unit', 'integration', 'e2e'],
    },
    {
      id: 'test-real-db',
      priority: 'should',
      title: { id: 'Integration test dengan database asli', en: 'Integration tests with a real database' },
      summary: {
        id: 'Jalankan test terhadap engine database yang sama dengan production (misalnya lewat Testcontainers).',
        en: 'Run tests against the same database engine as production (e.g. via Testcontainers).',
      },
      why: {
        id: 'Mock database tidak menangkap bug SQL, constraint, transaksi, dan perilaku khusus engine.',
        en: "Database mocks don't catch SQL bugs, constraints, transactions, or engine-specific behavior.",
      },
      how: {
        id: ['Jalankan migrasi asli sebelum test.', 'Isolasi data per test dengan transaksi rollback atau database terpisah.'],
        en: ['Run the real migrations before tests.', 'Isolate data per test with rolled-back transactions or separate databases.'],
      },
      scenario: {
        id: 'Semua test repository lulus dengan mock, tapi di production query gagal karena unique constraint yang hanya ada di database asli, dan klausa ON CONFLICT ditulis untuk kolom yang tidak punya constraint itu. Integration test dengan Testcontainers dan migrasi asli akan menangkap keduanya sebelum merge.',
        en: 'Every repository test passed with mocks, but in production the query failed on a unique constraint that only existed in the real database, and the ON CONFLICT clause targeted a column without that constraint. Integration tests with Testcontainers and the real migrations would have caught both before merging.',
      },
      references: [
        { label: 'Testcontainers — Official site', url: 'https://testcontainers.com/' },
      ],
      tags: ['testcontainers', 'integration test', 'database'],
    },
    {
      id: 'test-failure-paths',
      priority: 'must',
      title: { id: 'Test skenario gagal, bukan hanya skenario sukses', en: 'Test failure paths, not just happy paths' },
      summary: {
        id: 'Uji timeout, input tidak valid, izin ditolak, pesan dobel, dan dependency yang mati.',
        en: 'Test timeouts, invalid input, denied permissions, duplicate messages, and dead dependencies.',
      },
      why: {
        id: 'Sebagian besar insiden production terjadi di jalur error yang tidak pernah diuji.',
        en: 'Most production incidents happen in error paths that were never tested.',
      },
      how: {
        id: [
          'Untuk setiap endpoint: uji 401, 403, 404 milik orang lain (IDOR), dan 422.',
          'Simulasikan dependency lambat/error dengan fake server atau fault injection.',
        ],
        en: [
          "For every endpoint: test 401, 403, another user's 404 (IDOR), and 422.",
          'Simulate slow/failing dependencies with fake servers or fault injection.',
        ],
      },
      scenario: {
        id: 'Endpoint GET /invoices/{id} di aplikasi akuntansi hanya dites dengan invoice milik user sendiri. Di production, user bisa mengganti ID di URL dan membaca invoice perusahaan lain (IDOR). Satu test "user A meminta invoice milik user B harus dapat 404" akan menangkap bug ini sejak awal.',
        en: 'An accounting app\'s GET /invoices/{id} endpoint was only tested with the user\'s own invoices. In production, users could change the ID in the URL and read other companies\' invoices (IDOR). One test, "user A requesting user B\'s invoice gets a 404", would have caught it from the start.',
      },
      references: [
        { label: 'OWASP API Security Top 10 2023 — API1: Broken Object Level Authorization', url: 'https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/' },
      ],
      tags: ['negative test', 'edge case', 'fault injection', 'idor'],
    },
    {
      id: 'test-contract',
      priority: 'nice',
      title: { id: 'Contract test antar service', en: 'Contract tests between services' },
      summary: {
        id: 'Pastikan perubahan di provider tidak merusak consumer, tanpa harus menjalankan seluruh sistem.',
        en: 'Make sure provider changes do not break consumers without running the whole system.',
      },
      why: {
        id: 'Di arsitektur microservice, E2E untuk semua kombinasi service tidak praktis.',
        en: 'In microservice architectures, E2E tests for every service combination are impractical.',
      },
      how: {
        id: ['Pakai Pact atau validasi terhadap OpenAPI/schema registry di CI.', 'Gagalkan build provider kalau kontrak consumer rusak.'],
        en: ['Use Pact or validate against OpenAPI/a schema registry in CI.', "Fail the provider build if a consumer's contract breaks."],
      },
      scenario: {
        id: 'Tim service user mengganti nama field phone menjadi phone_number karena dianggap lebih jelas. Semua test service user lulus, tapi aplikasi mobile dan service notifikasi langsung gagal mengirim OTP setelah deploy. Contract test dengan Pact akan menggagalkan build provider karena kontrak consumer masih membutuhkan field phone.',
        en: 'The user service team renamed the field phone to phone_number for clarity. All user service tests passed, but the mobile app and notification service immediately failed to send OTPs after the deploy. A Pact contract test would have failed the provider build because consumer contracts still required phone.',
      },
      references: [
        { label: 'Pact — Documentation', url: 'https://docs.pact.io/' },
        { label: 'Martin Fowler — ContractTest', url: 'https://martinfowler.com/bliki/ContractTest.html' },
      ],
      tags: ['contract test', 'pact', 'microservices'],
    },
    {
      id: 'test-migrations',
      priority: 'should',
      title: { id: 'Test migrasi database', en: 'Test database migrations' },
      summary: {
        id: 'Jalankan migrasi naik (dan turun, kalau ada) di CI terhadap salinan skema yang realistis.',
        en: 'Run migrations up (and down, if supported) in CI against a realistic schema copy.',
      },
      why: {
        id: 'Migrasi yang gagal di tengah deploy production adalah salah satu insiden yang paling sulit dipulihkan.',
        en: 'A migration failing mid-deploy in production is one of the hardest incidents to recover from.',
      },
      how: {
        id: ['Uji dengan volume data mendekati production untuk memperkirakan durasi lock.', 'Review migrasi secara khusus dalam code review.'],
        en: ['Test with near-production data volumes to estimate lock duration.', 'Give migrations dedicated attention in code review.'],
      },
      scenario: {
        id: 'Migrasi membuat index baru di tabel orders berisi 80 juta baris. Di laptop developer selesai dalam 1 detik, tapi di production CREATE INDEX tanpa CONCURRENTLY memblokir penulisan ke tabel itu selama 25 menit dan checkout berhenti total. Menguji migrasi dengan volume data mirip production akan memperlihatkan durasi lock ini sebelum deploy.',
        en: 'A migration created a new index on an orders table with 80 million rows. On a developer laptop it took 1 second, but in production CREATE INDEX without CONCURRENTLY blocked writes to that table for 25 minutes and checkout stopped completely. Testing migrations on production-like data volumes reveals that lock duration before deploying.',
      },
      references: [
        { label: 'PostgreSQL Docs — CREATE INDEX (building indexes concurrently)', url: 'https://www.postgresql.org/docs/current/sql-createindex.html' },
      ],
      tags: ['migration', 'ci', 'schema'],
    },
    {
      id: 'test-quality-gate',
      priority: 'must',
      title: { id: 'Quality gate di CI', en: 'A quality gate in CI' },
      summary: {
        id: 'Lint, typecheck, test, dan security scan wajib lulus sebelum merge.',
        en: 'Lint, typecheck, tests, and security scans must pass before merging.',
      },
      why: {
        id: 'Pemeriksaan otomatis yang konsisten lebih andal daripada mengandalkan ingatan reviewer.',
        en: "Consistent automated checks are more reliable than relying on reviewers' memory.",
      },
      how: {
        id: ['Proteksi branch utama: wajib CI hijau dan minimal satu review.', 'Jaga CI tetap cepat (target di bawah 10 menit) dengan cache dan paralelisasi.'],
        en: ['Protect the main branch: green CI and at least one review required.', 'Keep CI fast (aim for under 10 minutes) with caching and parallelism.'],
      },
      scenario: {
        id: 'Seorang developer merge PR di Jumat sore dengan pesan "fix kecil, test nanti". Ternyata ada error tipe yang membuat halaman pembayaran crash, dan baru ketahuan dari keluhan user Sabtu pagi. Branch protection yang mewajibkan typecheck dan test hijau akan menahan PR itu di CI.',
        en: 'A developer merged a PR on Friday afternoon with the note "small fix, tests later". It contained a type error that crashed the payment page, discovered only from user complaints on Saturday morning. Branch protection requiring green typecheck and tests would have stopped that PR in CI.',
      },
      references: [
        { label: 'GitHub Docs — About protected branches', url: 'https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches' },
      ],
      tags: ['ci', 'quality gate', 'lint', 'branch protection'],
    },
    {
      id: 'test-flaky',
      priority: 'should',
      title: { id: 'Tangani flaky test dengan serius', en: 'Treat flaky tests seriously' },
      summary: {
        id: 'Test yang kadang lulus kadang gagal harus segera diperbaiki atau dikarantina.',
        en: 'Tests that pass and fail randomly must be fixed or quarantined quickly.',
      },
      why: {
        id: 'Flaky test membuat tim terbiasa menekan "re-run" dan mengabaikan kegagalan yang sebenarnya.',
        en: 'Flaky tests train the team to hit "re-run" and ignore real failures.',
      },
      how: {
        id: ['Hindari sleep tetap; tunggu kondisi yang jelas.', 'Kontrol waktu dan nilai acak di test (fake clock, seed).'],
        en: ['Avoid fixed sleeps; wait for explicit conditions.', 'Control time and randomness in tests (fake clock, seeds).'],
      },
      scenario: {
        id: 'Sebuah test checkout gagal sekitar 1 dari 10 kali karena memakai sleep(2000) untuk menunggu respons. Tim terbiasa menekan re-run, sampai suatu hari kegagalan yang sama ternyata race condition sungguhan dan ikut ter-merge. Menunggu kondisi yang jelas dan mengarantina test flaky menjaga arti "CI merah" tetap serius.',
        en: 'A checkout test failed about 1 in 10 runs because it used sleep(2000) to wait for a response. The team got used to hitting re-run, until one day the same failure was a real race condition and it got merged. Waiting for explicit conditions and quarantining flaky tests keeps "red CI" meaningful.',
      },
      references: [
        { label: 'Google Testing Blog — Flaky Tests at Google and How We Mitigate Them', url: 'https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html' },
        { label: 'Martin Fowler — Eradicating Non-Determinism in Tests', url: 'https://martinfowler.com/articles/nonDeterminism.html' },
      ],
      tags: ['flaky', 'reliability', 'ci'],
    },
  ],
};

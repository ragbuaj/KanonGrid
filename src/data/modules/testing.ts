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
      tags: ['flaky', 'reliability', 'ci'],
    },
  ],
};

import type { Module } from '../types';

export const deployment: Module = {
  id: 'deployment',
  code: 'DP',
  name: { id: 'Deployment & Operations', en: 'Deployment & Operations' },
  description: {
    id: 'Merilis perubahan dengan sering, aman, dan bisa dibatalkan dengan cepat kalau ada masalah.',
    en: 'Shipping changes often and safely, with a fast way back when something goes wrong.',
  },
  diagram: {
    title: { id: 'Canary release', en: 'Canary release' },
    rows: [
      [{ id: 'build', label: { id: 'Build sekali', en: 'Build once' }, sub: { id: 'image yang sama untuk semua env', en: 'same image for every env' }, tone: 'neutral' }],
      [{ id: 'c5', label: { id: 'Canary 5%', en: 'Canary 5%' }, tone: 'warning' }],
      [{ id: 'check', label: { id: 'Error & latency normal?', en: 'Errors & latency OK?' }, tone: 'accent' }],
      [
        { id: 'full', label: { id: 'Naikkan ke 100%', en: 'Promote to 100%' }, tone: 'success' },
        { id: 'rb', label: { id: 'Rollback otomatis', en: 'Automatic rollback' }, tone: 'danger' },
      ],
    ],
    edges: [
      { from: 'build', to: 'c5' },
      { from: 'c5', to: 'check' },
      { from: 'check', to: 'full', label: { id: 'ya', en: 'yes' } },
      { from: 'check', to: 'rb', label: { id: 'tidak', en: 'no' } },
    ],
  },
  practices: [
    {
      id: 'deploy-ci-cd',
      priority: 'must',
      title: { id: 'Deploy otomatis lewat CI/CD', en: 'Automated deploys through CI/CD' },
      summary: {
        id: 'Setiap deploy berjalan lewat pipeline yang sama, bukan perintah manual dari laptop.',
        en: 'Every deploy goes through the same pipeline, not manual commands from a laptop.',
      },
      why: {
        id: 'Deploy manual sulit diulang, sulit diaudit, dan rawan langkah yang terlewat.',
        en: 'Manual deploys are hard to repeat, hard to audit, and prone to missed steps.',
      },
      how: {
        id: [
          'Build artefak sekali, lalu promosikan artefak yang sama dari staging ke production.',
          'Wajibkan approval untuk production sesuai aturan tim.',
        ],
        en: [
          'Build the artifact once and promote that same artifact from staging to production.',
          'Require approval for production according to team rules.',
        ],
      },
      scenario: {
        id: 'Seorang engineer aplikasi HR deploy dari laptopnya pada Jumat sore dan lupa menjalankan migrasi database. Selama 2 jam fitur pengajuan cuti error 500, dan tidak ada catatan versi mana yang sebenarnya sedang berjalan. Dengan pipeline, migrasi menjadi langkah wajib dan setiap deploy tercatat lengkap dengan commit-nya.',
        en: 'An HR app engineer deployed from their laptop on a Friday afternoon and forgot to run the database migration. For 2 hours the leave-request feature returned HTTP 500, and there was no record of which version was actually running. With a pipeline, the migration is a mandatory step and every deploy is recorded with its commit.',
      },
      references: [
        { label: 'Martin Fowler — Continuous Integration', url: 'https://martinfowler.com/articles/continuousIntegration.html' },
        { label: 'Martin Fowler — Continuous Delivery', url: 'https://martinfowler.com/bliki/ContinuousDelivery.html' },
      ],
      tags: ['ci/cd', 'pipeline', 'artifact', 'automation'],
    },
    {
      id: 'deploy-progressive',
      priority: 'should',
      title: { id: 'Rilis bertahap (canary / blue-green)', en: 'Progressive delivery (canary / blue-green)' },
      summary: {
        id: 'Kirim versi baru ke sebagian kecil trafik dulu, pantau, lalu naikkan bertahap.',
        en: 'Send the new version to a small slice of traffic first, watch it, then ramp up.',
      },
      why: {
        id: 'Bug yang lolos test hanya mengenai sebagian kecil user, bukan semuanya sekaligus.',
        en: 'Bugs that slip past tests only hit a small share of users, not everyone at once.',
      },
      how: {
        id: ['Tentukan metrik penentu (error rate, p99 latency) dan ambang batasnya.', 'Otomatiskan rollback saat metrik memburuk.'],
        en: ['Define the deciding metrics (error rate, p99 latency) and thresholds.', 'Automate rollback when metrics degrade.'],
      },
      scenario: {
        id: 'Versi baru aplikasi ojek online punya bug yang membuat pembayaran dengan e-wallet tertentu gagal. Karena langsung dirilis ke 100% trafik, 40 ribu order gagal dalam 25 menit. Dengan canary 5% dan rollback otomatis saat error rate naik, hanya sekitar 2 ribu order yang terdampak dan rollback terjadi dalam 5 menit.',
        en: 'A new version of a ride-hailing app had a bug that broke payments with one e-wallet. Because it went straight to 100% of traffic, 40 thousand orders failed in 25 minutes. With a 5% canary and automatic rollback on rising error rates, only about 2 thousand orders would have been affected and rollback would have happened within 5 minutes.',
      },
      references: [
        { label: 'Martin Fowler — Canary Release', url: 'https://martinfowler.com/bliki/CanaryRelease.html' },
        { label: 'Martin Fowler — Blue Green Deployment', url: 'https://martinfowler.com/bliki/BlueGreenDeployment.html' },
      ],
      tags: ['canary', 'blue green', 'progressive delivery', 'argo rollouts'],
    },
    {
      id: 'deploy-rollback',
      priority: 'must',
      title: { id: 'Rollback cepat dan teruji', en: 'Fast, tested rollback' },
      summary: {
        id: 'Pastikan versi sebelumnya bisa dikembalikan dalam hitungan menit.',
        en: 'Make sure you can return to the previous version within minutes.',
      },
      why: {
        id: 'Saat insiden, mengembalikan versi lama biasanya jauh lebih cepat daripada mencari dan memperbaiki bug di tengah tekanan.',
        en: 'During an incident, rolling back is usually far faster than finding and fixing the bug under pressure.',
      },
      how: {
        id: [
          'Simpan beberapa versi artefak terakhir.',
          'Pastikan migrasi database kompatibel ke belakang supaya rollback kode tetap aman.',
          'Latih rollback sesekali, jangan menunggu insiden.',
        ],
        en: [
          'Keep the last few artifact versions.',
          'Keep database migrations backward compatible so code rollbacks stay safe.',
          "Practice rollbacks occasionally; don't wait for an incident.",
        ],
      },
      scenario: {
        id: 'Rilis baru toko online menghapus kolom lama di migrasi yang sama dengan perubahan kode. Saat bug muncul dan tim mencoba rollback, kode versi lama crash karena kolomnya sudah tidak ada, sehingga gangguan berlangsung 3 jam. Dengan migrasi yang kompatibel ke belakang (expand–contract), rollback cukup 5 menit.',
        en: 'A new online store release dropped an old column in the same migration as the code change. When a bug appeared and the team tried to roll back, the old code crashed because the column was gone, and the outage lasted 3 hours. With backward-compatible (expand–contract) migrations, the rollback would have taken 5 minutes.',
      },
      references: [
        { label: 'Google SRE Book — Release Engineering', url: 'https://sre.google/sre-book/release-engineering/' },
        { label: 'Martin Fowler — Parallel Change (expand and contract)', url: 'https://martinfowler.com/bliki/ParallelChange.html' },
      ],
      tags: ['rollback', 'incident', 'release'],
    },
    {
      id: 'deploy-feature-flags',
      priority: 'should',
      title: { id: 'Pisahkan deploy dan rilis dengan feature flag', en: 'Separate deploy from release with feature flags' },
      summary: {
        id: 'Kode baru bisa sudah ter-deploy tapi belum aktif, lalu dinyalakan bertahap untuk user tertentu.',
        en: 'New code can be deployed but inactive, then switched on gradually for chosen users.',
      },
      why: {
        id: 'Fitur bisa dimatikan dalam hitungan detik tanpa deploy ulang, dan bisa diuji di production dengan user internal dulu.',
        en: 'Features can be turned off in seconds without redeploying, and tested in production with internal users first.',
      },
      how: {
        id: ['Beri setiap flag pemilik dan tanggal kedaluwarsa.', 'Hapus flag yang sudah 100% aktif supaya kode tidak menumpuk cabang mati.'],
        en: ['Give every flag an owner and an expiry date.', 'Remove flags once fully rolled out so dead branches do not pile up.'],
      },
      scenario: {
        id: 'Fitur rekomendasi baru di aplikasi belanja membuat query database melambat saat jam makan siang. Karena fitur itu ada di balik flag, tim mematikannya dalam 10 detik tanpa deploy, lalu memperbaikinya dengan tenang. Tanpa flag, perbaikan butuh build dan deploy ulang sekitar 30 menit sementara aplikasi tetap lambat.',
        en: 'A new recommendation feature in a shopping app slowed database queries at lunchtime. Because it sat behind a flag, the team turned it off in 10 seconds without a deploy and fixed it calmly. Without the flag, the fix would have needed a rebuild and redeploy of about 30 minutes while the app stayed slow.',
      },
      references: [
        { label: 'Pete Hodgson (martinfowler.com) — Feature Toggles', url: 'https://martinfowler.com/articles/feature-toggles.html' },
      ],
      tags: ['feature flag', 'toggle', 'dark launch'],
    },
    {
      id: 'deploy-iac',
      priority: 'should',
      title: { id: 'Infrastructure as code', en: 'Infrastructure as code' },
      summary: {
        id: 'Definisikan server, jaringan, database, dan izin dalam kode (Terraform, Pulumi) yang di-review.',
        en: 'Define servers, networks, databases, and permissions in reviewed code (Terraform, Pulumi).',
      },
      why: {
        id: 'Perubahan lewat klik di console tidak tercatat dan sulit diulang saat membangun environment baru atau memulihkan bencana.',
        en: 'Console click-ops are unrecorded and hard to repeat when building new environments or recovering from disasters.',
      },
      how: {
        id: ['Simpan state Terraform di backend jarak jauh dengan locking.', 'Jalankan plan di PR dan apply lewat pipeline.'],
        en: ['Keep Terraform state in a remote backend with locking.', 'Run plan in PRs and apply through the pipeline.'],
      },
      scenario: {
        id: 'Security group database production pernah diubah lewat console oleh seseorang yang sudah resign, dan tidak ada yang tahu alasannya. Saat region cadangan harus dibangun untuk latihan DR, tim butuh 4 hari menebak semua pengaturan dari console. Dengan Terraform, environment yang sama bisa dibuat ulang dalam satu jam dan setiap perubahan punya riwayat review.',
        en: 'The production database security group was once changed in the console by someone who has since left, and nobody knows why. When a standby region had to be built for a DR drill, the team spent 4 days reverse-engineering every console setting. With Terraform, the same environment can be recreated in an hour and every change has a review history.',
      },
      references: [
        { label: 'HashiCorp — Terraform state locking', url: 'https://developer.hashicorp.com/terraform/language/state/locking' },
        { label: 'Martin Fowler — Infrastructure As Code', url: 'https://martinfowler.com/bliki/InfrastructureAsCode.html' },
      ],
      tags: ['iac', 'terraform', 'pulumi', 'gitops'],
    },
    {
      id: 'deploy-env-config',
      priority: 'must',
      title: { id: 'Konfigurasi terpisah per environment', en: 'Separate configuration per environment' },
      summary: {
        id: 'Kode sama di semua environment; perbedaan hanya di konfigurasi dan secret.',
        en: 'The same code runs everywhere; only configuration and secrets differ.',
      },
      why: {
        id: 'Kalau ada percabangan "if production" di kode, perilaku staging tidak lagi mewakili production.',
        en: 'With "if production" branches in code, staging no longer represents production.',
      },
      how: {
        id: [
          'Validasi konfigurasi saat startup dan gagal cepat kalau ada yang kurang.',
          'Pisahkan akun/project cloud dan kredensial antara staging dan production.',
        ],
        en: [
          'Validate configuration at startup and fail fast when something is missing.',
          'Separate cloud accounts/projects and credentials for staging and production.',
        ],
      },
      scenario: {
        id: 'Kode aplikasi payroll punya cabang "if env == production" untuk mengirim slip gaji lewat email sungguhan. Cabang itu tidak pernah diuji di staging, dan saat rilis, 3.000 slip gaji terkirim dengan lampiran kosong. Kalau perbedaannya hanya di konfigurasi (alamat SMTP), staging akan menjalankan jalur kode yang sama persis.',
        en: 'The payroll app had an "if env == production" branch for sending real payslip emails. That branch was never exercised in staging, and on release 3,000 payslips went out with empty attachments. If the difference were only configuration (the SMTP address), staging would run exactly the same code path.',
      },
      references: [
        { label: 'The Twelve-Factor App — III. Config', url: 'https://12factor.net/config' },
      ],
      tags: ['config', 'environment', '12 factor', 'staging'],
    },
    {
      id: 'deploy-zero-downtime',
      priority: 'should',
      title: { id: 'Deploy tanpa downtime', en: 'Zero-downtime deploys' },
      summary: {
        id: 'Pakai rolling update dengan readiness check dan graceful shutdown.',
        en: 'Use rolling updates with readiness checks and graceful shutdown.',
      },
      why: {
        id: 'Deploy yang memutus layanan membuat tim takut deploy, sehingga perubahan menumpuk dan setiap rilis jadi lebih berisiko.',
        en: 'Deploys that cause outages make teams afraid to ship, so changes pile up and every release gets riskier.',
      },
      how: {
        id: ['Atur maxUnavailable: 0 dan maxSurge minimal 1.', 'Gabungkan dengan migrasi expand–contract dan graceful shutdown.'],
        en: ['Set maxUnavailable: 0 and maxSurge of at least 1.', 'Combine with expand–contract migrations and graceful shutdown.'],
      },
      scenario: {
        id: 'Setiap deploy aplikasi kasir mematikan semua pod lama sebelum pod baru siap, sehingga ada 40 detik error 502 di jam operasional toko. Tim akhirnya hanya berani deploy jam 2 pagi seminggu sekali, dan rilisnya jadi besar dan berisiko. Rolling update dengan readiness probe dan graceful shutdown membuat deploy di siang hari tidak terasa oleh kasir.',
        en: 'Every deploy of a point-of-sale app killed all old pods before the new ones were ready, causing 40 seconds of 502 errors during store hours. The team ended up deploying only at 2 a.m. once a week, so releases became big and risky. Rolling updates with readiness probes and graceful shutdown make daytime deploys invisible to cashiers.',
      },
      references: [
        { label: 'Kubernetes — Deployments (rolling update)', url: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/' },
        { label: 'Kubernetes — Pod Lifecycle (termination of pods)', url: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/' },
      ],
      tags: ['rolling update', 'zero downtime', 'kubernetes'],
    },
    {
      id: 'deploy-postmortem',
      priority: 'nice',
      title: { id: 'Postmortem tanpa menyalahkan', en: 'Blameless postmortems' },
      summary: {
        id: 'Setelah insiden, tulis kronologi, akar masalah, dan tindakan perbaikan tanpa mencari kambing hitam.',
        en: 'After incidents, write the timeline, root cause, and action items without assigning blame.',
      },
      why: {
        id: 'Budaya menyalahkan membuat orang menyembunyikan masalah. Postmortem yang jujur mencegah insiden yang sama terulang.',
        en: 'Blame culture makes people hide problems. Honest postmortems keep the same incident from happening again.',
      },
      how: {
        id: ['Pakai template yang konsisten dan bagikan ke seluruh tim engineering.', 'Lacak action item sampai selesai.'],
        en: ['Use a consistent template and share it across engineering.', 'Track action items to completion.'],
      },
      scenario: {
        id: 'Setelah sertifikat TLS kedaluwarsa dan aplikasi mati 2 jam, manajer menegur engineer yang lupa memperpanjangnya. Enam bulan kemudian hal yang sama terulang, karena akar masalahnya (tidak ada alert dan perpanjangan manual) tidak pernah dibahas. Postmortem tanpa menyalahkan menghasilkan action item seperti perpanjangan otomatis dan alert 30 hari sebelum kedaluwarsa.',
        en: 'After a TLS certificate expired and the app was down for 2 hours, a manager reprimanded the engineer who forgot to renew it. Six months later it happened again, because the root cause (no alert and manual renewal) was never discussed. A blameless postmortem produces action items like automatic renewal and an alert 30 days before expiry.',
      },
      references: [
        { label: 'Google SRE Book — Postmortem Culture', url: 'https://sre.google/sre-book/postmortem-culture/' },
      ],
      tags: ['postmortem', 'incident', 'blameless', 'learning'],
    },
  ],
};

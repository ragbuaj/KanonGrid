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
      tags: ['postmortem', 'incident', 'blameless', 'learning'],
    },
  ],
};

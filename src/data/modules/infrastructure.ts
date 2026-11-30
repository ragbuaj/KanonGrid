import type { Module } from '../types';

export const infrastructure: Module = {
  id: 'infrastructure',
  code: 'IC',
  name: { id: 'Infrastructure & Containers', en: 'Infrastructure & Containers' },
  description: {
    id: 'Mengelola infrastruktur sebagai kode dan menjalankan container dengan resource, health check, dan shutdown yang benar.',
    en: 'Managing infrastructure as code and running containers with the right resources, health checks, and shutdown behavior.',
  },
  diagram: {
    title: { id: 'Alur perubahan infrastruktur', en: 'Infrastructure change flow' },
    rows: [
      [{ id: 'pr', label: { id: 'PR perubahan Terraform', en: 'Terraform change PR' }, tone: 'neutral' }],
      [{ id: 'plan', label: { id: 'terraform plan di CI', en: 'terraform plan in CI' }, sub: { id: 'hasil plan ditempel di PR', en: 'plan output posted on the PR' }, tone: 'primary' }],
      [{ id: 'review', label: { id: 'Review & approve', en: 'Review & approve' }, sub: { id: 'cek resource yang dihapus', en: 'check for destroyed resources' }, tone: 'warning' }],
      [{ id: 'apply', label: { id: 'apply dari pipeline', en: 'apply from the pipeline' }, sub: { id: 'state remote + lock', en: 'remote state + locking' }, tone: 'success' }],
    ],
    edges: [
      { from: 'pr', to: 'plan' },
      { from: 'plan', to: 'review' },
      { from: 'review', to: 'apply' },
    ],
  },
  practices: [
    {
      id: 'ic-iac',
      priority: 'must',
      title: { id: 'Semua infrastruktur ditulis sebagai kode', en: 'All infrastructure defined as code' },
      summary: {
        id: 'Server, database, jaringan, dan izin dibuat lewat Terraform/OpenTofu/Pulumi dan diubah lewat PR, bukan klik di console.',
        en: 'Servers, databases, networks, and permissions are created with Terraform/OpenTofu/Pulumi and changed via PRs, not console clicks.',
      },
      why: {
        id: 'Perubahan lewat console tidak tercatat dan tidak bisa diulang. Saat harus membangun ulang environment atau region baru, tidak ada yang ingat semua setelannya.',
        en: "Console changes aren't recorded or repeatable. When you need to rebuild an environment or region, nobody remembers every setting.",
      },
      how: {
        id: [
          'Tempel hasil plan di PR dan wajibkan review, terutama untuk resource yang akan dihapus atau dibuat ulang.',
          'Jalankan apply hanya dari pipeline, dan batasi akses tulis ke console production.',
        ],
        en: [
          'Post the plan output on the PR and require review, especially for resources that will be destroyed or replaced.',
          'Run apply only from the pipeline, and restrict write access to the production console.',
        ],
      },
      avoid: {
        id: ['Mengubah resource production lewat console tanpa mencatatnya di kode'],
        en: ['Changing production resources in the console without reflecting it in code'],
      },
      tags: ['terraform', 'opentofu', 'infrastructure as code', 'gitops'],
    },
    {
      id: 'ic-remote-state',
      priority: 'must',
      title: { id: 'State remote dengan locking dan akses terbatas', en: 'Remote state with locking and restricted access' },
      summary: {
        id: 'Simpan state Terraform di backend remote yang terenkripsi dan punya lock, dan pisahkan state per environment.',
        en: 'Keep Terraform state in an encrypted remote backend with locking, split per environment.',
      },
      why: {
        id: 'Dua apply bersamaan tanpa lock bisa merusak state. State juga sering berisi nilai rahasia, seperti password database, dalam bentuk teks biasa.',
        en: 'Two concurrent applies without a lock can corrupt state. State often contains secrets, like database passwords, in plain text.',
      },
      how: {
        id: [
          'Pakai backend seperti S3 (Terraform 1.10+ mendukung lock bawaan lewat use_lockfile), GCS, atau Terraform Cloud.',
          'Pecah state per environment dan per komponen supaya kesalahan di satu tempat tidak merusak semuanya.',
          'Batasi siapa yang bisa membaca bucket state.',
        ],
        en: [
          'Use a backend like S3 (Terraform 1.10+ supports native locking via use_lockfile), GCS, or Terraform Cloud.',
          'Split state per environment and component so one mistake has a smaller blast radius.',
          'Restrict who can read the state bucket.',
        ],
      },
      tags: ['terraform state', 'locking', 'blast radius', 'secrets'],
    },
    {
      id: 'ic-resources',
      priority: 'must',
      title: { id: 'Atur resource request dan limit', en: 'Set resource requests and limits' },
      summary: {
        id: 'Setiap container punya request CPU dan memori, plus limit memori, berdasarkan pemakaian yang diukur.',
        en: 'Every container has CPU and memory requests, plus a memory limit, based on measured usage.',
      },
      why: {
        id: 'Tanpa request, scheduler menumpuk pod di node yang sama. Tanpa limit memori, satu pod yang bocor memori bisa mengganggu pod lain di node itu.',
        en: 'Without requests, the scheduler packs pods onto the same node. Without a memory limit, one leaking pod can disrupt others on that node.',
      },
      how: {
        id: [
          'Mulai dari angka pemakaian nyata (misalnya p95 dari metrik), lalu sesuaikan.',
          'Hati-hati dengan CPU limit: bisa menyebabkan throttling yang membuat latency naik walaupun node masih longgar.',
          'Pantau kejadian OOMKilled dan throttling.',
        ],
        en: [
          'Start from real usage (e.g. p95 from metrics), then adjust.',
          'Be careful with CPU limits: they can cause throttling that raises latency even when the node has spare capacity.',
          'Monitor OOMKilled events and throttling.',
        ],
      },
      tags: ['kubernetes', 'requests', 'limits', 'oomkilled'],
    },
    {
      id: 'ic-probes',
      priority: 'must',
      title: { id: 'Bedakan liveness, readiness, dan startup probe', en: 'Distinguish liveness, readiness, and startup probes' },
      summary: {
        id: 'Readiness menentukan pod menerima trafik atau tidak. Liveness hanya mengecek proses macet. Startup probe memberi waktu untuk aplikasi yang lambat start.',
        en: 'Readiness decides whether a pod gets traffic. Liveness only checks for a stuck process. Startup probes give slow-starting apps time.',
      },
      why: {
        id: 'Kalau liveness probe ikut mengecek database, gangguan database sebentar membuat semua pod di-restart bersamaan, dan masalah kecil jadi outage total.',
        en: 'If the liveness probe checks the database, a brief database blip restarts every pod at once, turning a small issue into a full outage.',
      },
      how: {
        id: [
          'Liveness: cek ringan bahwa proses masih merespons, tanpa dependency.',
          'Readiness: boleh mengecek dependency penting, supaya pod yang belum siap tidak diberi trafik.',
        ],
        en: [
          'Liveness: a cheap check that the process responds, without dependencies.',
          "Readiness: may check critical dependencies so pods that aren't ready get no traffic.",
        ],
      },
      tags: ['liveness', 'readiness', 'health check', 'kubernetes'],
    },
    {
      id: 'ic-graceful-shutdown',
      priority: 'should',
      title: { id: 'Shutdown yang rapi', en: 'Graceful shutdown' },
      summary: {
        id: 'Saat menerima SIGTERM, aplikasi berhenti menerima request baru dan menyelesaikan yang sedang berjalan sebelum keluar.',
        en: 'On SIGTERM, the app stops accepting new requests and finishes in-flight ones before exiting.',
      },
      why: {
        id: 'Tanpa ini, setiap deploy atau scale-down memutus request yang sedang berjalan, dan user melihat error 502 secara acak.',
        en: 'Without it, every deploy or scale-down cuts in-flight requests, and users see random 502 errors.',
      },
      how: {
        id: [
          'Sesuaikan batas waktu dengan terminationGracePeriodSeconds (default 30 detik).',
          'Tambahkan jeda singkat di preStop supaya load balancer sempat berhenti mengirim trafik ke pod itu.',
        ],
        en: [
          'Match your timeout to terminationGracePeriodSeconds (default 30 seconds).',
          'Add a short preStop delay so the load balancer stops sending traffic to the pod first.',
        ],
      },
      example: {
        lang: 'ts',
        code: `process.on('SIGTERM', () => {
  // Berhenti terima koneksi baru, tunggu request yang sedang jalan selesai
  server.close(() => process.exit(0));
  // Jaga-jaga kalau ada request yang menggantung
  setTimeout(() => process.exit(1), 25_000).unref();
});`,
      },
      tags: ['sigterm', 'graceful shutdown', 'zero downtime', 'prestop'],
    },
    {
      id: 'ic-immutable',
      priority: 'nice',
      title: { id: 'Infrastruktur immutable dan environment yang mirip', en: 'Immutable infrastructure and similar environments' },
      summary: {
        id: 'Jangan patch server lewat SSH. Ganti dengan image baru, dan pakai modul yang sama untuk dev, staging, dan production.',
        en: "Don't patch servers over SSH. Replace them with new images, and use the same modules for dev, staging, and production.",
      },
      why: {
        id: 'Server yang di-patch manual lama-lama berbeda satu sama lain, dan bug yang hanya muncul di production jadi sulit direproduksi.',
        en: 'Manually patched servers drift apart over time, and production-only bugs become hard to reproduce.',
      },
      how: {
        id: ['Bedakan environment hanya lewat variabel (ukuran, jumlah replica), bukan kode yang berbeda.', 'Pertimbangkan environment preview per PR untuk perubahan besar.'],
        en: ['Differ environments only by variables (size, replica count), not different code.', 'Consider per-PR preview environments for big changes.'],
      },
      tags: ['immutable infrastructure', 'environment parity', 'modules', 'preview environments'],
    },
  ],
};

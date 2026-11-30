import type { Module } from '../types';

export const multiRegion: Module = {
  id: 'multi-region',
  code: 'MR',
  name: { id: 'Multi-region & Disaster Recovery', en: 'Multi-region & Disaster Recovery' },
  description: {
    id: 'Bertahan saat satu data center atau region mati, dan memulihkan sistem sesuai target yang sudah disepakati bisnis.',
    en: 'Surviving the loss of a data center or region, and recovering within targets agreed with the business.',
  },
  diagram: {
    title: { id: 'Spektrum strategi DR', en: 'The DR strategy spectrum' },
    rows: [
      [{ id: 'b', label: { id: 'Backup & restore', en: 'Backup & restore' }, sub: { id: 'murah, pulih jam–hari', en: 'cheap, recover in hours–days' }, tone: 'neutral' }],
      [{ id: 'p', label: { id: 'Pilot light', en: 'Pilot light' }, sub: { id: 'data direplikasi, server dimatikan', en: 'data replicated, servers off' }, tone: 'primary' }],
      [{ id: 'w', label: { id: 'Warm standby', en: 'Warm standby' }, sub: { id: 'versi kecil selalu jalan', en: 'small copy always running' }, tone: 'accent' }],
      [{ id: 'a', label: { id: 'Active-active', en: 'Active-active' }, sub: { id: 'mahal, pulih hampir instan', en: 'expensive, near-instant' }, tone: 'success' }],
    ],
    edges: [
      { from: 'b', to: 'p' },
      { from: 'p', to: 'w' },
      { from: 'w', to: 'a' },
    ],
    caption: {
      id: 'Makin ke bawah, RTO/RPO makin kecil tapi biaya dan kompleksitas makin besar.',
      en: 'Further down, RTO/RPO shrink while cost and complexity grow.',
    },
  },
  practices: [
    {
      id: 'mr-rto-rpo',
      priority: 'must',
      title: { id: 'Sepakati RTO dan RPO per layanan', en: 'Agree on RTO and RPO per service' },
      summary: {
        id: 'RTO: berapa lama layanan boleh mati. RPO: berapa banyak data (dalam menit) yang boleh hilang.',
        en: 'RTO: how long a service may be down. RPO: how much data (in minutes) may be lost.',
      },
      why: {
        id: 'Tanpa angka yang disepakati, tim bisa membangun DR yang terlalu mahal untuk layanan biasa, atau terlalu lemah untuk layanan pembayaran.',
        en: 'Without agreed numbers, teams build DR that is too expensive for ordinary services or too weak for payments.',
      },
      how: {
        id: [
          'Contoh: pembayaran RTO 15 menit / RPO 1 menit; laporan internal RTO 24 jam / RPO 24 jam.',
          'Pilih strategi DR dari target ini, bukan sebaliknya.',
        ],
        en: [
          'Example: payments RTO 15 min / RPO 1 min; internal reports RTO 24 h / RPO 24 h.',
          'Choose the DR strategy from these targets, not the other way around.',
        ],
      },
      scenario: {
        id: 'Sebuah fintech membangun active-active untuk semua 30 service, termasuk laporan internal yang hanya dibuka seminggu sekali, dan biaya infrastruktur naik 2,5 kali. Sementara itu layanan transfer, yang paling kritis, ternyata punya replikasi dengan lag 20 menit, jauh dari kebutuhan bisnis. Menyepakati RTO/RPO per layanan memindahkan anggaran ke layanan yang benar-benar membutuhkannya.',
        en: 'A fintech built active-active for all 30 services, including internal reports opened once a week, and infrastructure costs rose 2.5 times. Meanwhile the transfer service, the most critical one, turned out to have 20 minutes of replication lag, far from what the business needed. Agreeing on RTO/RPO per service moves the budget to the services that truly need it.',
      },
      references: [
        { label: 'AWS Whitepaper — Disaster Recovery of Workloads on AWS: Business continuity plan (RTO and RPO)', url: 'https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/business-continuity-plan-bcp.html' },
        { label: 'NIST SP 800-34 Rev. 1 — Contingency Planning Guide for Federal Information Systems', url: 'https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final' },
      ],
      tags: ['rto', 'rpo', 'disaster recovery', 'business continuity'],
    },
    {
      id: 'mr-strategy',
      priority: 'should',
      title: { id: 'Pilih strategi DR sesuai target', en: 'Pick a DR strategy that fits the targets' },
      summary: {
        id: 'Backup & restore, pilot light, warm standby, atau active-active, masing-masing dengan biaya dan waktu pulih yang berbeda.',
        en: 'Backup & restore, pilot light, warm standby, or active-active, each with different cost and recovery time.',
      },
      why: {
        id: 'Active-active untuk semua layanan jarang sepadan biayanya, sedangkan backup saja tidak cukup untuk layanan yang tidak boleh mati lama.',
        en: "Active-active everywhere is rarely worth the cost, while backups alone aren't enough for services that can't be down for long.",
      },
      how: {
        id: ['Kelompokkan layanan berdasarkan tingkat kritis, lalu tetapkan strategi per kelompok.', 'Simpan infrastruktur sebagai kode supaya region cadangan bisa dibangun cepat.'],
        en: ['Group services by criticality and assign a strategy per tier.', 'Keep infrastructure as code so the standby region can be built quickly.'],
      },
      scenario: {
        id: 'Sebuah aplikasi e-commerce hanya punya backup harian untuk semua sistem, termasuk checkout. Saat region utama gangguan, membangun ulang semuanya dari backup butuh 14 jam, padahal checkout ditargetkan pulih dalam 1 jam. Warm standby untuk checkout dan backup & restore untuk sistem internal memenuhi target dengan biaya yang masih masuk akal.',
        en: 'An e-commerce app had only daily backups for every system, checkout included. When the primary region failed, rebuilding everything from backups took 14 hours, while checkout was supposed to recover within 1 hour. Warm standby for checkout and backup & restore for internal systems meets the targets at a reasonable cost.',
      },
      references: [
        { label: 'AWS Whitepaper — Disaster recovery options in the cloud', url: 'https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html' },
      ],
      tags: ['pilot light', 'warm standby', 'active-active', 'dr strategy'],
    },
    {
      id: 'mr-replication',
      priority: 'should',
      title: { id: 'Pahami konsekuensi replikasi lintas region', en: 'Understand cross-region replication trade-offs' },
      summary: {
        id: 'Replikasi async cepat tapi bisa kehilangan data saat failover; replikasi sync aman tapi menambah latency setiap tulis.',
        en: 'Async replication is fast but can lose data on failover; sync replication is safe but adds latency to every write.',
      },
      why: {
        id: 'Jarak antar region menambah puluhan sampai ratusan milidetik. Pilihan yang salah membuat aplikasi lambat atau RPO tidak tercapai.',
        en: 'Distance between regions adds tens to hundreds of milliseconds. The wrong choice makes the app slow or misses the RPO.',
      },
      how: {
        id: [
          'Pantau replication lag dan alert kalau melewati RPO.',
          'Untuk active-active, tentukan cara menyelesaikan konflik tulis (misalnya satu region pemilik per tenant).',
        ],
        en: [
          'Monitor replication lag and alert when it exceeds the RPO.',
          'For active-active, decide how write conflicts are resolved (e.g. one home region per tenant).',
        ],
      },
      scenario: {
        id: 'Database pembayaran direplikasi secara async ke region cadangan, dan saat beban puncak lag-nya mencapai 3 menit tanpa ada yang memantau. Ketika failover terjadi, transaksi 3 menit terakhir hilang, padahal RPO yang disepakati 1 menit. Alert pada replication lag akan memberi peringatan jauh sebelum janji RPO terlanggar.',
        en: 'A payments database was replicated asynchronously to a standby region, and at peak load its lag reached 3 minutes without anyone watching. When failover happened, the last 3 minutes of transactions were lost, although the agreed RPO was 1 minute. An alert on replication lag would have warned the team long before the RPO promise was broken.',
      },
      references: [
        { label: 'PostgreSQL — Log-Shipping Standby Servers (synchronous replication)', url: 'https://www.postgresql.org/docs/current/warm-standby.html' },
        { label: 'AWS — Using Amazon Aurora Global Database', url: 'https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html' },
      ],
      tags: ['replication', 'latency', 'consistency', 'conflict resolution'],
    },
    {
      id: 'mr-failover-drill',
      priority: 'must',
      title: { id: 'Latih failover secara rutin', en: 'Rehearse failover regularly' },
      summary: {
        id: 'Jalankan simulasi pindah region terjadwal, ukur waktunya, dan perbaiki runbook-nya.',
        en: 'Run scheduled region-failover drills, time them, and improve the runbook.',
      },
      why: {
        id: 'Rencana DR yang tidak pernah diuji hampir selalu gagal saat dibutuhkan: DNS TTL terlalu lama, secret tidak ada di region cadangan, atau kapasitas kurang.',
        en: "Untested DR plans almost always fail when needed: DNS TTLs too long, secrets missing in the standby region, or not enough capacity.",
      },
      how: {
        id: [
          'Minimal sekali atau dua kali setahun, dan setelah perubahan arsitektur besar.',
          'Bandingkan waktu pulih aktual dengan RTO, lalu catat perbaikannya.',
          'Turunkan TTL DNS untuk endpoint yang bisa dialihkan.',
        ],
        en: [
          'At least once or twice a year, and after major architecture changes.',
          'Compare actual recovery time with the RTO and record fixes.',
          'Lower DNS TTLs for endpoints that may fail over.',
        ],
      },
      diagram: {
        title: { id: 'Failover region', en: 'Region failover' },
        rows: [
          [{ id: 'det', label: { id: 'Deteksi region utama gagal', en: 'Detect primary region failure' }, tone: 'danger' }],
          [{ id: 'dec', label: { id: 'Putuskan failover', en: 'Decide to fail over' }, sub: { id: 'manusia atau otomatis', en: 'human or automated' }, tone: 'warning' }],
          [{ id: 'promote', label: { id: 'Promosikan DB cadangan', en: 'Promote standby DB' }, tone: 'primary' }],
          [{ id: 'dns', label: { id: 'Alihkan DNS / trafik', en: 'Switch DNS / traffic' }, tone: 'accent' }],
          [{ id: 'verify', label: { id: 'Verifikasi + komunikasikan', en: 'Verify + communicate' }, tone: 'success' }],
        ],
        edges: [
          { from: 'det', to: 'dec' },
          { from: 'dec', to: 'promote' },
          { from: 'promote', to: 'dns' },
          { from: 'dns', to: 'verify' },
        ],
      },
      scenario: {
        id: 'Sebuah perusahaan logistik punya dokumen DR yang tidak pernah diuji. Saat region utama benar-benar mati, failover gagal karena TTL DNS 24 jam, secret database tidak ada di region cadangan, dan kuota instance hanya cukup untuk 30% beban, sehingga pemulihan butuh 9 jam, bukan 1 jam. Latihan failover setahun sekali akan menemukan ketiga masalah itu lebih awal.',
        en: 'A logistics company had a DR document that had never been tested. When the primary region really went down, failover failed because the DNS TTL was 24 hours, database secrets were missing in the standby region, and instance quotas covered only 30% of the load, so recovery took 9 hours instead of 1. A yearly failover drill would have exposed all three problems early.',
      },
      references: [
        { label: 'AWS Well-Architected — REL13-BP03 Test disaster recovery implementation to validate the implementation', url: 'https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_dr_tested.html' },
      ],
      tags: ['failover', 'game day', 'dr drill', 'dns ttl'],
    },
    {
      id: 'mr-data-residency',
      priority: 'should',
      title: { id: 'Patuhi aturan lokasi data', en: 'Respect data residency rules' },
      summary: {
        id: 'Pastikan data (termasuk backup dan replika) disimpan di lokasi yang diizinkan regulasi dan kontrak.',
        en: 'Make sure data, including backups and replicas, lives only where regulations and contracts allow.',
      },
      why: {
        id: 'Beberapa sektor (misalnya keuangan dan pemerintahan) punya aturan ketat soal lokasi data. Replikasi DR ke region lain bisa melanggarnya tanpa disadari.',
        en: 'Some sectors (such as finance and government) have strict rules on data location. DR replication to another region can break them unnoticed.',
      },
      how: {
        id: ['Petakan aturan yang berlaku per jenis data dan per pelanggan.', 'Pilih region cadangan yang tetap memenuhi aturan tersebut.'],
        en: ['Map the rules that apply per data type and per customer.', 'Choose standby regions that still satisfy those rules.'],
      },
      scenario: {
        id: 'Sebuah aplikasi pembayaran di Indonesia menyiapkan DR dengan mereplikasi database ke region Singapura karena lebih murah. Saat audit, ternyata kontrak dengan beberapa klien bank mensyaratkan data nasabah tetap di Indonesia, sehingga tim harus memindahkan seluruh replika dan backup dalam tenggat yang ketat. Memetakan aturan lokasi data sejak awal akan mengarahkan pilihan ke region cadangan yang sesuai.',
        en: 'An Indonesian payment app set up DR by replicating its database to a Singapore region because it was cheaper. During an audit it turned out that contracts with several bank clients required customer data to stay in Indonesia, so the team had to move every replica and backup under a tight deadline. Mapping data location rules up front would have pointed to a compliant standby region.',
      },
      references: [
        { label: 'Google Cloud — Data residency', url: 'https://cloud.google.com/security/compliance/data-residency' },
        { label: 'Microsoft Azure — Data residency', url: 'https://azure.microsoft.com/en-us/explore/global-infrastructure/data-residency' },
      ],
      tags: ['data residency', 'compliance', 'sovereignty', 'region'],
    },
    {
      id: 'mr-dependencies',
      priority: 'nice',
      title: { id: 'Cek dependency yang hanya ada di satu region', en: 'Check single-region dependencies' },
      summary: {
        id: 'Pastikan layanan pendukung (secret manager, container registry, layanan pihak ketiga) juga tersedia saat region utama mati.',
        en: 'Make sure supporting services (secret manager, container registry, third parties) are still reachable when the primary region is down.',
      },
      why: {
        id: 'Banyak failover gagal bukan karena aplikasinya, tapi karena image container atau secret hanya tersimpan di region yang sedang mati.',
        en: 'Many failovers fail not because of the app, but because container images or secrets live only in the region that is down.',
      },
      how: {
        id: ['Replikasi registry, secret, dan konfigurasi ke region cadangan.', 'Daftar semua dependency eksternal dan region-nya.'],
        en: ['Replicate registries, secrets, and configuration to the standby region.', 'List every external dependency and its region.'],
      },
      scenario: {
        id: 'Saat latihan failover, cluster di region cadangan siap dalam 10 menit, tapi semua pod gagal start dengan error ImagePullBackOff. Image container dan secret ternyata hanya tersimpan di registry dan secret manager milik region utama, yang dalam skenario itu dianggap mati. Replikasi registry dan secret ke region cadangan membuat failover benar-benar bisa berjalan.',
        en: 'During a failover drill, the cluster in the standby region was ready in 10 minutes, but every pod failed to start with ImagePullBackOff. Container images and secrets turned out to live only in the primary region\'s registry and secret manager, which the scenario treated as down. Replicating the registry and secrets to the standby region makes failover actually work.',
      },
      references: [
        { label: 'AWS — Private image replication in Amazon ECR', url: 'https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication.html' },
        { label: 'AWS — Replicate AWS Secrets Manager secrets across Regions', url: 'https://docs.aws.amazon.com/secretsmanager/latest/userguide/create-manage-multi-region-secrets.html' },
      ],
      tags: ['dependencies', 'registry', 'secrets', 'single point of failure'],
    },
  ],
};

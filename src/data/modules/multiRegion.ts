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
      tags: ['dependencies', 'registry', 'secrets', 'single point of failure'],
    },
  ],
};

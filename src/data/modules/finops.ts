import type { Module } from '../types';

export const finops: Module = {
  id: 'finops',
  code: 'FO',
  name: { id: 'Cost Efficiency (FinOps)', en: 'Cost Efficiency (FinOps)' },
  description: {
    id: 'Menjaga biaya cloud tetap terlihat, terkendali, dan sebanding dengan nilai yang dihasilkan.',
    en: 'Keeping cloud cost visible, under control, and proportional to the value it delivers.',
  },
  diagram: {
    title: { id: 'Siklus FinOps', en: 'The FinOps cycle' },
    rows: [
      [{ id: 'inform', label: { id: 'Inform', en: 'Inform' }, sub: { id: 'biaya terlihat per tim/fitur', en: 'cost visible per team/feature' }, tone: 'primary' }],
      [{ id: 'optimize', label: { id: 'Optimize', en: 'Optimize' }, sub: { id: 'right-size, hapus sisa, diskon', en: 'right-size, clean up, discounts' }, tone: 'accent' }],
      [{ id: 'operate', label: { id: 'Operate', en: 'Operate' }, sub: { id: 'budget, alert, review rutin', en: 'budgets, alerts, regular review' }, tone: 'success' }],
    ],
    edges: [
      { from: 'inform', to: 'optimize' },
      { from: 'optimize', to: 'operate' },
      { from: 'operate', to: 'inform', label: { id: 'ulangi', en: 'repeat' } },
    ],
  },
  practices: [
    {
      id: 'fo-tagging',
      priority: 'must',
      title: { id: 'Tag semua resource', en: 'Tag every resource' },
      summary: {
        id: 'Setiap resource cloud diberi tag tim, service, dan environment supaya biaya bisa dipecah.',
        en: 'Every cloud resource carries team, service, and environment tags so costs can be broken down.',
      },
      why: {
        id: 'Tagihan cloud tanpa tag hanya berupa satu angka besar. Tidak ada yang tahu siapa yang harus berhemat.',
        en: "An untagged cloud bill is just one big number. Nobody knows who should cut back.",
      },
      how: {
        id: ['Wajibkan tag lewat policy (misalnya AWS SCP, Azure Policy) atau cek di Terraform.', 'Laporkan persentase biaya yang belum ber-tag dan targetkan mendekati 0%.'],
        en: ['Enforce tags through policy (e.g. AWS SCPs, Azure Policy) or Terraform checks.', 'Report the share of untagged spend and drive it toward 0%.'],
      },
      tags: ['tagging', 'cost allocation', 'showback'],
    },
    {
      id: 'fo-budget-alerts',
      priority: 'must',
      title: { id: 'Budget dan alert anomali biaya', en: 'Budgets and cost anomaly alerts' },
      summary: {
        id: 'Pasang anggaran per akun/tim dan alert untuk lonjakan biaya yang tidak wajar.',
        en: 'Set budgets per account/team and alerts for unusual cost spikes.',
      },
      why: {
        id: 'Bug loop, log yang membludak, atau key yang bocor bisa menghabiskan jutaan rupiah dalam semalam. Tagihan akhir bulan terlambat untuk mencegahnya.',
        en: 'A looping bug, exploding logs, or a leaked key can burn thousands of dollars overnight. The month-end bill is too late.',
      },
      how: {
        id: ['Alert di 50%, 80%, dan 100% anggaran.', 'Aktifkan deteksi anomali bawaan provider cloud.'],
        en: ['Alert at 50%, 80%, and 100% of budget.', "Turn on your cloud provider's anomaly detection."],
      },
      tags: ['budget', 'anomaly detection', 'alert'],
    },
    {
      id: 'fo-right-sizing',
      priority: 'should',
      title: { id: 'Right-sizing berdasarkan pemakaian nyata', en: 'Right-size from real usage' },
      summary: {
        id: 'Sesuaikan ukuran instance, database, dan request/limit container dengan pemakaian aktual.',
        en: 'Match instance, database, and container request/limit sizes to actual usage.',
      },
      why: {
        id: 'Banyak resource disiapkan "untuk jaga-jaga" lalu terpakai hanya 10–20%.',
        en: 'Many resources are provisioned "just in case" and then run at 10–20% utilization.',
      },
      how: {
        id: ['Tinjau utilisasi CPU/memori p95 selama beberapa minggu sebelum mengubah ukuran.', 'Pakai autoscaling daripada ukuran besar yang tetap.'],
        en: ['Review p95 CPU/memory over a few weeks before resizing.', 'Prefer autoscaling over large fixed sizes.'],
      },
      tags: ['right-sizing', 'utilization', 'autoscaling'],
    },
    {
      id: 'fo-cleanup',
      priority: 'should',
      title: { id: 'Bersihkan resource yang terlupa', en: 'Clean up forgotten resources' },
      summary: {
        id: 'Hapus environment preview, snapshot lama, disk yang tidak terpasang, dan IP yang tidak dipakai.',
        en: 'Delete preview environments, old snapshots, unattached disks, and unused IPs.',
      },
      why: {
        id: 'Resource "yatim" terus ditagih setiap bulan walaupun tidak ada yang memakainya.',
        en: 'Orphaned resources keep getting billed every month even though nobody uses them.',
      },
      how: {
        id: ['Beri TTL otomatis untuk environment sementara.', 'Matikan environment non-production di luar jam kerja kalau memungkinkan.'],
        en: ['Give temporary environments an automatic TTL.', 'Shut down non-production environments outside working hours where possible.'],
      },
      tags: ['cleanup', 'orphaned resources', 'non-production', 'ttl'],
    },
    {
      id: 'fo-hidden-costs',
      priority: 'should',
      title: { id: 'Waspadai biaya tersembunyi', en: 'Watch for hidden costs' },
      summary: {
        id: 'Biaya egress, NAT gateway, log/metrik, dan request API sering lebih besar dari perkiraan.',
        en: 'Egress, NAT gateways, logs/metrics, and API request charges are often bigger than expected.',
      },
      why: {
        id: 'Desain yang terlihat murah di atas kertas bisa mahal karena data terus berpindah antar zona/region atau log yang terlalu verbose.',
        en: 'A design that looks cheap on paper can be expensive because data keeps moving across zones/regions, or logs are too verbose.',
      },
      how: {
        id: [
          'Perkirakan biaya transfer data saat desain, bukan setelah tagihan datang.',
          'Atur retensi dan sampling log/metrik.',
          'Pakai VPC endpoint untuk akses storage agar tidak lewat NAT.',
        ],
        en: [
          'Estimate data transfer cost at design time, not after the bill arrives.',
          'Set retention and sampling for logs/metrics.',
          'Use VPC endpoints for storage access so it does not go through NAT.',
        ],
      },
      tags: ['egress', 'nat gateway', 'logging cost', 'data transfer'],
    },
    {
      id: 'fo-commitments',
      priority: 'nice',
      title: { id: 'Manfaatkan diskon komitmen dan spot', en: 'Use commitment discounts and spot' },
      summary: {
        id: 'Beban yang stabil memakai reserved/savings plan; beban yang bisa dihentikan memakai spot/preemptible.',
        en: 'Stable workloads use reserved/savings plans; interruptible workloads use spot/preemptible.',
      },
      why: {
        id: 'Harga on-demand jauh lebih mahal untuk beban yang berjalan 24 jam sepanjang tahun.',
        en: 'On-demand pricing is far more expensive for workloads that run 24/7 all year.',
      },
      how: {
        id: ['Komit hanya untuk baseline pemakaian yang sudah terbukti stabil.', 'Pakai spot untuk worker batch, CI runner, dan job yang bisa diulang.'],
        en: ['Commit only to baseline usage that has proven stable.', 'Use spot for batch workers, CI runners, and retryable jobs.'],
      },
      tags: ['reserved instances', 'savings plan', 'spot', 'discount'],
    },
    {
      id: 'fo-unit-cost',
      priority: 'nice',
      title: { id: 'Ukur biaya per unit bisnis', en: 'Measure cost per business unit' },
      summary: {
        id: 'Hitung biaya per user aktif, per transaksi, atau per tenant, bukan hanya total tagihan.',
        en: 'Track cost per active user, per transaction, or per tenant, not just the total bill.',
      },
      why: {
        id: 'Tagihan naik bisa sehat (bisnis tumbuh) atau tidak (efisiensi turun). Biaya per unit yang membedakan keduanya.',
        en: 'A rising bill can be healthy (growth) or not (falling efficiency). Unit cost tells them apart.',
      },
      how: {
        id: ['Gabungkan data biaya dengan metrik bisnis di dashboard.', 'Masukkan estimasi biaya dalam review desain fitur besar.'],
        en: ['Combine cost data with business metrics on a dashboard.', 'Include cost estimates in design reviews for big features.'],
      },
      references: [{ label: 'FinOps Foundation — FinOps Framework', url: 'https://www.finops.org/framework/' }],
      tags: ['unit economics', 'cost per user', 'design review'],
    },
  ],
};

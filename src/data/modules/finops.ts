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
      scenario: {
        id: 'Tagihan cloud sebuah startup naik dari Rp150 juta ke Rp240 juta dalam 3 bulan, dan rapat untuk mencari penyebabnya berakhir saling tunjuk antar tim. Karena 45% resource tidak punya tag, tidak ada yang bisa membuktikan service mana yang tumbuh. Setelah tag tim dan service diwajibkan lewat policy, kenaikan itu ternyata berasal dari satu cluster analytics.',
        en: 'A startup\'s cloud bill rose from IDR 150 million to IDR 240 million in 3 months, and the meeting to find out why ended with teams pointing at each other. Because 45% of resources had no tags, nobody could prove which service had grown. Once team and service tags were enforced by policy, the increase turned out to come from a single analytics cluster.',
      },
      references: [
        { label: 'AWS Whitepaper — Best Practices for Tagging AWS Resources', url: 'https://docs.aws.amazon.com/whitepapers/latest/tagging-best-practices/tagging-best-practices.html' },
        { label: 'FinOps Foundation — Allocation capability', url: 'https://www.finops.org/framework/capabilities/allocation/' },
      ],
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
      scenario: {
        id: 'Sebuah Lambda yang memicu dirinya sendiri lewat event S3 berjalan dalam loop sepanjang akhir pekan. Tim baru tahu hari Senin saat tagihan sementara sudah Rp85 juta, padahal biaya normalnya Rp3 juta per bulan. Alert anomali biaya akan mengirim peringatan dalam hitungan jam, bukan hari.',
        en: 'A Lambda that triggered itself through S3 events ran in a loop all weekend. The team only found out on Monday, when the running bill was already IDR 85 million against a normal IDR 3 million per month. A cost anomaly alert would have fired within hours, not days.',
      },
      references: [
        { label: 'AWS — Managing your costs with AWS Budgets', url: 'https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html' },
        { label: 'AWS — Detecting unusual spend with AWS Cost Anomaly Detection', url: 'https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html' },
      ],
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
      scenario: {
        id: 'Tim aplikasi HR memakai database 16 vCPU "karena takut lambat saat periode payroll". Data p95 selama 6 minggu menunjukkan CPU tidak pernah melewati 18%, bahkan di tanggal gajian. Turun ke 8 vCPU menghemat sekitar setengah biaya database tanpa perubahan performa yang terasa.',
        en: 'An HR app team ran a 16 vCPU database "in case payroll week gets slow". Six weeks of p95 data showed CPU never above 18%, even on payday. Dropping to 8 vCPU saved roughly half the database cost with no noticeable performance change.',
      },
      references: [
        { label: 'AWS Well-Architected — Cost Optimization Pillar', url: 'https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html' },
        { label: 'Kubernetes — Resource Management for Pods and Containers', url: 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/' },
      ],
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
      scenario: {
        id: 'Setiap pull request di sebuah tim membuat environment preview lengkap dengan database kecil. Setahun kemudian ada 210 environment preview yang masih hidup dari PR yang sudah lama di-merge, ditambah 3 TB snapshot lama. TTL otomatis 3 hari untuk environment preview menghentikan biaya yang menumpuk diam-diam ini.',
        en: 'Every pull request on one team spun up a full preview environment with a small database. A year later, 210 preview environments were still alive from long-merged PRs, plus 3 TB of old snapshots. An automatic 3-day TTL for preview environments stops this silent cost build-up.',
      },
      references: [
        { label: 'AWS Well-Architected — Cost Optimization Pillar', url: 'https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html' },
      ],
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
      scenario: {
        id: 'Service pemrosesan gambar di private subnet mengunduh dan meng-upload 50 TB per bulan ke S3 lewat NAT gateway. Biaya pemrosesan data NAT ternyata lebih besar dari biaya server-nya sendiri. Memasang VPC gateway endpoint untuk S3 menghapus biaya itu, karena gateway endpoint S3 tidak dikenai biaya tambahan.',
        en: 'An image-processing service in a private subnet downloaded and uploaded 50 TB a month to S3 through a NAT gateway. The NAT data processing charges turned out to exceed the cost of the servers themselves. Adding an S3 VPC gateway endpoint removed that cost, since S3 gateway endpoints carry no additional charge.',
      },
      references: [
        { label: 'AWS — Gateway endpoints (Amazon VPC)', url: 'https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html' },
        { label: 'AWS — Amazon VPC pricing (NAT gateway)', url: 'https://aws.amazon.com/vpc/pricing/' },
      ],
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
      scenario: {
        id: 'Sebuah fintech menjalankan 40 server API on-demand 24 jam sepanjang tahun, dengan pemakaian yang stabil selama 18 bulan terakhir. Dengan savings plan untuk baseline 30 server dan spot untuk worker batch malam, biaya compute turun puluhan persen tanpa mengubah satu baris kode pun. Sisa 10 server tetap on-demand untuk menampung lonjakan.',
        en: 'A fintech ran 40 on-demand API servers 24/7 all year, with usage stable for the past 18 months. Using a savings plan for a 30-server baseline and spot for nightly batch workers cut compute cost by tens of percent without changing a line of code. The remaining 10 servers stayed on-demand to absorb spikes.',
      },
      references: [
        { label: 'AWS — What are Savings Plans?', url: 'https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html' },
        { label: 'AWS — Amazon EC2 Spot Instances', url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-spot-instances.html' },
      ],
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
      scenario: {
        id: 'Tagihan cloud sebuah aplikasi kasir naik 40% dalam setahun dan direksi meminta pemotongan biaya. Ternyata jumlah transaksi naik 80%, sehingga biaya per transaksi justru turun dari Rp12 ke Rp9. Tanpa metrik biaya per unit, tim bisa saja memangkas kapasitas yang sebenarnya dibutuhkan untuk pertumbuhan.',
        en: 'A point-of-sale app\'s cloud bill rose 40% in a year and the board asked for cost cuts. In fact transactions had grown 80%, so cost per transaction had dropped from IDR 12 to IDR 9. Without a unit cost metric, the team might have cut capacity that growth actually needed.',
      },
      references: [
        { label: 'FinOps Foundation — FinOps Framework', url: 'https://www.finops.org/framework/' },
        { label: 'FinOps Foundation — Unit Economics capability', url: 'https://www.finops.org/framework/capabilities/unit-economics/' },
      ],
      tags: ['unit economics', 'cost per user', 'design review'],
    },
  ],
};

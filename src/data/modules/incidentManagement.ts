import type { Module } from '../types';

export const incidentManagement: Module = {
  id: 'incident-management',
  code: 'IM',
  name: { id: 'Incident Management & On-call', en: 'Incident Management & On-call' },
  description: {
    id: 'Menangani gangguan production dengan tenang dan terstruktur: siapa melakukan apa, bagaimana berkomunikasi, dan bagaimana belajar darinya.',
    en: 'Handling production incidents calmly and in a structured way: who does what, how to communicate, and how to learn from them.',
  },
  diagram: {
    title: { id: 'Siklus hidup insiden', en: 'Incident lifecycle' },
    rows: [
      [{ id: 'det', label: { id: 'Deteksi', en: 'Detect' }, sub: { id: 'alert / laporan user', en: 'alert / user report' }, tone: 'warning' }],
      [{ id: 'tri', label: { id: 'Triase', en: 'Triage' }, sub: { id: 'tentukan severity', en: 'set severity' }, tone: 'accent' }],
      [{ id: 'mit', label: { id: 'Mitigasi', en: 'Mitigate' }, sub: { id: 'pulihkan dulu, cari akar nanti', en: 'restore first, root cause later' }, tone: 'primary' }],
      [{ id: 'res', label: { id: 'Selesai', en: 'Resolve' }, sub: { id: 'umumkan ke user', en: 'announce to users' }, tone: 'success' }],
      [{ id: 'pm', label: { id: 'Postmortem', en: 'Postmortem' }, sub: { id: 'action item dilacak', en: 'action items tracked' }, tone: 'neutral' }],
    ],
    edges: [
      { from: 'det', to: 'tri' },
      { from: 'tri', to: 'mit' },
      { from: 'mit', to: 'res' },
      { from: 'res', to: 'pm' },
    ],
  },
  practices: [
    {
      id: 'im-severity-levels',
      priority: 'must',
      title: { id: 'Definisikan level severity', en: 'Define severity levels' },
      summary: {
        id: 'Tetapkan kriteria SEV1–SEV3 yang jelas, beserta siapa yang dilibatkan dan seberapa cepat harus direspons.',
        en: 'Set clear SEV1–SEV3 criteria, with who gets involved and how fast they must respond.',
      },
      why: {
        id: 'Tanpa kriteria, semua insiden diperlakukan darurat (tim kelelahan) atau sebaliknya insiden besar terlambat ditangani.',
        en: 'Without criteria, every incident is treated as an emergency (burning out the team), or big ones get handled too late.',
      },
      how: {
        id: [
          'Contoh SEV1: layanan utama mati atau ada kebocoran data, respons dalam 15 menit, libatkan pimpinan.',
          'Contoh SEV3: fitur minor terganggu, ditangani di jam kerja.',
          'Kalau ragu, pilih severity lebih tinggi lalu turunkan.',
        ],
        en: [
          'Example SEV1: core service down or a data leak; respond within 15 minutes and involve leadership.',
          'Example SEV3: a minor feature degraded; handled during working hours.',
          'When unsure, pick the higher severity and downgrade later.',
        ],
      },
      scenario: {
        id: 'Di sebuah fintech, gagal login total dan ikon yang salah warna sama-sama dilaporkan sebagai "urgent" dan sama-sama membangunkan on-call jam 2 pagi. Tim jadi kebal terhadap kata "urgent", sehingga saat transfer antarbank benar-benar gagal, respons baru dimulai 50 menit kemudian. Kriteria SEV yang jelas membuat insiden besar langsung dikenali dan masalah kecil menunggu jam kerja.',
        en: 'At a fintech, a total login failure and a wrongly colored icon were both reported as "urgent" and both woke on-call at 2 a.m. The team grew numb to "urgent", so when interbank transfers really failed, the response only started 50 minutes later. Clear SEV criteria make big incidents recognizable instantly and let small issues wait for working hours.',
      },
      references: [
        { label: 'PagerDuty Incident Response — Severity Levels', url: 'https://response.pagerduty.com/before/severity_levels/' },
        { label: 'Atlassian — Understanding incident severity levels', url: 'https://www.atlassian.com/incident-management/kpis/severity-levels' },
      ],
      tags: ['severity', 'sev1', 'triage', 'escalation'],
    },
    {
      id: 'im-roles',
      priority: 'should',
      title: { id: 'Bagi peran saat insiden', en: 'Assign roles during incidents' },
      summary: {
        id: 'Pisahkan incident commander, pemegang komunikasi, dan engineer yang memperbaiki.',
        en: 'Separate the incident commander, the communications lead, and the engineers fixing it.',
      },
      why: {
        id: 'Saat semua orang memperbaiki sekaligus berkomunikasi, tidak ada yang melihat gambaran besar dan stakeholder tidak mendapat kabar.',
        en: 'When everyone fixes and communicates at once, nobody sees the big picture and stakeholders hear nothing.',
      },
      how: {
        id: [
          'Incident commander memimpin keputusan, bukan harus yang paling senior.',
          'Pakai satu channel khusus per insiden dan catat linimasa di sana.',
        ],
        en: [
          'The incident commander leads decisions; it does not have to be the most senior person.',
          'Use one dedicated channel per incident and keep the timeline there.',
        ],
      },
      scenario: {
        id: 'Saat database utama toko online penuh, 8 engineer masuk ke satu call dan semuanya mencoba perbaikan berbeda secara bersamaan, termasuk dua orang yang me-restart service yang sama. Sementara itu tim CS dan direksi tidak mendapat kabar selama 1 jam. Incident commander yang mengatur siapa mengerjakan apa, ditambah satu orang khusus komunikasi, menghindari kekacauan seperti ini.',
        en: 'When an online store\'s main database filled up, 8 engineers joined one call and all tried different fixes at once, including two people restarting the same service. Meanwhile customer service and executives heard nothing for an hour. An incident commander who assigns who does what, plus a dedicated communications person, avoids this kind of chaos.',
      },
      references: [
        { label: 'Google SRE Book — Managing Incidents', url: 'https://sre.google/sre-book/managing-incidents/' },
        { label: 'PagerDuty Incident Response — Different Roles', url: 'https://response.pagerduty.com/before/different_roles/' },
      ],
      tags: ['incident commander', 'roles', 'communication'],
    },
    {
      id: 'im-mitigate-first',
      priority: 'must',
      title: { id: 'Pulihkan dulu, cari akar masalah kemudian', en: 'Mitigate first, find root cause later' },
      summary: {
        id: 'Prioritaskan langkah tercepat yang mengembalikan layanan: rollback, matikan feature flag, atau tambah kapasitas.',
        en: 'Prioritize the fastest way to restore service: rollback, flip a feature flag, or add capacity.',
      },
      why: {
        id: 'Setiap menit layanan mati merugikan user. Investigasi mendalam bisa dilakukan setelah layanan kembali normal.',
        en: 'Every minute of downtime hurts users. Deep investigation can happen once service is back to normal.',
      },
      how: {
        id: ['Siapkan "tombol darurat": rollback satu klik, kill switch fitur, mode baca-saja.', 'Simpan bukti (log, metrik, dump) sebelum ada yang terhapus.'],
        en: ['Prepare "big red buttons": one-click rollback, feature kill switches, read-only mode.', 'Preserve evidence (logs, metrics, dumps) before it disappears.'],
      },
      scenario: {
        id: 'Setelah rilis jam 10.00, aplikasi pemesanan makanan mulai gagal di halaman pembayaran. Tim menghabiskan 70 menit membaca kode untuk mencari bug-nya, padahal rollback ke versi sebelumnya hanya butuh 4 menit dan bug bisa dicari setelahnya. Dengan prinsip pulihkan dulu, gangguan berhenti di menit ke-10, bukan menit ke-80.',
        en: 'After a 10:00 release, a food ordering app started failing on the payment page. The team spent 70 minutes reading code to find the bug, although rolling back to the previous version took only 4 minutes and the bug could be hunted afterwards. With a mitigate-first mindset, the outage would have ended at minute 10, not minute 80.',
      },
      references: [
        { label: 'Google SRE Workbook — Incident Response', url: 'https://sre.google/workbook/incident-response/' },
        { label: 'Google SRE Book — Managing Incidents', url: 'https://sre.google/sre-book/managing-incidents/' },
      ],
      tags: ['mitigation', 'rollback', 'kill switch', 'mttr'],
    },
    {
      id: 'im-runbooks',
      priority: 'should',
      title: { id: 'Runbook untuk setiap alert', en: 'A runbook for every alert' },
      summary: {
        id: 'Setiap alert menautkan dokumen singkat: artinya apa, cara cek, dan langkah perbaikan.',
        en: 'Every alert links a short doc: what it means, how to check, and how to fix it.',
      },
      why: {
        id: 'Engineer on-call jam 3 pagi tidak selalu mengenal service yang bermasalah. Runbook memangkas waktu pulih secara drastis.',
        en: "The on-call engineer at 3 a.m. may not know the failing service. Runbooks cut recovery time dramatically.",
      },
      how: {
        id: ['Perbarui runbook setelah setiap insiden.', 'Langkah yang sering diulang sebaiknya diotomatisasi.'],
        en: ['Update runbooks after every incident.', 'Automate steps that are repeated often.'],
      },
      scenario: {
        id: 'Alert "queue depth tinggi" berbunyi jam 3 pagi, dan engineer on-call yang baru 2 bulan bergabung tidak tahu queue itu milik service apa. Dia butuh 45 menit menelepon orang lain sebelum tahu bahwa solusinya hanya menambah jumlah worker. Runbook yang ditautkan di alert berisi langkah itu, sehingga perbaikan selesai dalam 5 menit.',
        en: 'A "high queue depth" alert fired at 3 a.m., and the on-call engineer, two months into the job, did not know which service owned the queue. It took 45 minutes of phone calls to learn the fix was simply adding workers. A runbook linked in the alert would have listed that step and the fix would have taken 5 minutes.',
      },
      references: [
        { label: 'Google SRE Book — Being On-Call', url: 'https://sre.google/sre-book/being-on-call/' },
        { label: 'Google SRE Book — Monitoring Distributed Systems', url: 'https://sre.google/sre-book/monitoring-distributed-systems/' },
      ],
      tags: ['runbook', 'on-call', 'alerting', 'automation'],
    },
    {
      id: 'im-status-communication',
      priority: 'should',
      title: { id: 'Komunikasi status yang jujur dan rutin', en: 'Honest, regular status communication' },
      summary: {
        id: 'Umumkan gangguan di status page, beri update berkala walaupun belum ada kabar baru.',
        en: 'Announce incidents on a status page and post regular updates even when nothing has changed.',
      },
      why: {
        id: 'Diam saat gangguan membuat tiket support membanjir dan kepercayaan pelanggan turun lebih cepat daripada karena gangguannya sendiri.',
        en: 'Silence during an outage floods support and erodes trust faster than the outage itself.',
      },
      how: {
        id: ['Siapkan template: apa yang terdampak, sejak kapan, apa yang sedang dilakukan, kapan update berikutnya.', 'Contoh ritme: update setiap 30 menit untuk SEV1.'],
        en: ['Prepare templates: what is affected, since when, what is being done, and when the next update is.', 'Example cadence: an update every 30 minutes for SEV1.'],
      },
      scenario: {
        id: 'Aplikasi payroll gagal mengirim gaji tepat di tanggal 25, dan selama 3 jam tidak ada pengumuman apa pun. Tim support menerima 2.000 tiket dan klien mulai menulis keluhan di media sosial. Update di status page setiap 30 menit, walaupun isinya "masih ditangani", akan memangkas tiket dan menjaga kepercayaan klien.',
        en: 'A payroll app failed to send salaries right on the 25th, and for 3 hours there was no announcement at all. Support received 2,000 tickets and clients started complaining on social media. A status page update every 30 minutes, even one that just says "still working on it", would have cut tickets and kept client trust.',
      },
      references: [
        { label: 'Atlassian — Incident communication best practices', url: 'https://www.atlassian.com/incident-management/incident-communication' },
        { label: 'PagerDuty Incident Response — External Communication Guidelines', url: 'https://response.pagerduty.com/during/external_communication_guidelines/' },
      ],
      tags: ['status page', 'communication', 'customer trust'],
    },
    {
      id: 'im-healthy-oncall',
      priority: 'should',
      title: { id: 'Rotasi on-call yang sehat', en: 'A healthy on-call rotation' },
      summary: {
        id: 'Rotasi adil, ada cadangan, alert berisik dikurangi, dan beban on-call diakui (kompensasi atau libur pengganti).',
        en: 'Fair rotations, a backup person, fewer noisy alerts, and recognized on-call load (pay or time off).',
      },
      why: {
        id: 'On-call yang melelahkan menyebabkan burnout dan keputusan buruk saat insiden.',
        en: 'Exhausting on-call leads to burnout and bad decisions during incidents.',
      },
      how: {
        id: ['Pantau jumlah page per shift dan targetkan sesedikit mungkin di luar jam kerja.', 'Serah terima shift dengan catatan singkat.'],
        en: ['Track pages per shift and aim for as few off-hours pages as possible.', 'Hand over shifts with short notes.'],
      },
      scenario: {
        id: 'Satu tim berisi 3 engineer bergantian on-call dan rata-rata dibangunkan 12 kali per minggu, sebagian besar oleh alert yang tidak perlu ditindaklanjuti. Dalam 6 bulan dua orang resign, dan engineer yang tersisa salah menjalankan perintah saat insiden karena kurang tidur. Membuang alert yang berisik dan menambah orang di rotasi menurunkan page malam menjadi 1–2 per minggu.',
        en: 'A team of 3 engineers rotated on-call and were woken an average of 12 times a week, mostly by alerts that needed no action. Within 6 months two of them quit, and the remaining engineer ran the wrong command during an incident from lack of sleep. Removing noisy alerts and adding people to the rotation brought night pages down to 1–2 per week.',
      },
      references: [
        { label: 'Google SRE Workbook — On-Call', url: 'https://sre.google/workbook/on-call/' },
        { label: 'Google SRE Book — Being On-Call', url: 'https://sre.google/sre-book/being-on-call/' },
      ],
      tags: ['on-call', 'burnout', 'rotation', 'alert fatigue'],
    },
    {
      id: 'im-postmortem-actions',
      priority: 'must',
      title: { id: 'Postmortem dengan action item yang dilacak', en: 'Postmortems with tracked action items' },
      summary: {
        id: 'Setiap insiden SEV1/SEV2 menghasilkan postmortem tanpa menyalahkan, dengan tindakan perbaikan yang punya pemilik dan tenggat.',
        en: 'Every SEV1/SEV2 gets a blameless postmortem with fixes that have owners and deadlines.',
      },
      why: {
        id: 'Postmortem tanpa tindak lanjut hanya jadi dokumen; insiden yang sama akan terulang.',
        en: 'A postmortem without follow-through is just a document; the same incident will happen again.',
      },
      how: {
        id: ['Tulis dalam 5 hari kerja selagi ingatan masih segar.', 'Masukkan action item ke backlog dan tinjau penyelesaiannya tiap bulan.'],
        en: ['Write it within 5 working days while memories are fresh.', 'Put action items in the backlog and review completion monthly.'],
      },
      scenario: {
        id: 'Postmortem insiden disk penuh di server log menghasilkan action item "tambahkan alert kapasitas disk", tapi tidak ada pemilik dan tenggatnya. Empat bulan kemudian disk yang sama penuh lagi dan layanan mati 90 menit, dengan penyebab yang persis sama. Action item yang masuk backlog dengan pemilik dan ditinjau tiap bulan memastikan perbaikan benar-benar dikerjakan.',
        en: 'A postmortem for a full disk on a log server produced the action item "add a disk capacity alert", with no owner or deadline. Four months later the same disk filled up and the service was down for 90 minutes, for exactly the same reason. Action items in the backlog with an owner, reviewed monthly, make sure fixes actually get done.',
      },
      references: [
        { label: 'Google SRE Book — Postmortem Culture', url: 'https://sre.google/sre-book/postmortem-culture/' },
        { label: 'Google SRE Workbook — Postmortem Culture: Learning from Failure', url: 'https://sre.google/workbook/postmortem-culture/' },
      ],
      tags: ['postmortem', 'blameless', 'action items', 'learning'],
    },
  ],
};

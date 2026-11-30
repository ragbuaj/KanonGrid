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
      references: [{ label: 'Google SRE Book — Postmortem Culture', url: 'https://sre.google/sre-book/postmortem-culture/' }],
      tags: ['postmortem', 'blameless', 'action items', 'learning'],
    },
  ],
};

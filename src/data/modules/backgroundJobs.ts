import type { Module } from '../types';

export const backgroundJobs: Module = {
  id: 'background-jobs',
  code: 'BJ',
  name: { id: 'Background Jobs & Scheduling', en: 'Background Jobs & Scheduling' },
  description: {
    id: 'Menjalankan pekerjaan di luar request dan tugas terjadwal secara andal, tanpa dobel dan tanpa macet diam-diam.',
    en: 'Running work outside requests and scheduled tasks reliably, without duplicates or silent stalls.',
  },
  diagram: {
    title: { id: 'Siklus hidup sebuah job', en: 'Lifecycle of a job' },
    rows: [
      [{ id: 'q', label: { id: 'Queued', en: 'Queued' }, tone: 'neutral' }],
      [{ id: 'r', label: { id: 'Running', en: 'Running' }, sub: { id: 'heartbeat + timeout', en: 'heartbeat + timeout' }, tone: 'primary' }],
      [
        { id: 'done', label: { id: 'Succeeded', en: 'Succeeded' }, tone: 'success' },
        { id: 'dead', label: { id: 'Dead', en: 'Dead' }, sub: { id: 'alert', en: 'alert' }, tone: 'danger' },
        { id: 'retry', label: { id: 'Retrying', en: 'Retrying' }, sub: { id: 'backoff', en: 'backoff' }, tone: 'warning' },
      ],
    ],
    edges: [
      { from: 'q', to: 'r' },
      { from: 'r', to: 'done' },
      { from: 'r', to: 'retry' },
      { from: 'r', to: 'dead' },
      { from: 'retry', to: 'q', dashed: true },
    ],
  },
  practices: [
    {
      id: 'job-idempotent',
      priority: 'must',
      title: { id: 'Job harus idempotent', en: 'Jobs must be idempotent' },
      summary: {
        id: 'Menjalankan job yang sama dua kali harus menghasilkan efek yang sama dengan sekali.',
        en: 'Running the same job twice must have the same effect as running it once.',
      },
      why: {
        id: 'Worker bisa crash setelah pekerjaan selesai tapi sebelum melapor sukses, sehingga job dijalankan ulang.',
        en: 'A worker can crash after finishing the work but before reporting success, so the job runs again.',
      },
      how: {
        id: ['Cek status sebelum bertindak ("sudah dikirim?").', 'Pakai unique key di database untuk efek samping penting.'],
        en: ['Check state before acting ("already sent?").', 'Use database unique keys for important side effects.'],
      },
      tags: ['idempotent', 'job', 'worker', 'retry'],
    },
    {
      id: 'job-timeout-retry',
      priority: 'must',
      title: { id: 'Timeout dan retry dengan batas', en: 'Bounded timeouts and retries' },
      summary: {
        id: 'Setiap job punya batas waktu, jumlah retry maksimal, dan jeda bertahap.',
        en: 'Every job has a time limit, a maximum retry count, and increasing delays.',
      },
      why: {
        id: 'Job yang macet tanpa timeout menahan worker selamanya; retry tanpa batas membuang sumber daya untuk job yang memang tidak akan pernah berhasil.',
        en: 'A stuck job without a timeout holds a worker forever; unlimited retries waste resources on jobs that will never succeed.',
      },
      how: {
        id: ['Bedakan error sementara (retry) dan error permanen (langsung gagal).', 'Pindahkan job yang gagal berulang ke dead queue dan kirim alert.'],
        en: ['Separate transient errors (retry) from permanent ones (fail immediately).', 'Move repeatedly failing jobs to a dead queue and alert.'],
      },
      tags: ['timeout', 'retry', 'backoff', 'dead queue'],
    },
    {
      id: 'job-distributed-cron',
      priority: 'must',
      title: { id: 'Cron terdistribusi dengan lock', en: 'Distributed cron with locking' },
      summary: {
        id: 'Pastikan job terjadwal hanya jalan sekali walaupun ada banyak instance server.',
        en: 'Make sure scheduled jobs run once even when there are many server instances.',
      },
      why: {
        id: 'Cron yang dipasang di setiap instance membuat laporan harian terkirim 3 kali kalau ada 3 server.',
        en: 'A cron on every instance sends the daily report 3 times when you have 3 servers.',
      },
      how: {
        id: [
          'Pakai scheduler terpusat (Kubernetes CronJob, Cloud Scheduler) atau lock terdistribusi (Redis SET NX, pg_advisory_lock).',
          'Atur concurrencyPolicy: Forbid supaya run berikutnya tidak tumpang tindih.',
        ],
        en: [
          'Use a central scheduler (Kubernetes CronJob, Cloud Scheduler) or a distributed lock (Redis SET NX, pg_advisory_lock).',
          'Set concurrencyPolicy: Forbid so runs do not overlap.',
        ],
      },
      diagram: {
        title: { id: 'Hanya satu instance yang menang lock', en: 'Only one instance wins the lock' },
        rows: [
          [
            { id: 'i1', label: { id: 'Instance 1', en: 'Instance 1' } },
            { id: 'i2', label: { id: 'Instance 2', en: 'Instance 2' } },
            { id: 'i3', label: { id: 'Instance 3', en: 'Instance 3' } },
          ],
          [{ id: 'lock', label: { id: 'Ambil lock "daily-report"', en: 'Acquire lock "daily-report"' }, tone: 'accent' }],
          [
            { id: 'run', label: { id: 'Instance 1 jalan', en: 'Instance 1 runs' }, tone: 'success' },
            { id: 'skip', label: { id: 'Instance 2 & 3 lewati', en: 'Instances 2 & 3 skip' }, tone: 'neutral' },
          ],
        ],
        edges: [
          { from: 'i1', to: 'lock' },
          { from: 'i2', to: 'lock' },
          { from: 'i3', to: 'lock' },
          { from: 'lock', to: 'run', label: { id: 'dapat', en: 'acquired' } },
          { from: 'lock', to: 'skip', label: { id: 'sudah diambil', en: 'taken' } },
        ],
      },
      tags: ['cron', 'scheduler', 'distributed lock', 'kubernetes cronjob'],
    },
    {
      id: 'job-chunking',
      priority: 'should',
      title: { id: 'Proses batch besar dengan chunk dan checkpoint', en: 'Process large batches in chunks with checkpoints' },
      summary: {
        id: 'Bagi pekerjaan besar menjadi potongan kecil dan simpan progres, supaya bisa dilanjutkan kalau terputus.',
        en: 'Split big work into small chunks and save progress so it can resume after interruption.',
      },
      why: {
        id: 'Job satu jam yang crash di menit ke-55 tanpa checkpoint harus diulang dari awal.',
        en: 'A one-hour job that crashes at minute 55 without checkpoints has to start over.',
      },
      how: {
        id: ['Proses per 500–1.000 baris dan simpan ID terakhir yang selesai.', 'Beri jeda kecil antar chunk supaya database tidak terbebani.'],
        en: ['Process 500–1,000 rows at a time and store the last completed ID.', 'Pause briefly between chunks to avoid overloading the database.'],
      },
      tags: ['batch', 'chunking', 'checkpoint', 'resume'],
    },
    {
      id: 'job-monitoring',
      priority: 'should',
      title: { id: 'Pantau job yang macet atau tidak jalan', en: 'Monitor stuck and missed jobs' },
      summary: {
        id: 'Beri alert untuk job yang gagal, terlalu lama, atau tidak berjalan sesuai jadwal.',
        en: 'Alert on jobs that fail, run too long, or do not run on schedule.',
      },
      why: {
        id: 'Job yang berhenti diam-diam (misalnya backup harian) sering baru ketahuan berminggu-minggu kemudian.',
        en: 'Silently stopped jobs, like the daily backup, are often discovered weeks later.',
      },
      how: {
        id: ['Pakai "dead man\'s switch": job mengirim ping saat sukses, dan alert berbunyi kalau ping tidak datang.', 'Tampilkan durasi, jumlah sukses/gagal, dan antrian per tipe job.'],
        en: ['Use a dead man\'s switch: the job pings on success, and an alert fires when the ping is missing.', 'Show duration, success/failure counts, and queue depth per job type.'],
      },
      tags: ['monitoring', 'heartbeat', 'dead mans switch', 'alert'],
    },
    {
      id: 'job-priority-queues',
      priority: 'nice',
      title: { id: 'Pisahkan antrian berdasarkan prioritas', en: 'Separate queues by priority' },
      summary: {
        id: 'Job penting (reset password, OTP) tidak boleh antre di belakang job berat (ekspor laporan).',
        en: 'Critical jobs (password reset, OTP) must not wait behind heavy ones (report exports).',
      },
      why: {
        id: 'Satu ekspor besar bisa membuat email OTP terlambat beberapa menit dan user gagal login.',
        en: 'One big export can delay OTP emails by minutes and users fail to log in.',
      },
      how: {
        id: ['Buat antrian critical, default, dan bulk dengan worker masing-masing.', 'Batasi konkurensi untuk antrian bulk.'],
        en: ['Create critical, default, and bulk queues with their own workers.', 'Cap concurrency for the bulk queue.'],
      },
      tags: ['priority', 'queue', 'worker pool'],
    },
    {
      id: 'job-safe-cancel',
      priority: 'nice',
      title: { id: 'Job bisa dihentikan dengan aman', en: 'Jobs can be cancelled safely' },
      summary: {
        id: 'Sediakan cara membatalkan job panjang tanpa meninggalkan data setengah jadi.',
        en: 'Provide a way to cancel long jobs without leaving half-done data.',
      },
      why: {
        id: 'Saat ada job salah (misalnya kirim email ke semua user), tim butuh tombol berhenti yang cepat.',
        en: 'When a job goes wrong (like emailing every user), the team needs a fast stop button.',
      },
      how: {
        id: ['Cek flag pembatalan di antara chunk.', 'Pastikan setiap chunk bersifat atomik.'],
        en: ['Check a cancellation flag between chunks.', 'Keep each chunk atomic.'],
      },
      tags: ['cancel', 'kill switch', 'job control'],
    },
  ],
};

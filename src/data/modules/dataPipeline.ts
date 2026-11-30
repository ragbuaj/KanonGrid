import type { Module } from '../types';

export const dataPipeline: Module = {
  id: 'data-pipeline',
  code: 'DA',
  name: { id: 'Data Pipeline & Analytics', en: 'Data Pipeline & Analytics' },
  description: {
    id: 'Memindahkan data dari sistem operasional ke analytics secara andal, bisa diulang, terjaga kualitasnya, dan aman untuk data pribadi.',
    en: 'Moving data from operational systems to analytics reliably, repeatably, with quality checks, and safely for personal data.',
  },
  diagram: {
    title: { id: 'Alur ELT yang umum', en: 'A typical ELT flow' },
    rows: [
      [
        { id: 'app', label: { id: 'DB aplikasi', en: 'App database' }, tone: 'neutral' },
        { id: 'ev', label: { id: 'Event / log', en: 'Events / logs' }, tone: 'neutral' },
        { id: 'saas', label: { id: 'SaaS (CRM, ads)', en: 'SaaS (CRM, ads)' }, tone: 'neutral' },
      ],
      [{ id: 'ingest', label: { id: 'Extract & Load', en: 'Extract & Load' }, sub: { id: 'CDC / batch, data mentah', en: 'CDC / batch, raw data' }, tone: 'primary' }],
      [{ id: 'wh', label: { id: 'Warehouse / lakehouse', en: 'Warehouse / lakehouse' }, sub: { id: 'zona raw → staging → mart', en: 'raw → staging → mart zones' }, tone: 'accent' }],
      [{ id: 'tr', label: { id: 'Transform + uji kualitas', en: 'Transform + quality tests' }, sub: { id: 'mis. dbt', en: 'e.g. dbt' }, tone: 'warning' }],
      [{ id: 'bi', label: { id: 'Dashboard, laporan, ML', en: 'Dashboards, reports, ML' }, tone: 'success' }],
    ],
    edges: [
      { from: 'app', to: 'ingest' },
      { from: 'ev', to: 'ingest' },
      { from: 'saas', to: 'ingest' },
      { from: 'ingest', to: 'wh' },
      { from: 'wh', to: 'tr' },
      { from: 'tr', to: 'bi' },
    ],
  },
  practices: [
    {
      id: 'da-separate-workloads',
      priority: 'must',
      title: { id: 'Pisahkan analytics dari database aplikasi', en: 'Keep analytics off the application database' },
      summary: {
        id: 'Query laporan berat dijalankan di warehouse atau replica khusus, bukan di database production.',
        en: 'Run heavy reporting queries in a warehouse or dedicated replica, not the production database.',
      },
      why: {
        id: 'Satu query analitik yang memindai jutaan baris bisa memperlambat checkout atau login untuk semua user.',
        en: 'One analytical query scanning millions of rows can slow down checkout or login for every user.',
      },
      how: {
        id: ['Salin data lewat CDC atau batch terjadwal ke warehouse (BigQuery, Snowflake, ClickHouse, Postgres terpisah).', 'Beri akses BI tool hanya ke warehouse.'],
        en: ['Copy data via CDC or scheduled batches into a warehouse (BigQuery, Snowflake, ClickHouse, a separate Postgres).', 'Give BI tools access to the warehouse only.'],
      },
      scenario: {
        id: 'Tim finance sebuah toko online menjalankan query "omzet per kategori 2 tahun terakhir" langsung ke database production setiap pagi pukul 09.00. Query itu memindai 40 juta baris dan membuat waktu checkout naik dari 300 ms jadi 6 detik selama 10 menit. Setelah laporan dipindah ke warehouse yang diisi lewat CDC, checkout tidak lagi terpengaruh jam laporan.',
        en: 'The finance team of an online store ran a "revenue per category for the last 2 years" query directly against the production database every morning at 9:00. It scanned 40 million rows and pushed checkout time from 300 ms to 6 seconds for 10 minutes. After reports moved to a warehouse fed by CDC, checkout stopped caring about report hours.',
      },
      references: [
        { label: 'AWS — The difference between OLAP and OLTP', url: 'https://aws.amazon.com/compare/the-difference-between-olap-and-oltp/' },
        { label: 'Debezium — Documentation (change data capture)', url: 'https://debezium.io/documentation/reference/stable/index.html' },
      ],
      tags: ['oltp', 'olap', 'warehouse', 'cdc'],
    },
    {
      id: 'da-idempotent-jobs',
      priority: 'must',
      title: { id: 'Job data yang bisa diulang dengan aman', en: 'Re-runnable, idempotent data jobs' },
      summary: {
        id: 'Menjalankan ulang job untuk periode yang sama harus menghasilkan data yang sama, tanpa dobel.',
        en: 'Re-running a job for the same period must produce the same data, without duplicates.',
      },
      why: {
        id: 'Job pasti pernah gagal di tengah jalan atau perlu di-backfill. Job yang hanya bisa "append" akan menggandakan data saat diulang.',
        en: 'Jobs will fail midway or need backfills. Append-only jobs duplicate data when re-run.',
      },
      how: {
        id: [
          'Proses per partisi tanggal dan timpa (overwrite) partisi itu, atau pakai MERGE berdasarkan kunci unik.',
          'Parameterkan job dengan tanggal, jangan pakai "kemarin" yang dihitung saat jalan.',
        ],
        en: [
          'Process per date partition and overwrite it, or MERGE on a unique key.',
          'Parameterize jobs by date instead of computing "yesterday" at runtime.',
        ],
      },
      scenario: {
        id: 'Job harian yang memuat transaksi aplikasi fintech gagal di tengah jalan pada tanggal 3, lalu dijalankan ulang secara manual. Karena job hanya "append", 120 ribu transaksi tercatat dua kali dan laporan volume harian ke manajemen naik 2 kali lipat. Dengan overwrite partisi tanggal 3, menjalankan ulang job berapa kali pun hasilnya tetap sama.',
        en: 'A daily job loading a fintech app\'s transactions failed midway on the 3rd and was re-run by hand. Because the job only appended, 120 thousand transactions were recorded twice and the daily volume report to management doubled. With an overwrite of the 3rd\'s partition, re-running the job any number of times gives the same result.',
      },
      references: [
        { label: 'Apache Airflow — Best Practices', url: 'https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html' },
        { label: 'Google Cloud — BigQuery DML syntax (MERGE)', url: 'https://cloud.google.com/bigquery/docs/reference/standard-sql/dml-syntax' },
      ],
      tags: ['idempotent', 'backfill', 'partition', 'merge'],
    },
    {
      id: 'da-data-contracts',
      priority: 'should',
      title: { id: 'Kontrak data dengan tim sumber', en: 'Data contracts with source teams' },
      summary: {
        id: 'Sepakati skema, arti kolom, dan aturan perubahan untuk data yang dipakai analytics.',
        en: 'Agree on schemas, column meanings, and change rules for data consumed by analytics.',
      },
      why: {
        id: 'Tim aplikasi mengganti nama kolom tanpa tahu dashboard keuangan bergantung padanya, lalu laporan bulanan salah diam-diam.',
        en: 'An app team renames a column without knowing a finance dashboard depends on it, and the monthly report silently breaks.',
      },
      how: {
        id: ['Daftarkan tabel/event yang dipakai analytics beserta pemiliknya.', 'Cek perubahan skema di CI tim sumber, sama seperti contract test API.'],
        en: ['Register tables/events used by analytics, with owners.', "Check schema changes in the source team's CI, like API contract tests."],
      },
      scenario: {
        id: 'Tim aplikasi HR mengganti kolom status di tabel karyawan dari angka (1, 2) menjadi teks ("active", "resigned"). Pipeline tetap jalan tanpa error, tapi dashboard turnover menghitung 0 karyawan resign selama 3 minggu sampai tim HR curiga. Kontrak data yang dicek di CI akan menggagalkan perubahan itu sebelum di-merge.',
        en: 'The HR app team changed the employee table status column from numbers (1, 2) to text ("active", "resigned"). The pipeline kept running without errors, but the turnover dashboard showed 0 resignations for 3 weeks until HR got suspicious. A data contract checked in CI would have failed that change before it was merged.',
      },
      references: [
        { label: 'dbt — Model contracts', url: 'https://docs.getdbt.com/docs/mesh/govern/model-contracts' },
      ],
      tags: ['data contract', 'schema', 'ownership', 'lineage'],
    },
    {
      id: 'da-quality-tests',
      priority: 'should',
      title: { id: 'Uji kualitas data otomatis', en: 'Automated data quality tests' },
      summary: {
        id: 'Cek keunikan, nilai kosong, rentang, relasi, dan kesegaran data setiap kali pipeline jalan.',
        en: 'Check uniqueness, nulls, ranges, relationships, and freshness every time the pipeline runs.',
      },
      why: {
        id: 'Data yang salah lebih berbahaya daripada data yang tidak ada, karena keputusan bisnis diambil berdasarkan angka itu.',
        en: 'Wrong data is more dangerous than missing data, because business decisions are made on those numbers.',
      },
      how: {
        id: [
          'Pakai dbt tests atau Great Expectations.',
          'Hentikan publikasi ke dashboard kalau test kritis gagal, lalu kirim alert ke pemilik data.',
          'Pantau kesegaran: alert kalau tabel tidak ter-update sesuai jadwal.',
        ],
        en: [
          'Use dbt tests or Great Expectations.',
          'Stop publishing to dashboards when critical tests fail, and alert the data owner.',
          "Monitor freshness: alert when a table isn't updated on schedule.",
        ],
      },
      scenario: {
        id: 'Sebuah join yang salah di pipeline marketplace menggandakan setiap pesanan yang punya 2 metode pengiriman. Dashboard GMV naik 18% dalam semalam dan tim sales sempat merayakannya. Test unique pada order_id akan langsung gagal dan menahan dashboard sebelum angka palsu itu dilihat siapa pun.',
        en: 'A bad join in a marketplace pipeline duplicated every order with 2 shipping methods. The GMV dashboard jumped 18% overnight and the sales team briefly celebrated. A unique test on order_id would have failed immediately and held back the dashboard before anyone saw the fake number.',
      },
      references: [
        { label: 'dbt — Add data tests to your DAG', url: 'https://docs.getdbt.com/docs/build/data-tests' },
        { label: 'Great Expectations — Documentation', url: 'https://docs.greatexpectations.io/docs/' },
      ],
      tags: ['data quality', 'dbt', 'great expectations', 'freshness'],
    },
    {
      id: 'da-event-time',
      priority: 'should',
      title: { id: 'Bedakan waktu kejadian dan waktu diproses', en: 'Distinguish event time from processing time' },
      summary: {
        id: 'Simpan kapan event terjadi (event time) terpisah dari kapan event diterima, dan siapkan data yang terlambat datang.',
        en: 'Store when an event happened (event time) separately from when it arrived, and plan for late data.',
      },
      why: {
        id: 'Event dari aplikasi mobile yang offline bisa tiba berjam-jam kemudian. Kalau dihitung berdasarkan waktu diterima, angka harian jadi salah.',
        en: 'Events from offline mobile apps can arrive hours later. Counting by arrival time makes daily numbers wrong.',
      },
      how: {
        id: ['Simpan keduanya dalam UTC.', 'Proses ulang beberapa hari terakhir secara rutin untuk menangkap data terlambat.'],
        en: ['Store both in UTC.', 'Routinely reprocess the last few days to catch late data.'],
      },
      scenario: {
        id: 'Kurir aplikasi logistik bekerja offline di daerah tanpa sinyal, lalu 8.000 event "paket terkirim" baru masuk ke server pukul 01.00 keesokan harinya. Laporan yang memakai waktu diterima mencatat pengiriman hari itu turun 15% dan esoknya melonjak. Dengan event time dan proses ulang 3 hari terakhir, angka harian jadi akurat.',
        en: 'Couriers of a logistics app worked offline in areas without signal, so 8,000 "parcel delivered" events reached the server at 1 a.m. the next day. The report based on arrival time showed that day\'s deliveries down 15% and the next day spiking. With event time and a 3-day reprocessing window, daily numbers became accurate.',
      },
      references: [
        { label: 'Apache Flink — Timely Stream Processing (event time vs processing time)', url: 'https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/' },
        { label: 'Apache Beam — Programming Guide (watermarks and late data)', url: 'https://beam.apache.org/documentation/programming-guide/' },
      ],
      tags: ['event time', 'late data', 'streaming', 'utc'],
    },
    {
      id: 'da-pii',
      priority: 'must',
      title: { id: 'Lindungi data pribadi di warehouse', en: 'Protect personal data in the warehouse' },
      summary: {
        id: 'Bawa data pribadi seperlunya, samarkan (pseudonymize) identitas, dan batasi akses per kolom.',
        en: 'Bring only the personal data you need, pseudonymize identities, and restrict access per column.',
      },
      why: {
        id: 'Warehouse biasanya diakses lebih banyak orang daripada database production. Salinan data pribadi di sana memperbesar risiko kebocoran dan kewajiban hukum.',
        en: 'Warehouses are usually accessible to more people than production. Copies of personal data there widen breach risk and legal obligations.',
      },
      how: {
        id: [
          'Ganti email/NIK dengan hash ber-salt atau ID internal untuk analisis.',
          'Pakai column-level security atau view terpisah untuk kolom sensitif.',
          'Pastikan permintaan hapus data (lihat modul Privacy) juga menjangkau warehouse.',
        ],
        en: [
          'Replace emails/national IDs with salted hashes or internal IDs for analysis.',
          'Use column-level security or separate views for sensitive columns.',
          'Make sure deletion requests (see the Privacy module) also reach the warehouse.',
        ],
      },
      scenario: {
        id: 'Sebuah aplikasi pinjaman menyalin tabel nasabah lengkap dengan NIK dan nomor HP ke warehouse yang bisa diakses 60 analis dan 3 vendor. Saat satu akun vendor bocor, seluruh data pribadi itu ikut terekspos, padahal analisis cukup memakai ID internal. Dengan pseudonymization dan column-level security, akun yang bocor hanya melihat ID acak.',
        en: 'A lending app copied the full customer table, including national ID and phone numbers, into a warehouse accessible to 60 analysts and 3 vendors. When one vendor account was compromised, all that personal data was exposed, although the analysis only needed internal IDs. With pseudonymization and column-level security, the leaked account would only see random IDs.',
      },
      references: [
        { label: 'NIST SP 800-122 — Guide to Protecting the Confidentiality of PII', url: 'https://csrc.nist.gov/pubs/sp/800/122/final' },
        { label: 'Google Cloud — BigQuery column-level access control', url: 'https://cloud.google.com/bigquery/docs/column-level-security-intro' },
      ],
      tags: ['pii', 'pseudonymization', 'column security', 'privacy'],
    },
  ],
};

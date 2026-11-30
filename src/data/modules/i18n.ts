import type { Module } from '../types';

export const i18n: Module = {
  id: 'i18n',
  code: 'IN',
  name: { id: 'Internationalization (i18n)', en: 'Internationalization (i18n)' },
  description: {
    id: 'Menyiapkan aplikasi untuk banyak bahasa, zona waktu, mata uang, dan format angka sejak awal.',
    en: 'Preparing the app for many languages, time zones, currencies, and number formats from the start.',
  },
  diagram: {
    title: { id: 'Simpan netral, tampilkan sesuai locale', en: 'Store neutral, display per locale' },
    rows: [
      [{ id: 'db', label: { id: 'Penyimpanan', en: 'Storage' }, sub: { id: 'UTC, ISO 8601, nominal + kode mata uang', en: 'UTC, ISO 8601, amount + currency code' }, tone: 'primary' }],
      [{ id: 'fmt', label: { id: 'Format saat tampil', en: 'Format at display time' }, sub: { id: 'Intl API + locale + zona waktu user', en: 'Intl API + user locale + time zone' }, tone: 'accent' }],
      [
        { id: 'id', label: { id: 'id-ID', en: 'id-ID' }, sub: { id: 'Rp 1.250.000 · 30/11/2026', en: 'Rp 1.250.000 · 30/11/2026' }, tone: 'success' },
        { id: 'us', label: { id: 'en-US', en: 'en-US' }, sub: { id: 'IDR 1,250,000 · 11/30/2026', en: 'IDR 1,250,000 · 11/30/2026' }, tone: 'success' },
      ],
    ],
    edges: [
      { from: 'db', to: 'fmt' },
      { from: 'fmt', to: 'id' },
      { from: 'fmt', to: 'us' },
    ],
  },
  practices: [
    {
      id: 'i18n-externalize-strings',
      priority: 'must',
      title: { id: 'Pisahkan semua teks dari kode', en: 'Externalize all user-facing text' },
      summary: {
        id: 'Simpan teks UI di file terjemahan dengan kunci, bukan hardcode di komponen.',
        en: 'Keep UI text in translation files with keys, not hardcoded in components.',
      },
      why: {
        id: 'Menambah bahasa baru tanpa ini berarti mencari dan mengubah ratusan string yang tersebar di kode.',
        en: 'Adding a language without this means hunting down hundreds of strings scattered through the code.',
      },
      how: {
        id: [
          'Pakai library i18n (i18next, FormatJS, gettext) atau kamus bertipe.',
          'Cek di CI bahwa semua kunci ada di semua bahasa.',
          'Sertakan konteks untuk penerjemah, misalnya "Save" sebagai tombol atau sebagai kata benda.',
        ],
        en: [
          'Use an i18n library (i18next, FormatJS, gettext) or a typed dictionary.',
          'Check in CI that every key exists in every language.',
          'Give translators context, e.g. whether "Save" is a button or a noun.',
        ],
      },
      scenario: {
        id: 'Sebuah aplikasi HR lokal mendapat klien di Malaysia dan perlu versi bahasa Inggris dalam 2 bulan. Karena teks tersebar sebagai hardcode di 400 komponen, tim butuh 6 minggu hanya untuk mencari dan mengekstrak string, dan beberapa label tetap terlewat. Kalau sejak awal teks ada di file terjemahan, pekerjaannya cukup menerjemahkan file itu.',
        en: 'A local HR app landed a client in Malaysia and needed an English version within 2 months. Because text was hardcoded across 400 components, the team spent 6 weeks just finding and extracting strings, and some labels were still missed. If text had lived in translation files from the start, the job would have been just translating those files.',
      },
      references: [
        { label: 'W3C — Localization vs. Internationalization', url: 'https://www.w3.org/International/questions/qa-i18n' },
        { label: 'i18next — Documentation', url: 'https://www.i18next.com/' },
      ],
      tags: ['translation', 'i18next', 'formatjs', 'strings'],
    },
    {
      id: 'i18n-no-concatenation',
      priority: 'must',
      title: { id: 'Jangan merangkai kalimat dari potongan', en: "Don't build sentences from fragments" },
      summary: {
        id: 'Pakai template dengan placeholder dan aturan jamak (plural), bukan menggabungkan string.',
        en: 'Use templates with placeholders and plural rules, not string concatenation.',
      },
      why: {
        id: 'Urutan kata berbeda antar bahasa, dan aturan jamak juga berbeda (bahasa Indonesia tidak berubah, bahasa Inggris punya 2 bentuk, bahasa Arab punya 6).',
        en: 'Word order differs across languages, and so do plural rules (Indonesian has one form, English two, Arabic six).',
      },
      how: {
        id: ['Pakai ICU MessageFormat atau Intl.PluralRules.', 'Satu kalimat utuh per kunci terjemahan.'],
        en: ['Use ICU MessageFormat or Intl.PluralRules.', 'One complete sentence per translation key.'],
      },
      example: {
        lang: 'ts',
        code: `// Hindari / Avoid
t('you_have') + count + t('items');

// Pakai / Use (ICU MessageFormat)
// "{count, plural, one {# item} other {# items}}"
t('cart.items', { count });`,
      },
      scenario: {
        id: 'Notifikasi keranjang dirangkai dari potongan "Kamu punya " + n + " barang". Saat diterjemahkan ke bahasa Inggris, muncul "You have 1 items", dan versi bahasa Arab tidak bisa diterjemahkan sama sekali karena urutan katanya berbeda. ICU MessageFormat dengan aturan plural memberi penerjemah satu kalimat utuh untuk setiap bentuk jamak.',
        en: 'A cart notification was built from fragments: "You have " + n + " items". It showed "You have 1 items", and the Arabic version could not be translated at all because the word order differs. ICU MessageFormat with plural rules gives translators one complete sentence for each plural form.',
      },
      references: [
        { label: 'ICU User Guide — Formatting Messages (MessageFormat)', url: 'https://unicode-org.github.io/icu/userguide/format_parse/messages/' },
        { label: 'Unicode CLDR — Language Plural Rules', url: 'https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html' },
      ],
      tags: ['plural', 'icu messageformat', 'concatenation'],
    },
    {
      id: 'i18n-dates-timezones',
      priority: 'must',
      title: { id: 'Simpan waktu dalam UTC, tampilkan di zona waktu user', en: 'Store time in UTC, display in the user time zone' },
      summary: {
        id: 'Database menyimpan timestamp UTC; konversi ke zona waktu user hanya saat ditampilkan.',
        en: 'The database stores UTC timestamps; convert to the user time zone only when displaying.',
      },
      why: {
        id: 'Menyimpan waktu lokal tanpa zona membuat data ambigu, misalnya saat tim di WIB, WITA, dan WIT, atau negara dengan daylight saving.',
        en: 'Storing local time without a zone makes data ambiguous, e.g. across WIB/WITA/WIT or countries with daylight saving.',
      },
      how: {
        id: [
          'Pakai tipe timestamptz di PostgreSQL dan format ISO 8601 di API.',
          'Simpan zona waktu user dalam format IANA (Asia/Jakarta), bukan offset tetap (+07:00).',
          'Untuk tanggal tanpa jam (ulang tahun, jatuh tempo), simpan sebagai date, bukan timestamp.',
        ],
        en: [
          'Use timestamptz in PostgreSQL and ISO 8601 in APIs.',
          'Store user time zones as IANA names (Asia/Jakarta), not fixed offsets (+07:00).',
          'For date-only values (birthdays, due dates), store a date, not a timestamp.',
        ],
      },
      scenario: {
        id: 'Aplikasi absensi menyimpan jam masuk sebagai waktu lokal tanpa zona. Karyawan di Makassar (WITA) yang absen pukul 08.00 tercatat oleh server Jakarta sebagai 08.00 WIB, sehingga terlihat terlambat 1 jam dan gajinya dipotong. Timestamp UTC ditambah zona waktu IANA per kantor membuat jam yang tercatat sesuai kenyataan.',
        en: 'An attendance app stored clock-in times as local time without a zone. Employees in Makassar (WITA) clocking in at 08:00 were read by the Jakarta server as 08:00 WIB, so they appeared an hour late and had pay docked. UTC timestamps plus an IANA time zone per office record the time that actually happened.',
      },
      references: [
        { label: 'PostgreSQL — Date/Time Types', url: 'https://www.postgresql.org/docs/current/datatype-datetime.html' },
        { label: 'RFC 3339 — Date and Time on the Internet: Timestamps', url: 'https://www.rfc-editor.org/rfc/rfc3339' },
      ],
      tags: ['timezone', 'utc', 'iso 8601', 'iana', 'timestamptz'],
    },
    {
      id: 'i18n-numbers-currency',
      priority: 'should',
      title: { id: 'Format angka dan mata uang sesuai locale', en: 'Format numbers and currency per locale' },
      summary: {
        id: 'Pakai Intl.NumberFormat; jangan format manual dengan titik dan koma.',
        en: 'Use Intl.NumberFormat; never format by hand with dots and commas.',
      },
      why: {
        id: 'Indonesia memakai titik untuk ribuan (1.250.000), sedangkan Amerika memakai koma (1,250,000). Format manual pasti salah untuk sebagian user.',
        en: 'Indonesia uses dots for thousands (1.250.000) while the US uses commas (1,250,000). Hand formatting is wrong for some users.',
      },
      how: {
        id: ['Simpan nominal + kode mata uang ISO 4217.', 'Ingat jumlah desimal berbeda per mata uang (IDR biasanya tanpa sen, USD 2 digit).'],
        en: ['Store amount + ISO 4217 currency code.', 'Remember decimal places differ per currency (IDR usually none, USD two).'],
      },
      example: {
        lang: 'ts',
        code: `new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })
  .format(1250000); // "Rp 1.250.000"`,
      },
      scenario: {
        id: 'Halaman invoice aplikasi kasir memformat nominal dengan fungsi buatan sendiri yang meniru format Amerika, jadi tagihan seribu dua ratus lima puluh rupiah tampil sebagai "Rp 1,250". Di Indonesia koma adalah tanda desimal, sehingga banyak pelanggan membacanya "satu koma dua lima rupiah" dan menelepon support. Intl.NumberFormat dengan locale id-ID langsung menampilkan "Rp 1.250".',
        en: 'A POS app\'s invoice page formatted amounts with a homemade function copying the US style, so a bill of one thousand two hundred fifty rupiah showed as "Rp 1,250". In Indonesia the comma is the decimal mark, so many customers read it as "one point two five rupiah" and called support. Intl.NumberFormat with the id-ID locale shows "Rp 1.250" out of the box.',
      },
      references: [
        { label: 'MDN — Intl.NumberFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat' },
      ],
      tags: ['intl', 'currency', 'number format', 'iso 4217'],
    },
    {
      id: 'i18n-layout-flex',
      priority: 'should',
      title: { id: 'Layout yang tahan teks lebih panjang dan RTL', en: 'Layouts that survive longer text and RTL' },
      summary: {
        id: 'Siapkan ruang untuk teks yang lebih panjang dan gunakan CSS logical properties.',
        en: 'Leave room for longer text and use CSS logical properties.',
      },
      why: {
        id: 'Terjemahan bisa jauh lebih panjang dari aslinya (bahasa Jerman sering 30% lebih panjang dari bahasa Inggris). Bahasa Arab dan Ibrani ditulis dari kanan ke kiri.',
        en: 'Translations can be much longer (German is often 30% longer than English), and Arabic and Hebrew read right to left.',
      },
      how: {
        id: [
          'Hindari lebar tetap pada tombol dan label.',
          'Pakai margin-inline-start alih-alih margin-left, dan set dir="rtl" sesuai bahasa.',
          'Uji dengan pseudo-locale (teks dibuat lebih panjang secara otomatis).',
        ],
        en: [
          'Avoid fixed widths on buttons and labels.',
          'Use margin-inline-start instead of margin-left, and set dir="rtl" per language.',
          'Test with a pseudo-locale (automatically lengthened text).',
        ],
      },
      scenario: {
        id: 'Tombol "Simpan" di aplikasi punya lebar tetap 80 px. Saat ditambah bahasa Jerman, label "Speichern und fortfahren" terpotong, dan versi bahasa Arab menampilkan ikon panah ke arah yang salah karena memakai margin-left. Lebar fleksibel, logical properties, dan uji dengan pseudo-locale menemukan masalah ini sebelum rilis.',
        en: 'A "Save" button had a fixed 80 px width. When German was added, "Speichern und fortfahren" was cut off, and the Arabic version showed arrow icons pointing the wrong way because it used margin-left. Flexible widths, logical properties, and pseudo-locale testing catch these problems before release.',
      },
      references: [
        { label: 'MDN — CSS logical properties and values', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values' },
        { label: 'W3C — Structural markup and right-to-left text in HTML', url: 'https://www.w3.org/International/questions/qa-html-dir' },
      ],
      tags: ['rtl', 'logical properties', 'pseudo-locale', 'layout'],
    },
    {
      id: 'i18n-locale-negotiation',
      priority: 'nice',
      title: { id: 'Penentuan bahasa yang bisa diubah user', en: 'Language selection users can override' },
      summary: {
        id: 'Tebak bahasa dari browser, tapi selalu sediakan pilihan bahasa dan simpan pilihannya.',
        en: "Guess from the browser language, but always offer a switcher and remember the choice.",
      },
      why: {
        id: 'Tebakan dari IP atau browser sering salah, misalnya orang Indonesia yang memakai laptop berbahasa Inggris.',
        en: 'Guessing from IP or browser is often wrong, e.g. an Indonesian user with an English-language laptop.',
      },
      how: {
        id: ['Simpan bahasa di URL (/id/…, /en/…) supaya link yang dibagikan konsisten dan bisa diindeks.', 'Tambahkan hreflang untuk SEO.'],
        en: ['Keep the language in the URL (/id/…, /en/…) so shared links are consistent and indexable.', 'Add hreflang tags for SEO.'],
      },
      scenario: {
        id: 'Sebuah situs travel menentukan bahasa dari IP, jadi turis Jepang yang sedang di Bali selalu dipaksa melihat bahasa Indonesia tanpa tombol untuk menggantinya. Link yang dibagikan juga menampilkan bahasa berbeda tergantung lokasi orang yang membukanya. Bahasa di URL, tombol pilihan bahasa, dan hreflang menyelesaikan kedua masalah itu.',
        en: 'A travel site chose the language by IP, so Japanese tourists in Bali were always forced into Indonesian with no way to switch. Shared links also showed different languages depending on where the person opening them was. Language in the URL, a language switcher, and hreflang fix both problems.',
      },
      references: [
        { label: 'Google Search Central — Tell Google about localized versions of your page', url: 'https://developers.google.com/search/docs/specialty/international/localized-versions' },
        { label: 'W3C — Accept-Language used for locale setting', url: 'https://www.w3.org/International/questions/qa-accept-lang-locales' },
      ],
      tags: ['locale', 'language switcher', 'hreflang', 'seo'],
    },
  ],
};

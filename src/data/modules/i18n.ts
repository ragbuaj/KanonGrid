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
      tags: ['locale', 'language switcher', 'hreflang', 'seo'],
    },
  ],
};

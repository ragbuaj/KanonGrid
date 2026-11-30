import type { Module } from '../types';

export const accessibility: Module = {
  id: 'accessibility',
  code: 'AX',
  name: { id: 'Accessibility', en: 'Accessibility' },
  description: {
    id: 'Membuat aplikasi bisa dipakai semua orang, termasuk pengguna screen reader, keyboard, dan penglihatan terbatas.',
    en: 'Making the app usable by everyone, including screen reader, keyboard-only, and low-vision users.',
  },
  diagram: {
    title: { id: 'Prinsip WCAG: POUR', en: 'WCAG principles: POUR' },
    rows: [
      [
        { id: 'p', label: { id: 'Perceivable', en: 'Perceivable' }, sub: { id: 'bisa dilihat/didengar', en: 'can be seen/heard' }, tone: 'primary' },
        { id: 'o', label: { id: 'Operable', en: 'Operable' }, sub: { id: 'bisa dioperasikan', en: 'can be operated' }, tone: 'accent' },
      ],
      [
        { id: 'u', label: { id: 'Understandable', en: 'Understandable' }, sub: { id: 'mudah dipahami', en: 'easy to understand' }, tone: 'warning' },
        { id: 'r', label: { id: 'Robust', en: 'Robust' }, sub: { id: 'jalan di alat bantu', en: 'works with assistive tech' }, tone: 'success' },
      ],
    ],
    edges: [],
    caption: {
      id: 'Target umum: WCAG 2.2 level AA.',
      en: 'Common target: WCAG 2.2 level AA.',
    },
  },
  practices: [
    {
      id: 'a11y-semantic-html',
      priority: 'must',
      title: { id: 'Pakai elemen HTML yang semestinya', en: 'Use the right HTML elements' },
      summary: {
        id: 'Tombol pakai <button>, link pakai <a>, form pakai <label>. ARIA hanya untuk yang tidak bisa diwakili HTML.',
        en: 'Buttons use <button>, links use <a>, forms use <label>. Use ARIA only for what HTML cannot express.',
      },
      why: {
        id: '<div onClick> tidak bisa difokus keyboard dan tidak dikenali screen reader sebagai tombol. HTML yang benar memberi aksesibilitas secara gratis.',
        en: '<div onClick> cannot be focused with a keyboard and is not announced as a button. Correct HTML gives you accessibility for free.',
      },
      how: {
        id: [
          'Satu <h1> per halaman dan urutan heading yang logis.',
          'Pakai landmark: <header>, <nav>, <main>, <footer>.',
          'ARIA yang salah lebih buruk daripada tanpa ARIA.',
        ],
        en: [
          'One <h1> per page and a logical heading order.',
          'Use landmarks: <header>, <nav>, <main>, <footer>.',
          'Wrong ARIA is worse than no ARIA.',
        ],
      },
      example: {
        lang: 'html',
        code: `<!-- Hindari / Avoid -->
<div class="btn" onclick="save()">Simpan</div>

<!-- Pakai / Use -->
<button type="button" onclick="save()">Simpan</button>`,
      },
      tags: ['semantic html', 'aria', 'landmarks', 'headings'],
    },
    {
      id: 'a11y-keyboard',
      priority: 'must',
      title: { id: 'Semua fitur bisa dipakai dengan keyboard', en: 'Everything works with a keyboard' },
      summary: {
        id: 'Setiap aksi bisa dicapai dengan Tab/Enter/Space/Esc, dan fokus selalu terlihat jelas.',
        en: 'Every action is reachable with Tab/Enter/Space/Esc, and focus is always clearly visible.',
      },
      why: {
        id: 'Pengguna dengan gangguan motorik, pengguna screen reader, dan power user bergantung pada keyboard.',
        en: 'Users with motor impairments, screen reader users, and power users all rely on the keyboard.',
      },
      how: {
        id: [
          'Jangan hapus outline fokus tanpa pengganti (:focus-visible).',
          'Dialog: pindahkan fokus ke dalam, kunci fokus di dalam, tutup dengan Esc, kembalikan fokus saat ditutup.',
          'Uji dengan mencabut mouse selama 5 menit.',
        ],
        en: [
          'Never remove focus outlines without a replacement (:focus-visible).',
          'Dialogs: move focus inside, trap it, close on Esc, and restore focus on close.',
          'Test by unplugging your mouse for 5 minutes.',
        ],
      },
      tags: ['keyboard', 'focus', 'focus trap', 'dialog'],
    },
    {
      id: 'a11y-contrast',
      priority: 'must',
      title: { id: 'Kontras warna yang cukup', en: 'Sufficient color contrast' },
      summary: {
        id: 'Teks normal minimal 4,5:1, teks besar dan komponen UI minimal 3:1. Jangan sampaikan informasi hanya lewat warna.',
        en: 'Normal text at least 4.5:1, large text and UI components at least 3:1. Never convey information by color alone.',
      },
      why: {
        id: 'Teks abu-abu tipis sulit dibaca oleh pengguna dengan penglihatan rendah, dan juga oleh siapa pun di bawah sinar matahari.',
        en: 'Thin grey text is hard to read for low-vision users, and for anyone in bright sunlight.',
      },
      how: {
        id: [
          'Cek dengan DevTools atau alat kontras, di mode terang dan gelap.',
          'Status error: tambahkan ikon atau teks, bukan hanya warna merah.',
        ],
        en: [
          'Check with DevTools or a contrast tool, in both light and dark mode.',
          'Error states: add an icon or text, not just red color.',
        ],
      },
      tags: ['contrast', 'color', 'wcag', 'dark mode'],
    },
    {
      id: 'a11y-forms',
      priority: 'must',
      title: { id: 'Form yang aksesibel', en: 'Accessible forms' },
      summary: {
        id: 'Setiap input punya label, error dijelaskan dalam teks dan terhubung ke field-nya.',
        en: 'Every input has a label, and errors are described in text and linked to their field.',
      },
      why: {
        id: 'Placeholder bukan label: hilang saat mengetik dan sering tidak dibacakan. Error yang hanya berupa border merah tidak terdeteksi screen reader.',
        en: 'Placeholders are not labels: they vanish while typing and often aren’t announced. Errors shown only as a red border are invisible to screen readers.',
      },
      how: {
        id: [
          'Hubungkan pesan error dengan aria-describedby dan tandai aria-invalid.',
          'Pakai autocomplete dan inputmode yang tepat (email, tel, numeric).',
          'Fokuskan field pertama yang error saat submit gagal.',
        ],
        en: [
          'Link error messages with aria-describedby and set aria-invalid.',
          'Use the right autocomplete and inputmode (email, tel, numeric).',
          'Focus the first invalid field when submission fails.',
        ],
      },
      tags: ['forms', 'labels', 'errors', 'aria-describedby'],
    },
    {
      id: 'a11y-images-media',
      priority: 'should',
      title: { id: 'Teks alternatif untuk gambar dan media', en: 'Text alternatives for images and media' },
      summary: {
        id: 'Gambar bermakna diberi alt yang menjelaskan isinya; gambar dekoratif diberi alt kosong. Video diberi caption.',
        en: 'Meaningful images get alt text describing them; decorative images get empty alt. Videos get captions.',
      },
      why: {
        id: 'Tanpa alt, screen reader membacakan nama file seperti "IMG_2041.jpg" yang tidak berguna.',
        en: 'Without alt, screen readers read file names like "IMG_2041.jpg", which is useless.',
      },
      how: {
        id: ['Alt menjelaskan fungsi atau isi, bukan "gambar dari…".', 'Ikon tombol tanpa teks butuh aria-label.'],
        en: ['Alt text describes purpose or content, not "image of…".', 'Icon-only buttons need an aria-label.'],
      },
      tags: ['alt text', 'captions', 'icons', 'media'],
    },
    {
      id: 'a11y-target-motion',
      priority: 'should',
      title: { id: 'Target sentuh besar dan hormati preferensi gerak', en: 'Large touch targets and respect motion preferences' },
      summary: {
        id: 'Target sentuh minimal 24×24 px (lebih baik 44×44), dan kurangi animasi saat prefers-reduced-motion aktif.',
        en: 'Touch targets at least 24×24 px (44×44 is better), and reduce animation when prefers-reduced-motion is on.',
      },
      why: {
        id: 'Tombol kecil sulit diklik di HP dan oleh pengguna dengan tremor. Animasi berlebihan bisa memicu pusing.',
        en: 'Small buttons are hard to hit on phones and for users with tremors. Excessive motion can trigger dizziness.',
      },
      how: {
        id: ['Perluas area klik dengan padding, bukan memperbesar ikon.', 'Bungkus animasi besar dengan @media (prefers-reduced-motion: reduce).'],
        en: ['Enlarge hit areas with padding instead of bigger icons.', 'Wrap large animations in @media (prefers-reduced-motion: reduce).'],
      },
      tags: ['touch target', 'mobile', 'reduced motion', 'animation'],
    },
    {
      id: 'a11y-testing',
      priority: 'should',
      title: { id: 'Uji aksesibilitas secara otomatis dan manual', en: 'Test accessibility automatically and manually' },
      summary: {
        id: 'Jalankan axe di CI, lalu uji manual dengan keyboard dan screen reader untuk alur utama.',
        en: 'Run axe in CI, then test key flows manually with a keyboard and a screen reader.',
      },
      why: {
        id: 'Alat otomatis hanya menangkap sebagian masalah. Banyak hal (urutan fokus, makna label) hanya terlihat saat dicoba langsung.',
        en: 'Automated tools catch only part of the problems. Many issues (focus order, label meaning) only show up when you try it.',
      },
      how: {
        id: ['Tambahkan @axe-core/playwright di test E2E.', 'Coba alur utama dengan NVDA/VoiceOver/TalkBack.'],
        en: ['Add @axe-core/playwright to E2E tests.', 'Try key flows with NVDA/VoiceOver/TalkBack.'],
      },
      references: [{ label: 'WCAG 2.2 Quick Reference', url: 'https://www.w3.org/WAI/WCAG22/quickref/' }],
      tags: ['axe', 'screen reader', 'testing', 'wcag'],
    },
  ],
};

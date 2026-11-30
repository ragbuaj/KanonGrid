import { describe, expect, it } from 'vitest';
import { agentFilename, toAgentPrompt, type AgentSource } from '../lib/exportAgent';
import { parseProgressFile } from '../lib/progressTransfer';

const l = (id: string, en = id) => ({ id, en });
const NOW = new Date('2026-11-30T10:00:00.000Z');

const auth: AgentSource = {
  id: 'auth',
  name: l('Autentikasi', 'Authentication'),
  practices: [
    { id: 'p-hash', priority: 'must', title: l('Hash password', 'Hash passwords'), summary: l('pakai argon2', 'use argon2'), how: { id: ['cek lib'], en: ['check the library'] } },
    { id: 'p-limit', priority: 'must', title: l('Batasi login', 'Rate limit login'), summary: l('per akun', 'per account') },
    { id: 'p-mfa', priority: 'should', title: l('Dukung MFA', 'Support MFA'), summary: l('totp', 'totp') },
  ],
};

describe('toAgentPrompt', () => {
  const md = toAgentPrompt([auth], { 'p-hash': 'done', 'p-mfa': 'na' }, 'en', NOW);

  it('berisi instruksi tugas dan format balasan yang bisa diimpor', () => {
    expect(md).toContain('# KanonGrid');
    expect(md).toContain('"app": "kanongrid"');
    expect(md).toContain('"version": 2');
    expect(md).toContain('"notes"');
    expect(md).toContain('kanongrid-progress.json');
  });

  it('item terbuka ditulis lengkap dengan ID, ringkasan, dan langkah', () => {
    expect(md).toContain('`p-limit`');
    expect(md).toContain('Rate limit login');
    expect(md).toContain('per account');
  });

  it('langkah "how" ikut kalau detail modul sudah dimuat', () => {
    const open = toAgentPrompt([auth], {}, 'en', NOW);
    expect(open).toContain('check the library');
  });

  it('item selesai dan N/A hanya muncul ringkas sebagai konteks', () => {
    expect(md).toMatch(/\[x\] `p-hash`/);
    expect(md).toMatch(/`p-mfa`.*N\/A/);
    expect(md).not.toContain('check the library'); // p-hash sudah selesai, langkahnya tidak perlu
  });

  it('memuat ringkasan angka progres', () => {
    expect(md).toContain('1 done, 1 N/A, 1 open');
  });

  it('memakai bahasa yang dipilih', () => {
    const id = toAgentPrompt([auth], {}, 'id', NOW);
    expect(id).toContain('Autentikasi');
    expect(id).toContain('pakai argon2');
    expect(id).not.toContain('Rate limit login');
  });

  it('contoh JSON di prompt bisa langsung diimpor kembali', () => {
    const json = md.match(/```json\n([\s\S]*?)```/)?.[1];
    expect(json).toBeTruthy();
    const filled = json!.replace('<ISO-8601 time>', NOW.toISOString()).replace('<item-id>', 'p-limit').replace('<other-item-id>', 'p-mfa');
    const res = parseProgressFile(filled, new Set(['p-hash', 'p-limit', 'p-mfa']));
    expect(res.ok).toBe(true);
  });

  it('contoh JSON membawa catatan yang ikut terimpor', () => {
    const json = md.match(/```json\n([\s\S]*?)```/)?.[1] ?? '';
    const filled = json.replaceAll('<item-id>', 'p-limit').replaceAll('<other-item-id>', 'p-mfa');
    const res = parseProgressFile(filled, new Set(['p-limit', 'p-mfa']));
    expect(res.ok && Object.keys(res.notes ?? {}).sort()).toEqual(['p-limit', 'p-mfa']);
  });

  it('meminta AI menulis bukti atau alasan di "notes"', () => {
    expect(md).toMatch(/`notes`/);
    expect(toAgentPrompt([auth], {}, 'id', NOW)).toMatch(/`notes`/);
  });

  it('catatan yang sudah ada ikut tampil sebagai konteks (satu baris)', () => {
    const withNotes = toAgentPrompt([auth], { 'p-hash': 'done', 'p-mfa': 'na' }, 'en', NOW, {
      'p-hash': 'src/auth/hash.go:42\nargon2id',
      'p-mfa': 'internal tool, SSO only',
      'p-limit': 'nginx limit_req?',
    });
    expect(withNotes).toMatch(/`p-hash`.*src\/auth\/hash\.go:42 argon2id/);
    expect(withNotes).toMatch(/`p-mfa`.*internal tool, SSO only/);
    expect(withNotes).toContain('nginx limit_req?');
  });

  it('contoh JSON memakai ID placeholder, bukan ID item asli', () => {
    const json = md.match(/```json\n([\s\S]*?)```/)?.[1] ?? '';
    expect(json).toContain('<item-id>');
    expect(json).not.toContain('p-hash');
  });

  it('nama file sesuai cakupan dan bahasa', () => {
    expect(agentFilename('auth', 'id')).toBe('kanongrid-ai-auth-id.md');
  });
});

describe('parseProgressFile dari balasan AI', () => {
  const known = new Set(['a', 'b']);
  const body = '{"app":"kanongrid","version":1,"progress":{"a":"done","b":"na"}}';

  it('menerima JSON di dalam blok kode beserta teks di sekitarnya', () => {
    const res = parseProgressFile(`Here is the result:\n\n\`\`\`json\n${body}\n\`\`\`\n\nLet me know!`, known);
    expect(res.ok && res.done).toBe(1);
  });

  it('menerima JSON yang diapit teks tanpa blok kode', () => {
    const res = parseProgressFile(`Hasilnya: ${body} selesai.`, known);
    expect(res.ok && res.na).toBe(1);
  });

  it('melewati blok kode bahasa lain sebelum blok JSON', () => {
    const reply = 'Fix:\n\n```ts\nconst x = { a: 1 };\n```\n\nResult:\n\n```json\n' + body + '\n```';
    expect(parseProgressFile(reply, known).ok).toBe(true);
  });

  it('memilih JSON KanonGrid walau ada JSON lain yang dikutip lebih dulu', () => {
    const reply = 'Evidence:\n```json\n{"timeout": 30}\n```\n\n```json\n' + body + '\n```';
    expect(parseProgressFile(reply, known).ok).toBe(true);
  });

  it('JSON tanpa blok kode tetap terbaca walau ada kurung kurawal setelahnya', () => {
    const res = parseProgressFile(`Hasil: ${body}. Kabari kalau perlu {lainnya}.`, known);
    expect(res.ok).toBe(true);
  });

  it('JSON valid yang bukan KanonGrid tetap dilaporkan wrong-format', () => {
    expect(parseProgressFile('Ini: {"timeout": 30}', known)).toEqual({ ok: false, error: 'wrong-format' });
  });

  it('tetap menolak teks yang bukan JSON', () => {
    expect(parseProgressFile('tidak ada json di sini', known)).toEqual({ ok: false, error: 'invalid-json' });
  });
});

describe('nama proyek di prompt AI', () => {
  it('menyebut nama proyek kalau diberikan', () => {
    expect(toAgentPrompt([auth], {}, 'en', NOW, {}, 'API toko')).toContain('Project: **API toko**');
    expect(toAgentPrompt([auth], {}, 'id', NOW, {}, 'API toko')).toContain('Proyek: **API toko**');
  });

  it('tanpa nama proyek tidak ada baris proyek', () => {
    expect(toAgentPrompt([auth], {}, 'en', NOW)).not.toContain('Project:');
  });

  it('karakter Markdown di nama proyek tidak merusak teks tebal', () => {
    expect(toAgentPrompt([auth], {}, 'en', NOW, {}, 'a**b')).toContain('Project: **a\\*\\*b**');
  });
});

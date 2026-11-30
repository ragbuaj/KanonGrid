#!/usr/bin/env node
/**
 * Server MCP lokal (stdio) untuk KanonGrid. Agen coding bisa membaca checklist dan menulis
 * progres langsung ke `kanongrid-progress.json` di repo yang sedang dikerjakan.
 *
 * Root (folder kerja) = env KANONGRID_ROOT kalau diisi, selain itu process.cwd().
 * Penting: stdout dipakai protokol MCP, jadi log apa pun harus ke stderr.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { resolve } from 'node:path';
import { z } from 'zod';
import { NOTE_MAX } from '../../src/lib/notes';
import { loadCatalog } from './content';
import {
  getModule,
  getPractice,
  listModules,
  listOpenItems,
  MAX_ITEMS_PER_CALL,
  MAX_PATH_LENGTH,
  readProgress,
  searchPractices,
  setProgress,
  ToolError,
} from './tools';

const VERSION = '0.1.0';
const ROOT = resolve(process.env.KANONGRID_ROOT || process.cwd());

const lang = z.enum(['id', 'en']).default('en').describe('Content language: "id" (Indonesian) or "en" (English).');
const path = z
  .string()
  .max(MAX_PATH_LENGTH)
  .optional()
  .describe(
    'Progress file. Default: kanongrid-progress.json in the working directory. Relative paths must stay inside the working directory; absolute paths are used as given.',
  );

function createServer(root: string): McpServer {
  const cat = loadCatalog();
  const server = new McpServer({ name: 'kanongrid', version: VERSION });

  /** Hasil sebagai JSON teks; ToolError dikembalikan sebagai isError supaya agen bisa memperbaiki inputnya. */
  const run = <T>(fn: () => T) => {
    try {
      return { content: [{ type: 'text' as const, text: JSON.stringify(fn(), null, 2) }] };
    } catch (err) {
      if (err instanceof ToolError) return { isError: true, content: [{ type: 'text' as const, text: err.message }] };
      throw err;
    }
  };

  server.registerTool(
    'list_modules',
    {
      title: 'List checklist modules',
      description: 'List all KanonGrid system design modules with their practice count and number of "must" practices.',
      inputSchema: { lang },
      annotations: { readOnlyHint: true },
    },
    async (a) => run(() => listModules(cat, a.lang)),
  );

  server.registerTool(
    'get_module',
    {
      title: 'Get module practices',
      description: 'Get one module with its practices (id, priority, title, summary).',
      inputSchema: { id: z.string().describe('Module id from list_modules, e.g. "authentication".'), lang },
      annotations: { readOnlyHint: true },
    },
    async (a) => run(() => getModule(cat, a.id, a.lang)),
  );

  server.registerTool(
    'get_practice',
    {
      title: 'Get practice details',
      description: 'Get the full detail of one practice: why, how, what to avoid, a scenario, a code example, and references.',
      inputSchema: { id: z.string().describe('Practice id from get_module or search_practices.'), lang },
      annotations: { readOnlyHint: true },
    },
    async (a) => run(() => getPractice(cat, a.id, a.lang)),
  );

  server.registerTool(
    'search_practices',
    {
      title: 'Search practices',
      description:
        'Search practices by title, summary, and tags. Matches both languages, so "rate limit" also finds Indonesian titles.',
      inputSchema: {
        query: z.string().min(1).describe('Search words, e.g. "password hashing".'),
        lang,
        limit: z.number().int().min(1).max(100).default(20).describe('Maximum number of results.'),
      },
      annotations: { readOnlyHint: true },
    },
    async (a) => run(() => searchPractices(cat, a.query, a.lang, a.limit)),
  );

  server.registerTool(
    'get_progress',
    {
      title: 'Read progress file',
      description:
        'Read the KanonGrid progress file (the web app backup format) from the repository you are working in. A missing file means no progress yet.',
      inputSchema: { path },
      annotations: { readOnlyHint: true },
    },
    async (a) => run(() => readProgress(cat, root, a.path)),
  );

  server.registerTool(
    'list_open_items',
    {
      title: 'List open items',
      description: 'List practices not yet marked done or N/A in the progress file, optionally filtered by module and priority.',
      inputSchema: {
        module: z.string().optional().describe('Only this module id.'),
        priority: z.enum(['must', 'should', 'nice']).optional().describe('Only this priority.'),
        path,
        lang,
      },
      annotations: { readOnlyHint: true },
    },
    async (a) => run(() => listOpenItems(cat, root, a)),
  );

  server.registerTool(
    'set_progress',
    {
      title: 'Record progress',
      description:
        'Mark practices as done or N/A (or clear them with null) and merge into the progress file, keeping it importable by the KanonGrid web app. ' +
        'Put evidence (path/file:line) or the N/A reason in note. All ids are validated first; if any is unknown, nothing is written.',
      inputSchema: {
        items: z
          .array(
            z.object({
              id: z.string().max(200).describe('Practice id.'),
              status: z.enum(['done', 'na']).nullable().describe('"done", "na", or null to clear the status.'),
              note: z
                .string()
                .max(NOTE_MAX)
                .optional()
                .describe('Evidence or N/A reason, max 500 characters. Omit to keep the existing note; "" removes it.'),
            }),
          )
          .min(1)
          .max(MAX_ITEMS_PER_CALL),
        path,
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    },
    async (a) => run(() => setProgress(cat, root, a.items, a.path)),
  );

  return server;
}

async function main() {
  const server = createServer(ROOT);
  await server.connect(new StdioServerTransport());
  console.error(`kanongrid MCP server ${VERSION} ready (root: ${ROOT})`);
}

main().catch((err) => {
  console.error('kanongrid MCP server failed to start:', err);
  process.exit(1);
});

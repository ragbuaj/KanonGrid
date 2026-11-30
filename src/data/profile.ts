/**
 * Pertanyaan profil proyek. Kalau jawabannya "tidak", semua modul di `modules`
 * dianggap tidak relevan dan item yang belum dicentang ditandai N/A.
 * Teks pertanyaan ada di `src/i18n/ui.ts` dengan kunci `profile.q.<id>`.
 */
export interface ProfileQuestion {
  id: string;
  modules: readonly string[];
}

export const PROFILE_QUESTIONS = [
  { id: 'payments', modules: ['payment'] },
  { id: 'multiTenant', modules: ['multi-tenancy'] },
  { id: 'mobileOffline', modules: ['mobile-offline'] },
  { id: 'ai', modules: ['ai-llm'] },
  { id: 'realtime', modules: ['realtime'] },
  { id: 'dataPipeline', modules: ['data-pipeline'] },
  { id: 'media', modules: ['media-processing'] },
  { id: 'multiRegion', modules: ['multi-region'] },
] as const satisfies readonly ProfileQuestion[];

export type QuestionId = (typeof PROFILE_QUESTIONS)[number]['id'];

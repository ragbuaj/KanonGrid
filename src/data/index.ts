import { aiLlm } from './modules/aiLlm';
import { apiDesign } from './modules/apiDesign';
import { architecture } from './modules/architecture';
import { authentication } from './modules/authentication';
import { authorization } from './modules/authorization';
import { backgroundJobs } from './modules/backgroundJobs';
import { caching } from './modules/caching';
import { database } from './modules/database';
import { deployment } from './modules/deployment';
import { distributedTransactions } from './modules/distributedTransactions';
import { fileStorage } from './modules/fileStorage';
import { finops } from './modules/finops';
import { incidentManagement } from './modules/incidentManagement';
import { messaging } from './modules/messaging';
import { multiRegion } from './modules/multiRegion';
import { notification } from './modules/notification';
import { observability } from './modules/observability';
import { payment } from './modules/payment';
import { privacy } from './modules/privacy';
import { rateLimiting } from './modules/rateLimiting';
import { realtime } from './modules/realtime';
import { reliability } from './modules/reliability';
import { scalability } from './modules/scalability';
import { search } from './modules/search';
import { security } from './modules/security';
import { testing } from './modules/testing';
import { webhooks } from './modules/webhooks';
import type { Module } from './types';

/** Urutan di sini = urutan tampil di sidebar dan beranda (dari fondasi ke operasional). */
export const modules: Module[] = [
  authentication,
  authorization,
  security,
  apiDesign,
  architecture,
  rateLimiting,
  database,
  caching,
  scalability,
  reliability,
  multiRegion,
  messaging,
  backgroundJobs,
  distributedTransactions,
  realtime,
  webhooks,
  observability,
  incidentManagement,
  fileStorage,
  search,
  payment,
  notification,
  aiLlm,
  privacy,
  testing,
  finops,
  deployment,
];

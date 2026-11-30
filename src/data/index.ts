import { apiDesign } from './modules/apiDesign';
import { authentication } from './modules/authentication';
import { authorization } from './modules/authorization';
import { backgroundJobs } from './modules/backgroundJobs';
import { caching } from './modules/caching';
import { database } from './modules/database';
import { deployment } from './modules/deployment';
import { fileStorage } from './modules/fileStorage';
import { messaging } from './modules/messaging';
import { notification } from './modules/notification';
import { observability } from './modules/observability';
import { payment } from './modules/payment';
import { privacy } from './modules/privacy';
import { rateLimiting } from './modules/rateLimiting';
import { reliability } from './modules/reliability';
import { scalability } from './modules/scalability';
import { search } from './modules/search';
import { security } from './modules/security';
import { testing } from './modules/testing';
import type { Module } from './types';

/** Urutan di sini = urutan tampil di sidebar dan beranda (dari fondasi ke operasional). */
export const modules: Module[] = [
  authentication,
  authorization,
  security,
  apiDesign,
  rateLimiting,
  database,
  caching,
  scalability,
  reliability,
  messaging,
  backgroundJobs,
  observability,
  fileStorage,
  search,
  payment,
  notification,
  privacy,
  testing,
  deployment,
];

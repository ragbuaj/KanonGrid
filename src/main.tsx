import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Setelah ada deploy baru, file chunk lama hilang dari GitHub Pages. Kalau tab lama gagal memuatnya,
// muat ulang halaman sekali supaya mendapat versi terbaru (dibatasi sekali per menit agar tidak loop).
window.addEventListener('vite:preloadError', (event) => {
  const KEY = 'kanongrid.reloadedAt';
  const last = Number(sessionStorage.getItem(KEY) ?? 0);
  if (Date.now() - last > 60_000) {
    sessionStorage.setItem(KEY, String(Date.now()));
    event.preventDefault();
    window.location.reload();
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

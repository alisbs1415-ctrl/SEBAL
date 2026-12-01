import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {initPWAInstallCapture} from './hooks/usePWAInstall.ts';
import './index.css';

initPWAInstallCapture();

if (import.meta.env.DEV) {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const reg of registrations) {
        void reg.unregister();
      }
    });
  }
} else {
  const SW_RELOAD_FLAG = 'sebal_sw_reloaded_at';
  let hadController = Boolean(navigator.serviceWorker?.controller);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) {
        hadController = true;
        return;
      }
      try {
        const lastReload = Number(sessionStorage.getItem(SW_RELOAD_FLAG) || '0');
        if (Date.now() - lastReload < 10_000) return;
        sessionStorage.setItem(SW_RELOAD_FLAG, String(Date.now()));
      } catch {
        // ignore sessionStorage restrictions
      }
      window.location.reload();
    });
  }

  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      const checkForUpdate = () => {
        registration.update().catch(() => {});
      };
      window.setInterval(checkForUpdate, 60_000);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          checkForUpdate();
        }
      });
      window.addEventListener('online', checkForUpdate);
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);

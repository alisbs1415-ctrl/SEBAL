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
  const UPDATE_REAUTH_KEY = 'sebal_update_reauth_required';
  const SAVED_AUTH_KEY = 'sebal_auth_saved_v1';
  const TAB_AUTH_KEY = 'sebal_auth_session_v1';
  let hadController = Boolean(navigator.serviceWorker?.controller);

  const markUpdateReauthPending = () => {
    try {
      localStorage.setItem(UPDATE_REAUTH_KEY, '1');
      localStorage.removeItem(SAVED_AUTH_KEY);
      sessionStorage.removeItem(TAB_AUTH_KEY);
    } catch {
      // ignore storage restrictions
    }
  };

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
      markUpdateReauthPending();
      window.location.reload();
    });
  }

  const checkLiveBundleUpdate = async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    const currentScript = document
      .querySelector('script[type="module"][src*="/assets/index-"]')
      ?.getAttribute('src');
    if (!currentScript) return;
    try {
      const res = await fetch(`/?_v=${Date.now()}`, {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (!res.ok || res.redirected || res.url.includes('__cookie_check')) return;
      const html = await res.text();
      const match = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
      if (match && match[1] && match[1] !== currentScript) {
        const lastReload = Number(sessionStorage.getItem(SW_RELOAD_FLAG) || '0');
        if (Date.now() - lastReload < 15_000) return;
        sessionStorage.setItem(SW_RELOAD_FLAG, String(Date.now()));
        markUpdateReauthPending();
        if ('caches' in window) {
          const names = await caches.keys();
          await Promise.all(names.map((n) => caches.delete(n)));
        }
        window.location.reload();
      }
    } catch {
      // ignore offline/transient errors
    }
  };

  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      const checkForUpdate = () => {
        registration.update().catch(() => {});
        void checkLiveBundleUpdate();
      };
      window.setTimeout(checkForUpdate, 1500);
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

import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';

const COOKIE_NAME = 'googtrans';

function getStoredLanguage() {
  if (typeof document === 'undefined') return 'en';
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!match) return 'en';
  const val = decodeURIComponent(match[1] || '');
  return val.endsWith('/es') ? 'es' : 'en';
}

function setGoogleTranslateCookie(lang) {
  const value = lang === 'es' ? '/en/es' : '/en/en';
  const hostname = window.location.hostname;
  document.cookie = `${COOKIE_NAME}=${value}; path=/; max-age=31536000`;
  if (hostname && hostname !== 'localhost' && !/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
    document.cookie = `${COOKIE_NAME}=${value}; path=/; domain=.${hostname}; max-age=31536000`;
  }
}

function ensureGoogleTranslateElement() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (!document.getElementById('google_translate_element')) {
    const holder = document.createElement('div');
    holder.id = 'google_translate_element';
    holder.setAttribute('aria-hidden', 'true');
    holder.style.display = 'none';
    document.body.appendChild(holder);
  }

  if (window.google?.translate?.TranslateElement) {
    return;
  }

  window.googleTranslateElementInit = () => {
    const target = document.getElementById('google_translate_element');
    if (!target || target.childElementCount > 0) return;
    if (window.google?.translate?.TranslateElement) {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages: 'en,es',
          autoDisplay: false,
        },
        'google_translate_element'
      );
    }
  };

  if (!document.getElementById('google-translate-script')) {
    const script = document.createElement('script');
    script.id = 'google-translate-script';
    script.src =
      'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.body.appendChild(script);
  }
}

export default function LanguageSwitcher({ variant = 'topbar' }) {
  const [lang, setLang] = useState(getStoredLanguage);

  useEffect(() => {
    if (getStoredLanguage() === 'es') {
      ensureGoogleTranslateElement();
    }
  }, []);

  const applyLanguage = (nextLang) => {
    setLang(nextLang);
    setGoogleTranslateCookie(nextLang);

    const triggerCombo = () => {
      const combo = document.querySelector('.goog-te-combo');
      if (!combo) return false;
      combo.value = nextLang;
      combo.dispatchEvent(new Event('change'));
      return true;
    };

    if (!triggerCombo()) {
      ensureGoogleTranslateElement();
      let attempts = 0;
      const timer = window.setInterval(() => {
        attempts += 1;
        if (triggerCombo() || attempts >= 20) {
          window.clearInterval(timer);
          if (attempts >= 20) {
            window.location.reload();
          }
        }
      }, 150);
    }
  };

  return (
    <div
      className={`lang-switcher lang-switcher-${variant} notranslate`}
      translate="no"
      role="group"
      aria-label="Language selector"
    >
      <Globe size={13} aria-hidden="true" className="lang-switcher-icon" />
      <button
        type="button"
        className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
        onClick={() => applyLanguage('en')}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
      <span className="lang-divider" aria-hidden="true">
        |
      </span>
      <button
        type="button"
        className={`lang-btn ${lang === 'es' ? 'active' : ''}`}
        onClick={() => applyLanguage('es')}
        aria-pressed={lang === 'es'}
      >
        ES
      </button>
    </div>
  );
}

import en from '../locales/en';
import es from '../locales/es';
import de from '../locales/de';
import fr from '../locales/fr';
import nl from '../locales/nl';
import pt from '../locales/pt';
import ru from '../locales/ru';
import uk from '../locales/uk';

export class LocalizationService {

    // tech dict
  static locales = { en, es, de, fr, nl, pt, ru, uk };

  // ui dict (language selector)
  static availableLanguages = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
    { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'nl', label: 'Nederlands', flag: '🇳🇱' },
    { code: 'pt', label: 'Português', flag: '🇵🇹' },
    { code: 'ru', label: 'Русский', flag: '🇰🇵' },
    { code: 'uk', label: 'Українська', flag: '🇺🇦' }
  ];

  /**
   * Safe detect an initial language of the user
   * @returns {string} Language code (for example, 'ru' or 'en')
   */
  static detectInitialLocale() {
    if (typeof localStorage !== 'undefined') {
      const savedLang = localStorage.getItem('karabas_anykey_lang');
      if (savedLang && Object.hasOwn(this.locales, savedLang)) {
        return savedLang;
      }
    }

    if (typeof navigator === 'undefined' || !navigator.language) {
      return 'en';
    }
    
    const browserLang = navigator.language.split('-')[0].toLowerCase();
    
    if (Object.hasOwn(this.locales, browserLang)) {
      return browserLang;
    }
    
    return 'en';
  }

  /**
   * Returns a language packet by it's code
   * @param {string} code 
   * @returns {Object}
   */
  static getTranslation(code) {
    return this.locales[code] || this.locales['en'];
  }

  /**
   * Sync a current selected language with the browser's cache and DOM tree
   * @param {string} code 
   */
  static syncWithDOM(code) {
    const translation = this.getTranslation(code);

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('karabas_anykey_lang', code);
    }
    
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.setAttribute('lang', code);
      document.title = translation.title || 'Karabas Anykey Wizard';
    }
  }
}

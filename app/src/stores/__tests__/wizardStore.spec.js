import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useWizardStore } from '../wizardStore';

describe('useWizardStore — Локализация и автоопределение языка', () => {
  
  beforeEach(() => {
    // Инициализируем чистый экземпляр Pinia перед каждым тестом
    setActivePinia(createPinia());
  });

  it('должен включить русский язык, если navigator.language возвращает ru-RU', () => {
    // Подменяем системный объект navigator в виртуальном браузере jsdom
    vi.stubGlobal('navigator', { language: 'ru-RU' });

    const store = useWizardStore();
    
    expect(store.currentLocale).toBe('ru');
    expect(store.$t.buttons.next).toBe('Вперед');
  });

  it('должен упасть в дефолтный английский язык (fallback), если браузер на испанском', () => {
    vi.stubGlobal('navigator', { language: 'es-ES' });

    const store = useWizardStore();

    expect(store.currentLocale).toBe('en');
    expect(store.$t.buttons.next).toBe('Next');
  });

  it('должен корректно переключать язык туда-обратно при вызове toggleLocale()', () => {
    vi.stubGlobal('navigator', { language: 'en-US' });
    const store = useWizardStore();

    expect(store.currentLocale).toBe('en');
    
    // Переключаем на русский
    store.toggleLocale();
    expect(store.currentLocale).toBe('ru');
    expect(store.$t.buttons.back).toBe('Назад');

    // Переключаем обратно на английский
    store.toggleLocale();
    expect(store.currentLocale).toBe('en');
    expect(store.$t.buttons.back).toBe('Back');
  });

  it('должен динамически переводить справочник шагов в стэппере при смене языка', () => {
    vi.stubGlobal('navigator', { language: 'ru-RU' });
    const store = useWizardStore();

    // На русском языке первый шаг в стэппере
    expect(store.stepsDictionary[0].title).toBe('Параметры');

    // Переключаем локаль
    store.toggleLocale();
    
    // Проверяем, что computed-свойство стэппера мгновенно пересчиталось на английский
    expect(store.stepsDictionary[0].title).toBe('Params');
  });

});

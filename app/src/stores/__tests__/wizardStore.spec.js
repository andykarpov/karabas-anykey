import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useWizardStore } from '../wizardStore';
import { LocalizationService } from '../../services/localization';
import { nextTick } from 'vue';

describe('useWizardStore — Локализация через Сервисный слой', () => {
  
  beforeEach(() => {
    setActivePinia(createPinia());

    const storeMock = {};
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key) => storeMock[key] || null),
      setItem: vi.fn((key, value) => { storeMock[key] = value.toString(); })
    });
  });

  it('должен подгружать метаданные availableLanguages из сервиса локализации', () => {
    const store = useWizardStore();
    expect(store.availableLanguages).toStrictEqual(LocalizationService.availableLanguages);
    expect(store.availableLanguages.length).toBeGreaterThan(2);
  });

  it('должен корректно изменять язык при вызове setLocale() и сохранять его в LocalStorage', async () => {
    vi.stubGlobal('navigator', { language: 'en-US' });
    const store = useWizardStore();

    store.setLocale('de');

    // Ждем, пока асинхронный watch в Pinia отработает и вызовет LocalizationService.syncWithDOM
    await nextTick();
    
    expect(store.currentLocale).toBe('de');
    expect(store.$t.steps.step1.title).toBe('Parameter'); // Проверяем, что подгрузился немецкий
    expect(localStorage.setItem).toHaveBeenLastCalledWith('karabas_anykey_lang', 'de');
  });

  it('должен динамически пересчитывать заголовок стэппера при смене языка', async () => {
    vi.stubGlobal('navigator', { language: 'ru-RU' });
    const store = useWizardStore();
    store.nextStep();
    expect(store.currentStepTitle).toBe('Основные параметры модели');

    store.setLocale('en');
    await nextTick(); // Ждем обновления computed зависимостей
    expect(store.currentStepTitle).toBe('General configuration');
  });
});

describe('useWizardStore — Локализация и автоопределение языка', () => {
  
  beforeEach(() => {
    setActivePinia(createPinia());

    // ФЕЙКОВЫЙ LOCALSTORAGE ДЛЯ ТЕСТОВ: Создаем простейший мок-объект в ОЗУ
    const storeMock = {};
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key) => storeMock[key] || null),
      setItem: vi.fn((key, value) => { storeMock[key] = value.toString(); }),
      removeItem: vi.fn((key) => { delete storeMock[key]; }),
      clear: vi.fn(() => { for (const k in storeMock) delete storeMock[k]; })
    });
  });

/*  it('должен успешно записывать выбранный язык в LocalStorage при вызове setLocale', () => {
    vi.stubGlobal('navigator', { language: 'en-US' });
    const store = useWizardStore();

    store.setLocale('es');
    
    // Проверяем, что мок-функция была вызвана с правильными параметрами
    expect(localStorage.setItem).toHaveBeenLastCalledWith('karabas_anykey_lang', 'es');
  });
*/

  it('должен включить русский язык, если navigator.language возвращает ru-RU', () => {
    // Подменяем системный объект navigator в виртуальном браузере jsdom
    vi.stubGlobal('navigator', { language: 'ru-RU' });

    const store = useWizardStore();
    
    expect(store.currentLocale).toBe('ru');
    expect(store.$t.buttons.next).toBe('Вперед');
  });

  it('должен упасть в дефолтный английский язык (fallback), если браузер на китайском', () => {
    vi.stubGlobal('navigator', { language: 'ch-CH' });

    const store = useWizardStore();

    expect(store.currentLocale).toBe('en');
    expect(store.$t.buttons.next).toBe('Next');
  });

  it('должен корректно переключать язык при вызове setLocale()', () => {
    vi.stubGlobal('navigator', { language: 'en-US' });
    const store = useWizardStore();

    expect(store.currentLocale).toBe('en');
    
    // Переключаем на русский
    store.setLocale('ru');
    expect(store.currentLocale).toBe('ru');
    expect(store.$t.buttons.back).toBe('Назад');

    // Переключаем обратно на английский
    store.setLocale('en');
    expect(store.currentLocale).toBe('en');
    expect(store.$t.buttons.back).toBe('Back');
  });

  it('должен динамически переводить справочник шагов в стэппере при смене языка', () => {
    vi.stubGlobal('navigator', { language: 'ru-RU' });
    const store = useWizardStore();

    // На русском языке первый шаг в стэппере
    expect(store.stepsDictionary[0].title).toBe('Параметры');

    // Переключаем локаль
    store.setLocale('en');
    
    // Проверяем, что computed-свойство стэппера мгновенно пересчиталось на английский
    expect(store.stepsDictionary[0].title).toBe('Params');
  });

});

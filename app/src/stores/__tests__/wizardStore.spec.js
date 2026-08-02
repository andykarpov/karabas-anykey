import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useWizardStore } from '../wizardStore';
import { LocalizationService } from '../../services/localization';
import { nextTick } from 'vue';

describe('wizardStore localization by service layer', () => {
  
  beforeEach(() => {
    setActivePinia(createPinia());

    const storeMock = {};
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key) => storeMock[key] || null),
      setItem: vi.fn((key, value) => { storeMock[key] = value.toString(); })
    });
  });

  it('should load metadata from the localization service', () => {
    const store = useWizardStore();
    expect(store.availableLanguages).toStrictEqual(LocalizationService.availableLanguages);
    expect(store.availableLanguages.length).toBeGreaterThan(2);
  });

  it('should change language by setLocale() call and save it to the LocalStorage', async () => {
    vi.stubGlobal('navigator', { language: 'en-US' });
    const store = useWizardStore();

    store.setLocale('de');

    // waiting for pinta watch to complete syncWithDOM
    await nextTick();
    
    expect(store.currentLocale).toBe('de');
    expect(store.$t.steps.step1.title).toBe('Parameter');
    expect(localStorage.setItem).toHaveBeenLastCalledWith('karabas_anykey_lang', 'de');
  });

  it('should dynamically update the stepper header while changing language', async () => {
    vi.stubGlobal('navigator', { language: 'ru-RU' });
    const store = useWizardStore();
    store.nextStep();
    expect(store.currentStepTitle).toBe('Основные параметры модели');

    store.setLocale('en');
    await nextTick();
    expect(store.currentStepTitle).toBe('General configuration');
  });
});

describe('wizardStore localization and language auto-detectgion', () => {
  
  beforeEach(() => {
    setActivePinia(createPinia());

    // LocalStorage mock
    const storeMock = {};
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key) => storeMock[key] || null),
      setItem: vi.fn((key, value) => { storeMock[key] = value.toString(); }),
      removeItem: vi.fn((key) => { delete storeMock[key]; }),
      clear: vi.fn(() => { for (const k in storeMock) delete storeMock[k]; })
    });
  });

  it('should set russian if navigator.language=ru-RU', () => {
    vi.stubGlobal('navigator', { language: 'ru-RU' });

    const store = useWizardStore();
    
    expect(store.currentLocale).toBe('ru');
    expect(store.$t.buttons.next).toBe('Вперед');
  });

  it('should set to english (fallback) if navigator.language=ch-CH', () => {
    vi.stubGlobal('navigator', { language: 'ch-CH' });

    const store = useWizardStore();

    expect(store.currentLocale).toBe('en');
    expect(store.$t.buttons.next).toBe('Next');
  });

  it('should change language by setLocale()', () => {
    vi.stubGlobal('navigator', { language: 'en-US' });
    const store = useWizardStore();

    expect(store.currentLocale).toBe('en');
    
    store.setLocale('ru');
    expect(store.currentLocale).toBe('ru');
    expect(store.$t.buttons.back).toBe('Назад');

    store.setLocale('en');
    expect(store.currentLocale).toBe('en');
    expect(store.$t.buttons.back).toBe('Back');
  });

  it('should translate stepper', () => {
    vi.stubGlobal('navigator', { language: 'ru-RU' });
    const store = useWizardStore();

    expect(store.stepsDictionary[0].title).toBe('Параметры');
    store.setLocale('en');
    expect(store.stepsDictionary[0].title).toBe('Params');
  });

});

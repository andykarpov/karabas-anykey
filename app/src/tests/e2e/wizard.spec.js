import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

test.describe('Приемочные тесты Keyboard Matrix Wizard', () => {

  test.beforeEach(async ({ page }) => {
    // Открываем главную страницу перед каждым тестом
    await page.goto('/');
  });

  test('Должен отображать экран приветствия с двумя панелями', async ({ page }) => {
    // Проверяем наличие заголовков панелей
    await expect(page.locator('h2:has-text("Создать новую конфигурацию")')).toBeVisible();
    await expect(page.locator('h2:has-text("Быстрая загрузка JSON")')).toBeVisible();
  });

  test('Должен успешно проходить Шаг 1 и активировать стэппер прогресса', async ({ page }) => {
    // 1. Кликаем по кнопке старта визарда
    await page.click('button:has-text("Запустить Визард")');

    // 2. Мы должны оказаться на Шаге 1. Проверяем заголовок этапа в субтитре
    //await expect(page.locator('text=Название модели клавиатуры')).toBeVisible();

    // 3. Вводим название модели клавиатуры
    await page.fill('input[type="text"]', 'Karabas Spec 48');

    // 4. Вводим количество клавиш
    await page.fill('input[type="number"]', '40');

    // 5. Кнопка "Вперед" в футере должна стать активной. Кликаем.
    const nextButton = page.locator('footer button:has-text("Вперед")');
    await expect(nextButton).toBeEnabled();
    await nextButton.click();

    // 6. Мы должны переместиться на Шаг 2 (Матрица)
    await expect(page.locator('text=Конфигурация рядов клавиатуры')).toBeVisible();
    
    // Проверяем, что в стэппере первая нода получила зеленый цвет пройденного этапа (в Pico/Tailwind)
    // или просто проверяем смену цифр
    await expect(page.locator('text=Этап 2')).toBeVisible();
  });

  test('Должен валидировать Drag-and-Drop загрузку готового JSON файла пресета', async ({ page }) => {
    // Сформируем временный валидный тестовый конфиг на диске
    const testConfigPath = path.resolve('tests/e2e/test_config.json');
    const mockConfig = {
      modelName: "Direct Keyboard",
      totalKeys: 2,
      rowsCount: 1,
      rowLayouts: [2],
      matrixMap: [{ keyIndex: 0, pinA: 4, pinB: 11 }, { keyIndex: 1, pinA: 4, pinB: 12 }],
      hidLayers: { base: ["A", "B"], fn: ["NONE", "NONE"] }
    };
    
    // Создаем директорию и записываем файл
    fs.mkdirSync(path.dirname(testConfigPath), { recursive: true });
    fs.writeFileSync(testConfigPath, JSON.stringify(mockConfig));

    // Направляем загрузку файла в скрытый инпут внутри QuickUploadPanel
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.click('button:has-text("Обзор файлов...")');
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(testConfigPath);

    // Проверяем, что плашка предпросмотра считала имя модели из файла
    await expect(page.locator('text=Валидный конфиг: Direct Keyboard')).toBeVisible();

    // Проверяем появление кнопки перехода к редактированию макросов
    const editButton = page.locator('button:has-text("Изменить раскладку")');
    await expect(editButton).toBeVisible();
    
    // Кликаем по ней — визард должен прыгнуть сразу на Шаг 3 (Макросы)
    await editButton.click();
    await expect(page.locator('text=Назначение USB HID кодов и слоев FN')).toBeVisible();

    // Чистим временный файл после теста
    fs.unlinkSync(testConfigPath);
  });

});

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
    await page.click('button:has-text("Запустить Помощника")');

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

test.describe('Тестирование WebSerial опроса шлейфа через Mock API', () => {

    test('Должен бесшовно проходить Шаг 4 (Опрос) с использованием эмуляции RP2040', async ({ page }) => {
    // 1. Инициализируем СОВМЕСТИМЫЙ мок WebSerial ДО загрузки страницы
    await page.addInitScript(() => {
      let streamController = null;

      // Создаем нативный ReadableStream, который не упадет при вызове .pipeTo()
      const mockReadable = new ReadableStream({
        start(controller) {
          streamController = controller;
        }
      });

      // Перехватываем команды от WritableStream
      const mockWritable = new WritableStream({
        write(chunk) {
          const command = new TextDecoder().decode(chunk).trim();
          console.log(`[Mock Hardware] Получена команда от Vue: ${command}`);

          if (command.startsWith('POLL_KEY_')) {
            const keyIndex = command.replace('POLL_KEY_', '');
            
            // Имитируем физический ответ шлейфа RP2040 через 300мс
            setTimeout(() => {
              const pinA = 0;
              const pinB = parseInt(keyIndex) + 1;
              // Передаем строку с обязательным \n в конце, как ждет readStringUntil на стороне МК/Vue
              const mockResponse = `PIN_A:${pinA},PIN_B:${pinB}\n`;
              
              if (streamController) {
                try {
                  streamController.enqueue(new TextEncoder().encode(mockResponse));
                } catch (e) {
                  console.error("[Mock Hardware Error] Ошибка отправки чанка:", e);
                }
              }
            }, 300);
          }
        }
      });

      // Создаем совместимый объект SerialPort
      const mockPort = {
        open: async (options) => {
          console.log('[Mock Port] Метод open() вызван с параметрами:', options);
          return Promise.resolve();
        },
        close: async () => {
          console.log('[Mock Port] Метод close() вызван.');
          return Promise.resolve();
        },
        // Подкладываем геттеры, которые возвращают наши потоки
        get readable() { return mockReadable; },
        get writable() { return mockWritable; }
      };

      // Перезаписываем глобальный навигатор
      Object.defineProperty(navigator, 'serial', {
        value: {
          requestPort: async () => {
            console.log('[Mock Serial] requestPort() вызван, отдаем фейковую плату.');
            return Promise.resolve(mockPort);
          },
          getPorts: async () => Promise.resolve([mockPort]),
          addEventListener: () => {},
          removeEventListener: () => {}
        },
        configurable: true,
        writable: true
      });
    });

    // 2. Далее идет ваш стандартный сценарий прохождения шагов...
    await page.goto('/');
    await page.click('button:has-text("Запустить Помощника")');
    await page.fill('input[type="text"]', 'Test Matrix Keyboard');
    await page.fill('input[type="number"]', '2');
    await page.click('footer button:has-text("Вперед")');

    // На Шаге 2 (Матрица) заполняем ряды
    await page.fill('input[type="number"] >> nth=0', '1');
    await page.waitForTimeout(100);
    await page.fill('input[type="number"] >> nth=1', '2');
    await page.click('footer button:has-text("Вперед")');

    // На Шаге 3 (Макросы) просто кликаем вперед
    await page.click('footer button:has-text("Вперед")');

    // МЫ НА ШАГЕ 4 (ОПРОС)
    await expect(page.locator('text=Интерактивный опрос шлейфа')).toBeVisible();

    // Кликаем «Подключить контроллер»
    await page.click('button:has-text("Подключить контроллер")');

    // Ищем строку лога с регулярным выражением (игнорируя теги <strong>)
    const logEntry = page.getByText(/успешно связана с пинами шлейфа:\s*\[0\]\s*и\s*\[1\]/i);
    await expect(logEntry).toBeVisible({ timeout: 5000 });
    
    // Ждем автоматического перехода на Финал (Шаг 5)
    await expect(page.locator('text=Анализ топологии и публикация')).toBeVisible({ timeout: 6000 });
    await expect(page.locator('text=Выявлено рядов: 1')).toBeVisible();
  });


});

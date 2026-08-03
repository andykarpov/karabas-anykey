# Karabas AnyKey

**Karabas AnyKey** — это развитие проекта **ZX-Unikeyboard PS/2** на новом железе (RP2040). Основная фишка проекта - веб-конфигуратор, с помощью которого можно задать раскладку для конкретной матрицы, опросить физическую матрицу и залить конфигурацию в RP2040, без единой строчки кода.

В данный момент полноценно уже работает USB клавиатура. PS/2 эмуляцию нужно тестировать.

---

## 🌟 Основные особенности

*   **Web-конфигуратор:** Веб-интерфейс доступен через https://www.karabas.uk/anykey/.
*   **Динамический опрос шлейфа (до 26 пинов):** Микроконтроллер последовательно перебирает все возможные пары замыканий на шлейфе. Логика на фронтенде автоматически вычисляет, какие пины стали строками (Rows), а какие — столбцами (Cols), исключая встречные токи и короткие замыкания.
*   **Гибкая геометрия и слои (FN Layer):** Поддержка клавиатур с нелинейным количеством клавиш в рядах. Полноценная поддержка двух слоев HID-кодов: `Base` (основной) и `FN` (альтернативный, активируемый по удержанию FN кнопки).
*   **Энергонезависимая память (LittleFS):** Итоговая конфигурация прошивается обратно в плату по протоколу **WebSerial API** и сохраняется во внутреннюю файловую систему RP2040. Настройки применяются на лету и сохраняются при отключении питания.

---

## Ревизии плат

### Rev.A

![image](https://github.com/andykarpov/karabas-anykey/blob/master/docs/karabas-anykey-revA-top.png?raw=true)
![image](https://github.com/andykarpov/karabas-anykey/blob/master/docs/karabas-anykey-revA-bottom.png?raw=true)

### Rev.B

![image](https://github.com/andykarpov/karabas-anykey/blob/master/docs/karabas-anykey-revB-top.png?raw=true)
![image](https://github.com/andykarpov/karabas-anykey/blob/master/docs/karabas-anykey-revB-bottom.png?raw=true)

---

## 🚀 Развертывание и Разработка

### Требования
*   Node.js версии 20.x или выше
*   PlatformIO.

### Запуск фронтенда в режиме разработки (HMR)
```bash
# Установка зависимостей
npm install

# Запуск локального сервера с горячей перезагрузкой кода
npm run dev
```

### Запуск тестов
```bash
# Запуск модульных тестов логики (Vitest)
npm run test:unit

# Установка системных браузеров для приемочных тестов
npx playwright install --with-deps chromium

# Запуск сквозных UI тестов (Playwright с эмуляцией WebSerial)
npm run test:e2e
```

### Сборка финального монолитного HTML
```bash
npm run build
```



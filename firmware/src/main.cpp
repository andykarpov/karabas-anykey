/*-------------------------------------------------------------------------------------------------------------------
-- Karabas Anykey
-- https://github.com/andykarpov/karabas-anykey
--
-- RP2040 firmware for Karabas-Anykey
--
-- @author Andy Karpov <andy.karpov@gmail.com>
-- EU, 2026
------------------------------------------------------------------------------------------------------------------*/

#include <Arduino.h>
#include "config.h"
#include "types.h"
#include <ArduinoJson.h>
#include <LittleFS.h>
#include "Adafruit_TinyUSB.h"

int* rowPins = nullptr;
int* colPins = nullptr;
int rowsCount = 0;
int colsCount = 0;
uint8_t matrixState[MAX_ROWS][MAX_COLS]; 

KeyConfig* keys = nullptr;
int totalConfiguredKeys = 0;
bool isPollingMode = false;
bool isFnPressed = false;
uint8_t activeReportCodes[6] = { 0 };
uint8_t activeModifiers = 0;
int activeCount = 0;
uint8_t const desc_hid_report[] = {TUD_HID_REPORT_DESC_KEYBOARD()};

LedMode currentLedMode = LED_NO_CONFIG;
unsigned long lastLedToggle = 0;
bool ledState = false;

unsigned long lastCommandTime = 0;
unsigned long lastDebugPrint = 0;

Adafruit_USBD_HID usb_hid;

void updateLedIndicator() {
  unsigned long currentMillis = millis();
  
  switch (currentLedMode) {
    case LED_WORKING:
      digitalWrite(PIN_LED1, HIGH); // Постоянно горит — всё ок
      break;
      
    case LED_CONFIG_MODE:
      // Редкое мигание: 500мс горит, 500мс не горит
      if (currentMillis - lastLedToggle >= 500) {
        lastLedToggle = currentMillis;
        ledState = !ledState;
        digitalWrite(PIN_LED1, ledState ? HIGH : LOW);
      }
      break;
      
    case LED_NO_CONFIG:
      // Частое аварийное мигание: 100мс горит, 100мс не горит
      if (currentMillis - lastLedToggle >= 100) {
        lastLedToggle = currentMillis;
        ledState = !ledState;
        digitalWrite(PIN_LED1, ledState ? HIGH : LOW);
      }
      break;

    case LED_OFF:
      digitalWrite(PIN_LED1, LOW);
      break;
  }
}

uint8_t getHidCodeFromString(const char* str, bool& isModifier) {

  isModifier = true;
  if (strcmp(str, "LCTRL") == 0)   return KEYBOARD_MODIFIER_LEFTCTRL;   // Маска бита 0
  if (strcmp(str, "LSHIFT") == 0)  return KEYBOARD_MODIFIER_LEFTSHIFT;  // Маска бита 1
  if (strcmp(str, "LALT") == 0)    return KEYBOARD_MODIFIER_LEFTALT;    // Маска бита 2
  if (strcmp(str, "LGUI") == 0)    return KEYBOARD_MODIFIER_LEFTGUI;    // Маска бита 3 (Win/Cmd)
  if (strcmp(str, "RCTRL") == 0)   return KEYBOARD_MODIFIER_RIGHTCTRL;  // Маска бита 4
  if (strcmp(str, "RSHIFT") == 0)  return KEYBOARD_MODIFIER_RIGHTSHIFT; // Маска бита 5
  if (strcmp(str, "RALT") == 0)    return KEYBOARD_MODIFIER_RIGHTALT;   // Маска бита 6
  if (strcmp(str, "RGUI") == 0)    return KEYBOARD_MODIFIER_RIGHTGUI;   // Маска бита 7

  isModifier = false;
  if (strcmp(str, "NONE") == 0) return HID_KEY_NONE;
  if (strcmp(str, "FN") == 0)   return HID_KEY_FN; // special custom key for FN layout
  
  if (strcmp(str, "A") == 0) return HID_KEY_A;
  if (strcmp(str, "B") == 0) return HID_KEY_B;
  if (strcmp(str, "C") == 0) return HID_KEY_C;
  if (strcmp(str, "D") == 0) return HID_KEY_D;
  if (strcmp(str, "E") == 0) return HID_KEY_E;
  if (strcmp(str, "F") == 0) return HID_KEY_F;
  if (strcmp(str, "G") == 0) return HID_KEY_G;
  if (strcmp(str, "H") == 0) return HID_KEY_H;
  if (strcmp(str, "I") == 0) return HID_KEY_I;
  if (strcmp(str, "J") == 0) return HID_KEY_J;
  if (strcmp(str, "K") == 0) return HID_KEY_K;
  if (strcmp(str, "L") == 0) return HID_KEY_L;
  if (strcmp(str, "M") == 0) return HID_KEY_M;
  if (strcmp(str, "N") == 0) return HID_KEY_N;
  if (strcmp(str, "O") == 0) return HID_KEY_O;
  if (strcmp(str, "P") == 0) return HID_KEY_P;
  if (strcmp(str, "Q") == 0) return HID_KEY_Q;
  if (strcmp(str, "R") == 0) return HID_KEY_R;
  if (strcmp(str, "S") == 0) return HID_KEY_S;
  if (strcmp(str, "T") == 0) return HID_KEY_T;
  if (strcmp(str, "U") == 0) return HID_KEY_U;
  if (strcmp(str, "V") == 0) return HID_KEY_V;
  if (strcmp(str, "W") == 0) return HID_KEY_W;
  if (strcmp(str, "X") == 0) return HID_KEY_X;
  if (strcmp(str, "Y") == 0) return HID_KEY_Y;
  if (strcmp(str, "Z") == 0) return HID_KEY_Z;

  if (strcmp(str, "1") == 0) return HID_KEY_1;
  if (strcmp(str, "2") == 0) return HID_KEY_2;
  if (strcmp(str, "3") == 0) return HID_KEY_3;
  if (strcmp(str, "4") == 0) return HID_KEY_4;
  if (strcmp(str, "5") == 0) return HID_KEY_5;
  if (strcmp(str, "6") == 0) return HID_KEY_6;
  if (strcmp(str, "7") == 0) return HID_KEY_7;
  if (strcmp(str, "8") == 0) return HID_KEY_8;
  if (strcmp(str, "9") == 0) return HID_KEY_9;
  if (strcmp(str, "0") == 0) return HID_KEY_0;

  if (strcmp(str, "F1") == 0) return HID_KEY_F1;
  if (strcmp(str, "F2") == 0) return HID_KEY_F2;
  if (strcmp(str, "F3") == 0) return HID_KEY_F3;
  if (strcmp(str, "F4") == 0) return HID_KEY_F4;
  if (strcmp(str, "F5") == 0) return HID_KEY_F5;
  if (strcmp(str, "F6") == 0) return HID_KEY_F6;
  if (strcmp(str, "F7") == 0) return HID_KEY_F7;
  if (strcmp(str, "F8") == 0) return HID_KEY_F8;
  if (strcmp(str, "F9") == 0) return HID_KEY_F9;
  if (strcmp(str, "F10") == 0) return HID_KEY_F10;
  if (strcmp(str, "F11") == 0) return HID_KEY_F11;
  if (strcmp(str, "F12") == 0) return HID_KEY_F12;

  if (strcmp(str, "ENTER") == 0) return HID_KEY_ENTER;
  if (strcmp(str, "ESC") == 0)   return HID_KEY_ESCAPE;
  if (strcmp(str, "SPACE") == 0) return HID_KEY_SPACE;
  if (strcmp(str, "TAB") == 0) return HID_KEY_TAB;
  if (strcmp(str, "CAPS_LOCK") == 0) return HID_KEY_CAPS_LOCK;
  if (strcmp(str, "SCROLL_LOCK") == 0) return HID_KEY_SCROLL_LOCK;
  if (strcmp(str, "NUM_LOCK") == 0) return HID_KEY_NUM_LOCK;

  if (strcmp(str, "LEFT") == 0) return HID_KEY_ARROW_LEFT;
  if (strcmp(str, "RIGHT") == 0) return HID_KEY_ARROW_RIGHT;
  if (strcmp(str, "DOWN") == 0) return HID_KEY_ARROW_DOWN;
  if (strcmp(str, "UP") == 0) return HID_KEY_ARROW_UP;
  if (strcmp(str, "HOME") == 0) return HID_KEY_HOME;
  if (strcmp(str, "END") == 0) return HID_KEY_END;
  if (strcmp(str, "PGUP") == 0) return HID_KEY_PAGE_UP;
  if (strcmp(str, "PGDN") == 0) return HID_KEY_PAGE_DOWN;
  if (strcmp(str, "INS") == 0) return HID_KEY_INSERT;
  if (strcmp(str, "DEL") == 0) return HID_KEY_DELETE;

  if (strcmp(str, "GRAVE") == 0) return HID_KEY_GRAVE;
  if (strcmp(str, "MINUS") == 0) return HID_KEY_MINUS;
  if (strcmp(str, "EQUAL") == 0) return HID_KEY_EQUAL;
  if (strcmp(str, "BSPACE") == 0) return HID_KEY_BACKSPACE;

  if (strcmp(str, "LBRACKET") == 0) return HID_KEY_BRACKET_LEFT;
  if (strcmp(str, "RBRACKET") == 0) return HID_KEY_BRACKET_RIGHT;
  if (strcmp(str, "BACKSLASH") == 0) return HID_KEY_BACKSLASH;

  if (strcmp(str, "SEMICOLON") == 0) return HID_KEY_SEMICOLON;
  if (strcmp(str, "APOSTROPHE") == 0) return HID_KEY_APOSTROPHE;
  if (strcmp(str, "COMMA") == 0) return HID_KEY_COMMA;
  if (strcmp(str, "PERIOD") == 0) return HID_KEY_PERIOD;
  if (strcmp(str, "SLASH") == 0) return HID_KEY_SLASH;

  if (strcmp(str, "PRTSCR") == 0) return HID_KEY_PRINT_SCREEN;
  if (strcmp(str, "PAUSE") == 0) return   HID_KEY_PAUSE;

  // todo: keypad keys

  return HID_KEY_NONE;
}

// Функция применения конфигурации из JSON-строки
void applyConfiguration(const String& jsonString) {
  JsonDocument doc; // Синтаксис ArduinoJson v7 (динамическое ОЗУ)
  DeserializationError error = deserializeJson(doc, jsonString);
  
  if (error) {
    Serial.print("❌ deserializeJson error: ");
    Serial.println(error.f_str());
    currentLedMode = LED_NO_CONFIG;
    return;
  }

  // ОТЛАДКА СТРУКТУРЫ v7: Проверяем физическое наличие ключей в прилетевшем JSON
  if (!doc.containsKey("totalKeys")) Serial.println("⚠ WARNING: 'totalKeys' missing in JSON!");
  if (!doc.containsKey("topology"))  Serial.println("⚠ WARNING: 'topology' missing in JSON!");
  
  totalConfiguredKeys = doc["totalKeys"] | 0; // Защита fallback (| 0)
  
  // Безопасное извлечение массивов в v7 через as<JsonArray>()
  JsonArray rPins = doc["topology"]["rowPins"].as<JsonArray>();
  JsonArray cPins = doc["topology"]["colPins"].as<JsonArray>();
  
  rowsCount = rPins.size();
  colsCount = cPins.size();

  // Логируем в Serial то, что удалось вытащить из JSON
  Serial.print("🔍 Configured Keys read: "); Serial.println(totalConfiguredKeys);
  Serial.print("🔍 Topology Rows parsed: "); Serial.println(rowsCount);
  Serial.print("🔍 Topology Cols parsed: "); Serial.println(colsCount);

  if (totalConfiguredKeys == 0 || rowsCount == 0) {
    Serial.println("🛑 Critial error: totalKeys or rowsCount is ZERO. Aborting setup.");
    currentLedMode = LED_NO_CONFIG;
    return; // Вот тут код раньше молча вылетал в loop()
  }

  // Очистка и перевыделение памяти под топологию
  if (rowPins != nullptr) delete[] rowPins;
  if (colPins != nullptr) delete[] colPins;
  rowPins = new int[rowsCount];
  colPins = new int[colsCount];

  for(int i = 0; i < rowsCount; i++) rowPins[i] = rPins[i];
  for(int i = 0; i < colsCount; i++) colPins[i] = cPins[i];

  // Перевыделение памяти под ключи
  if (keys != nullptr) delete[] keys;
  keys = new KeyConfig[totalConfiguredKeys];

  JsonArray matrixMap = doc["matrixMap"].as<JsonArray>();
  JsonArray baseLayer = doc["hidLayers"]["base"].as<JsonArray>();
  JsonArray fnLayer = doc["hidLayers"]["fn"].as<JsonArray>();

  for (int i = 0; i < totalConfiguredKeys; i++) {
    int pinA = matrixMap[i]["pinA"] | 0;
    int pinB = matrixMap[i]["pinB"] | 0;

    keys[i].rowIdx = -1;
    keys[i].colIdx = -1;
    for(int r = 0; r < rowsCount; r++) { if(rowPins[r] == pinA) { keys[i].rowIdx = r; break; } }
    for(int c = 0; c < colsCount; c++) { if(colPins[c] == pinB) { keys[i].colIdx = c; break; } }

    bool isMod = false;
    // Безопасное чтение строк в v7 через as<const char*>()
    keys[i].baseCode = getHidCodeFromString(baseLayer[i].as<const char*>(), isMod);
    keys[i].isBaseModifier = isMod;
    
    keys[i].fnCode = getHidCodeFromString(fnLayer[i].as<const char*>(), isMod);
    keys[i].isFnModifier = isMod;
  }
  
  currentLedMode = LED_WORKING;
  Serial.println("🚀 SUCCESS: Matrix scanner activated, keyboard operational!");
}

// Загрузка конфигурации из файла во Flash-памяти
void loadConfigFromFile() {
  if (!LittleFS.exists("/config.json")) {
    Serial.println("Config file not found. Waiting for wizard setup...");
    currentLedMode = LED_NO_CONFIG;
    return;
  }

  File configFile = LittleFS.open("/config.json", "r");
  if (!configFile) {
    Serial.println("Failed to open config file");
    currentLedMode = LED_NO_CONFIG;
    return;
  }

  String jsonString = configFile.readString();
  configFile.close();

  Serial.println("--- [RAW FLASH LITTLEFS CONTENT] ---");
  Serial.print("File size on disk: "); Serial.print(jsonString.length()); Serial.println(" bytes.");
  Serial.println("Content:");
  Serial.println(jsonString); // Позволит увидеть, не обрезана ли строка на полуслове
  Serial.println("------------------------------------");

  Serial.println("Config loaded from Flash memory successfully.");
  applyConfiguration(jsonString);

  // Если конфигурация успешно применилась в RAM и содержит кнопки
  if (totalConfiguredKeys > 0) {
    currentLedMode = LED_WORKING; // Переключаем LED в режим постоянного свечения
  } else {
    currentLedMode = LED_NO_CONFIG;
  }
}

// Запись новой конфигурации в файл во Flash-памяти
void saveConfigToFile(const String& jsonString) {
  File configFile = LittleFS.open("/config.json", "w");
  if (!configFile) {
    Serial.println("ERROR: Failed to open config file for writing");
    return;
  }

  if (configFile.print(jsonString)) {
    Serial.println("SUCCESS: Config written to LittleFS Flash");
  } else {
    Serial.println("ERROR: Config write failed");
  }
  configFile.close();
}

void resetAllPins() {
  for (int i = 0; i < TOTAL_PINS; i++) {
    pinMode(RIBBON_PINS[i], INPUT);
  }
}

// Функция динамического сканирования абсолютно всех возможных комбинаций пар
void scanAllPairs() {
  for (int i = 0; i < TOTAL_PINS; i++) {
    pinMode(RIBBON_PINS[i], OUTPUT);
    digitalWrite(RIBBON_PINS[i], LOW);
    
    for (int j = 0; j < TOTAL_PINS; j++) {
      if (i != j) pinMode(RIBBON_PINS[j], INPUT_PULLUP);
    }
    
    delayMicroseconds(30);

    for (int j = 0; j < TOTAL_PINS; j++) {
      if (i != j && digitalRead(RIBBON_PINS[j]) == LOW) {
        
        // 1. Сразу переводим сканирующий пин i в режим входа с подтяжкой,
        // чтобы убрать принудительный ноль из линии перед проверкой отпускания
        pinMode(RIBBON_PINS[i], INPUT_PULLUP);
        delayMicroseconds(10); // стабилизация

        // 2. ЖЕСТКОЕ ОЖИДАНИЕ ОТПУСКАНИЯ КНОПКИ
        // Цикл крутится до тех пор, пока ХОТЯ БЫ ОДИН из пинов замкнут (равен LOW)
        unsigned long startWait = millis();
        while ((digitalRead(RIBBON_PINS[i]) == LOW || digitalRead(RIBBON_PINS[j]) == LOW)) {
          delay(5);
          
          // Защитный таймаут 2 секунды (на случай если пины закорочены физически)
          if (millis() - startWait > 2000) {
            Serial.println("DEBUG_WARN: Key release timeout!");
            break; 
          }
        }

        // 3. Только после того, как контакты РАЗОМКНУЛИСЬ, отправляем отчет во Vue
        Serial.print("PIN_A:"); Serial.print(i);
        Serial.print(",PIN_B:"); Serial.println(j);
        
        // 4. Дополнительный аппаратный дебаунс (пауза 50мс против дребезга при отпускании)
        delay(50);
        
        resetAllPins();
        return; 
      }
    }
    pinMode(RIBBON_PINS[i], INPUT);
  }
}

void setup()
{
  pinMode(PIN_BTN1, INPUT_PULLUP); 
  pinMode(PIN_LED1, OUTPUT); digitalWrite(PIN_LED1, HIGH);
  pinMode(PIN_EXT1, INPUT_PULLUP);
  pinMode(PIN_EXT2, INPUT_PULLUP);
  resetAllPins();

  usb_hid.setPollInterval(2);
  usb_hid.setReportDescriptor(desc_hid_report, sizeof(desc_hid_report));
  usb_hid.begin();

  // Даем питанию на плате стабилизироваться перед опросом кнопки
  delay(50);

  if (!LittleFS.begin()) {
    Serial.println("LittleFS Mount Failed. Formatting partition...");
    LittleFS.format();
    LittleFS.begin();
  }

#if WAIT_SERIAL
  while ( !Serial ) yield();   // wait for native usb
#endif

  Serial.begin(115200);

  // ПРОВЕРКА ХАРДВЕРНОЙ КНОПКИ CFG ПРИ СТАРТЕ ПЛАТЫ
  if (digitalRead(PIN_BTN1) == LOW) {
    // Пользователь зажал PIN_BTN1 во время подачи питания / ребута
    Serial.println("FACTORY RESET: PIN_BTN1 detected LOW at startup.");
    
    // Показываем визуально, что сброс начался (быстрое мерцание в течение 1 сек)
    for(int i=0; i<10; i++) {
      digitalWrite(PIN_LED1, HIGH); delay(50);
      digitalWrite(PIN_LED1, LOW);  delay(50);
    }
    
    // Удаляем файл конфигурации, если он существовал
    if (LittleFS.exists("/config.json")) {
      LittleFS.remove("/config.json");
      Serial.println("SUCCESS: Configuration deleted from LittleFS.");
    }
    
    // Оставляем плату в дефолтном состоянии без загрузки
    currentLedMode = LED_NO_CONFIG;
  } else {
    // Обычный старт: загружаем конфиг из LittleFS
    loadConfigFromFile();
  }

  resetAllPins();
}

void setup1() {
  // nothing yet
}

void loop()
{
  updateLedIndicator();

  static bool prev_btn1 = false;
  bool btn1 = !digitalRead(PIN_BTN1);

  if (Serial.available() > 0) {
    String command = Serial.readStringUntil('\n');
    command.trim();

    if (command == "START_CONFIG") {
      isPollingMode = true;
      currentLedMode = LED_CONFIG_MODE;
      
      // Полностью блокируем HID-репорты клавиатуры, обнуляя и очищая рабочую матрицу
      totalConfiguredKeys = 0;
      rowsCount = 0;
      colsCount = 0;
      if (keys != nullptr) { delete[] keys; keys = nullptr; }
      if (rowPins != nullptr) { delete[] rowPins; rowPins = nullptr; }
      if (colPins != nullptr) { delete[] colPins; colPins = nullptr; }
      
      resetAllPins(); // Переводим все 26 пинов шлейфа в безопасный INPUT (Hi-Z)
      Serial.println("READY: Configuration mode started. RAM cleared.");
    }
    else if (command.indexOf("POLL_KEY_") >= 0) {
      isPollingMode = true;
      // Очищаем входной буфер UART от возможных застрявших дубликатов команд
      while(Serial.available() > 0) { Serial.read(); } 
      // Флаг подтверждения, сканирование выполнится в этом же цикле чуть ниже
      // Саму команду парсить не обязательно, плата просто ждет любое физическое замыкание
    }
    else if (command == "END_CONFIG") {
      isPollingMode = false;
      resetAllPins();
      Serial.println("READY: Configuration mode ended.");
      // Пытаемся восстановить прошлую рабочую конфигурацию из Flash-памяти LittleFS
      loadConfigFromFile();
    }
    else if (command.startsWith("WRITE_CONFIG:")) {
      String jsonPayload = command.substring(13);
      saveConfigToFile(jsonPayload);
      applyConfiguration(jsonPayload);
      if (totalConfiguredKeys > 0) {
        currentLedMode = LED_WORKING; // Загрузка завершена удачно — диод горит постоянно
      }
    }
  }

  if (isPollingMode) {
    scanAllPairs();
    delay(10);
    return;
  }

  if (totalConfiguredKeys == 0 || rowsCount == 0) return;

  if (!usb_hid.ready()) {
    // Если HID не готов, мигаем светодиодом в особом ритме (сбой USB)
    if (millis() % 200 < 100) digitalWrite(PIN_LED1, HIGH);
    else digitalWrite(PIN_LED1, LOW);
    return; 
  }

  // Шаг A: Переводим все столбцы в режим ожидания (INPUT_PULLUP)
  for (int c = 0; c < colsCount; c++) {
    pinMode(colPins[c], INPUT_PULLUP);
  }

  // Шаг B: Поочередно активируем строки и мгновенно считываем все столбцы
  for (int r = 0; r < rowsCount; r++) {
    pinMode(rowPins[r], OUTPUT);
    digitalWrite(rowPins[r], LOW); // Подаем логический ноль на текущую строку
    
    delayMicroseconds(5); // Время на стабилизацию уровня емкости затворов

    for (int c = 0; c < colsCount; c++) {
      // Если на столбце считали LOW, значит на пересечении строки r и столбца c есть контакт
      matrixState[r][c] = (digitalRead(colPins[c]) == LOW) ? 1 : 0;
    }

    // Возвращаем строку в нейтральное состояние Z-прерывания (INPUT)
    pinMode(rowPins[r], INPUT);
  }

  // Шаг C: Извлекаем состояние слоя FN из буфера matrixState
  isFnPressed = false;
  for (int i = 0; i < totalConfiguredKeys; i++) {
    if (keys[i].baseCode == HID_KEY_FN) { // Ищем кнопку макроса FN
      if (matrixState[keys[i].rowIdx][keys[i].colIdx] == 1) {
        isFnPressed = true;
        break; // FN зажат, дальнейший перебор не нужен
      }
    }
  }

  // Шаг D: Формируем финальный HID Report на основе считанного состояния
  activeCount = 0;
  memset(activeReportCodes, 0, sizeof(activeReportCodes));
  activeModifiers = 0;

  for (int i = 0; i < totalConfiguredKeys; i++) {
    if (keys[i].baseCode == HID_KEY_FN) continue; // Пропускаем сам макрос FN

    // Проверяем, нажата ли кнопка физически, используя буфер matrixState
    if (matrixState[keys[i].rowIdx][keys[i].colIdx] == 1) {
      uint8_t targetCode = isFnPressed ? keys[i].fnCode : keys[i].baseCode;
      bool isTargetModifier = isFnPressed ? keys[i].isFnModifier : keys[i].isBaseModifier;

      if (isFnPressed && targetCode == 0x00) {
        targetCode = keys[i].baseCode;
        isTargetModifier = keys[i].isBaseModifier;
      }

      if (targetCode != 0x00) {
        if (isTargetModifier) {
          activeModifiers |= targetCode;
        } else if (activeCount < 6) {
          activeReportCodes[activeCount++] = targetCode;
        }
      }
    }
  }

  // ВЫВОД ОТЛАДКИ В МИТИНГ ПОРТА (раз в 1.5 секунды)
  if (millis() - lastDebugPrint > 1500) {
    lastDebugPrint = millis();
    Serial.println("--- [DEBUG KEYBOARD STATE] ---");
    Serial.print("USB HID Ready: "); Serial.println(usb_hid.ready() ? "YES" : "NO");
    Serial.print("FN Layer Active: "); Serial.println(isFnPressed ? "YES" : "NO");
    Serial.print("Modifiers Byte: 0x"); Serial.println(activeModifiers, HEX);
    Serial.print("Active Keys Count: "); Serial.println(activeCount);
    
    // Выведем, какие конкретно кнопки сейчас зажаты по мнению платы
    for(int i=0; i<totalConfiguredKeys; i++) {
      if (matrixState[keys[i].rowIdx][keys[i].colIdx] == 1) {
        Serial.print(" -> Физически зажата кнопка на сетке. Индекс: ");
        Serial.println(i);
      }
    }
  }

  // todo: prevActiveModifiers, prevActiveReportCodes, сравнивать, слать только если есть разница
  // todo: слать в очередь для PS/2 транслятора в ядро 2
  usb_hid.keyboardReport(0, activeModifiers, activeReportCodes);
  delay(10);

}

void loop1()
{
  // nothing yet
}

// Вызывается, когда устройство успешно примонтировано к ОС (USB Mount)
void tud_mount_cb(void) {
  // Мигнем светодиодом 3 раза при успешном подключении USB HID к компьютеру
  for(int i=0; i<3; i++) {
    digitalWrite(PIN_LED1, HIGH); delay(100);
    digitalWrite(PIN_LED1, LOW);  delay(100);
  }
}

// Вызывается, когда ПК отправляет устройство в сон (Suspending)
void tud_suspend_cb(bool remote_wakeup_en) {
  (void) remote_wakeup_en;
  // Если устройство ушло в сон — гасим светодиод. 
  // Если он погас после END_CONFIG — проблема в дескрипторе USB на стороне ОС.
  currentLedMode = LED_OFF;
}

// Вызывается, когда устройство "просыпается"
void tud_resume_cb(void) {
  currentLedMode = LED_WORKING;
}

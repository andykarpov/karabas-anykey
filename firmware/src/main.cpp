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
#include "html_data.h"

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
uint8_t prevReportCodes[6] = { 0 };
uint8_t prevModifiers = 0;
int activeCount = 0;
uint8_t const desc_hid_report[] = {TUD_HID_REPORT_DESC_KEYBOARD()};

LedMode currentLedMode = LED_NO_CONFIG;
unsigned long lastLedToggle = 0;
bool ledState = false;

unsigned long lastCommandTime = 0;
unsigned long lastDebugPrint = 0;

Adafruit_USBD_HID usb_hid(desc_hid_report, sizeof(desc_hid_report), HID_ITF_PROTOCOL_KEYBOARD, 2, false);

Adafruit_USBD_MSC usb_msc;
bool diskReady = false;

int32_t msc_read_cb (uint32_t lba, void* buffer, uint32_t bufsize);
int32_t msc_write_cb(uint32_t lba, uint8_t* buffer, uint32_t bufsize);
void    msc_flush_cb(void);
bool msc_start_stop_cb_sd(uint8_t power_condition, bool start, bool load_eject);

void updateLedIndicator() {
  unsigned long currentMillis = millis();
  
  switch (currentLedMode) {
    case LED_WORKING:
      digitalWrite(PIN_LED1, HIGH);
      break;
      
    case LED_CONFIG_MODE:
      if (currentMillis - lastLedToggle >= 500) {
        lastLedToggle = currentMillis;
        ledState = !ledState;
        digitalWrite(PIN_LED1, ledState ? HIGH : LOW);
      }
      break;
      
    case LED_NO_CONFIG:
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
  if (strcmp(str, "LCTRL") == 0)   return KEYBOARD_MODIFIER_LEFTCTRL;
  if (strcmp(str, "LSHIFT") == 0)  return KEYBOARD_MODIFIER_LEFTSHIFT;
  if (strcmp(str, "LALT") == 0)    return KEYBOARD_MODIFIER_LEFTALT;
  if (strcmp(str, "LGUI") == 0)    return KEYBOARD_MODIFIER_LEFTGUI;
  if (strcmp(str, "RCTRL") == 0)   return KEYBOARD_MODIFIER_RIGHTCTRL;
  if (strcmp(str, "RSHIFT") == 0)  return KEYBOARD_MODIFIER_RIGHTSHIFT;
  if (strcmp(str, "RALT") == 0)    return KEYBOARD_MODIFIER_RIGHTALT;
  if (strcmp(str, "RGUI") == 0)    return KEYBOARD_MODIFIER_RIGHTGUI;

  isModifier = false;
  if (strcmp(str, "NONE") == 0) return HID_KEY_NONE;
  if (strcmp(str, "FN") == 0)   return HID_KEY_FN;
  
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

void applyConfiguration(const String& jsonString) {
  JsonDocument doc;
  DeserializationError error = deserializeJson(doc, jsonString);
  
  if (error) {
    Serial.print("ERROR: DeserializeJson error: ");
    Serial.println(error.f_str());
    currentLedMode = LED_NO_CONFIG;
    return;
  }

  totalConfiguredKeys = doc["totalKeys"] | 0;
  
  JsonArray rPins = doc["topology"]["rowPins"].as<JsonArray>();
  JsonArray cPins = doc["topology"]["colPins"].as<JsonArray>();
  
  rowsCount = rPins.size();
  colsCount = cPins.size();

  if (totalConfiguredKeys == 0 || rowsCount == 0) {
    Serial.println("ERROR: totalKeys or rowsCount is ZERO. Aborting setup.");
    currentLedMode = LED_NO_CONFIG;
    return;
  }

  if (rowPins != nullptr) delete[] rowPins;
  if (colPins != nullptr) delete[] colPins;
  rowPins = new int[rowsCount];
  colPins = new int[colsCount];

  for(int i = 0; i < rowsCount; i++) rowPins[i] = rPins[i];
  for(int i = 0; i < colsCount; i++) colPins[i] = cPins[i];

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

    keys[i].baseCode = getHidCodeFromString(baseLayer[i].as<const char*>(), isMod);
    keys[i].isBaseModifier = isMod;
    
    keys[i].fnCode = getHidCodeFromString(fnLayer[i].as<const char*>(), isMod);
    keys[i].isFnModifier = isMod;
  }
  
  currentLedMode = LED_WORKING;
}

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

  Serial.println("Config loaded from Flash memory successfully.");
  applyConfiguration(jsonString);

  if (totalConfiguredKeys > 0) {
    currentLedMode = LED_WORKING;
  } else {
    currentLedMode = LED_NO_CONFIG;
  }
}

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
    pinMode(RIBBON_PINS[i], INPUT_PULLUP);
  }
}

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
        
        pinMode(RIBBON_PINS[i], INPUT_PULLUP);
        delayMicroseconds(10);

        unsigned long startWait = millis();
        while ((digitalRead(RIBBON_PINS[i]) == LOW || digitalRead(RIBBON_PINS[j]) == LOW)) {
          delay(5);
          if (millis() - startWait > 2000) {
            Serial.println("DEBUG_WARN: Key release timeout!");
            break; 
          }
        }

        Serial.print("PIN_A:"); Serial.print(i);
        Serial.print(",PIN_B:"); Serial.println(j);
        
        delay(50);
        resetAllPins();
        return; 
      }
    }
    pinMode(RIBBON_PINS[i], INPUT_PULLUP);
  }
}

void processCommand() {
  if (Serial.available() > 0) {
    String command = Serial.readStringUntil('\n');
    command.trim();

    if (command == "START_CONFIG") {
      isPollingMode = true;
      currentLedMode = LED_CONFIG_MODE;
      
      totalConfiguredKeys = 0;
      rowsCount = 0;
      colsCount = 0;
      if (keys != nullptr) { delete[] keys; keys = nullptr; }
      if (rowPins != nullptr) { delete[] rowPins; rowPins = nullptr; }
      if (colPins != nullptr) { delete[] colPins; colPins = nullptr; }
      
      resetAllPins();
      Serial.println("READY: Configuration mode started. RAM cleared.");
    }
    else if (command.indexOf("POLL_KEY_") >= 0) {
      isPollingMode = true;
      while(Serial.available() > 0) { Serial.read(); } 
    }
    else if (command == "END_CONFIG") {
      isPollingMode = false;
      resetAllPins();
      Serial.println("READY: Configuration mode ended.");
      loadConfigFromFile();
    }
    else if (command.startsWith("WRITE_CONFIG:")) {
      String jsonPayload = command.substring(13);
      saveConfigToFile(jsonPayload);
      applyConfiguration(jsonPayload);
      if (totalConfiguredKeys > 0) {
        currentLedMode = LED_WORKING;
      }
    }
  }
}

void scanMatrix() {
  for (int c = 0; c < colsCount; c++) {
    pinMode(colPins[c], INPUT_PULLUP);
  }

  for (int r = 0; r < rowsCount; r++) {
    pinMode(rowPins[r], OUTPUT);
    digitalWrite(rowPins[r], LOW);
    delayMicroseconds(40);

    for (int c = 0; c < colsCount; c++) {
      matrixState[r][c] = (digitalRead(colPins[c]) == LOW) ? 1 : 0;
    }

    pinMode(rowPins[r], INPUT_PULLUP);
    delayMicroseconds(40);
  }
}

void processMatrix() {
  activeCount = 0;
  memset(activeReportCodes, 0, sizeof(activeReportCodes));
  activeModifiers = 0;

  isFnPressed = false;
  for (int i = 0; i < totalConfiguredKeys; i++) {
    if (keys[i].baseCode == HID_KEY_FN) { // Ищем кнопку макроса FN
      if (matrixState[keys[i].rowIdx][keys[i].colIdx] == 1) {
        isFnPressed = true;
        break;
      }
    }
  }

  for (int i = 0; i < totalConfiguredKeys; i++) {
    if (keys[i].baseCode == HID_KEY_FN) continue;

    if (matrixState[keys[i].rowIdx][keys[i].colIdx] == 1) {
      uint8_t targetCode = isFnPressed ? keys[i].fnCode : keys[i].baseCode;
      bool isTargetModifier = isFnPressed ? keys[i].isFnModifier : keys[i].isBaseModifier;

      if (isFnPressed && targetCode == HID_KEY_NONE) {
        targetCode = keys[i].baseCode;
        isTargetModifier = keys[i].isBaseModifier;
      }

      if (targetCode != HID_KEY_NONE) {
        if (isTargetModifier) {
          activeModifiers |= targetCode;
        } else if (activeCount < 6) {
          activeReportCodes[activeCount++] = targetCode;
        }
      }
    }
  }
}

void setup()
{
  pinMode(PIN_BTN1, INPUT_PULLUP); 
  pinMode(PIN_LED1, OUTPUT); digitalWrite(PIN_LED1, HIGH);
  pinMode(PIN_EXT1, INPUT_PULLUP);
  pinMode(PIN_EXT2, INPUT_PULLUP);
  resetAllPins();

#if WAIT_SERIAL
  while ( !Serial ) yield();   // wait for native usb
#endif

  Serial.begin(115200);
  usb_hid.begin();
  usb_msc.setID("Karabas", "Anykey Disk", "1.0");
  usb_msc.setCapacity(DISK_SECTOR_COUNT, DISK_SECTOR_SIZE);
  usb_msc.setReadWriteCallback(msc_read_cb, msc_write_cb, msc_flush_cb);
  usb_msc.setStartStopCallback(0, msc_start_stop_cb_sd);
  usb_msc.setUnitReady(0, true);
  usb_msc.begin();
  diskReady = true;

  // re-enumeration
  if (TinyUSBDevice.mounted()) {
    TinyUSBDevice.detach();
    delay(10);
    TinyUSBDevice.attach();
  }

  if (!LittleFS.begin()) {
    Serial.println("LittleFS Mount Failed. Formatting partition...");
    LittleFS.format();
    LittleFS.begin();
  }

  if (digitalRead(PIN_BTN1) == LOW) {
    Serial.println("FACTORY RESET: PIN_BTN1 detected LOW at startup.");
    
    for(int i=0; i<10; i++) {
      digitalWrite(PIN_LED1, HIGH); delay(50);
      digitalWrite(PIN_LED1, LOW);  delay(50);
    }
    
    if (LittleFS.exists("/config.json")) {
      LittleFS.remove("/config.json");
      Serial.println("SUCCESS: Configuration deleted from LittleFS.");
    }
    
    currentLedMode = LED_NO_CONFIG;
  } else {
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

  #ifdef TINYUSB_NEED_POLLING_TASK
  TinyUSBDevice.task();
  #endif

  static bool prev_btn1 = false;
  bool btn1 = !digitalRead(PIN_BTN1);

  processCommand();

  if (isPollingMode) {
    scanAllPairs();
    delay(10);
    return;
  }

  if (totalConfiguredKeys == 0 || rowsCount == 0) return;

  resetAllPins();
  scanMatrix();
  processMatrix();

  bool modifiersChanged = (activeModifiers != prevModifiers);
  bool keysChanged = (memcmp(activeReportCodes, prevReportCodes, 6) != 0);

  if (modifiersChanged || keysChanged) {

    if (TinyUSBDevice.suspended()) {
      TinyUSBDevice.remoteWakeup();
    }

    if (!usb_hid.ready()) return;

    prevModifiers = activeModifiers;
    memcpy(prevReportCodes, activeReportCodes, 6);
    usb_hid.keyboardReport(0, activeModifiers, activeReportCodes);
    delay(2);
  }

  delay(8);

}

void loop1()
{
  // nothing yet
}

int32_t msc_read_cb(uint32_t lba, void* buffer, uint32_t bufsize) {
  uint8_t* buf = (uint8_t*) buffer;
  memset(buf, 0, bufsize); // По умолчанию заполняем сектор нулями

  // Сектор 0: Boot Record (Инструкции для ОС, что это файловая система FAT12)
  if (lba == 0) {
    buf[0] = 0xEB; buf[1] = 0x3C; buf[2] = 0x90; // Jump instruction
    memcpy(&buf[3], "MSDOS5.0", 8);              // OEM Name
    buf[11] = 0x00; buf[12] = 0x02;              // Bytes per sector (512)
    buf[13] = 0x01;                              // Sectors per cluster (1)
    buf[14] = 0x01; buf[15] = 0x00;              // Reserved sectors (1)
    buf[16] = 0x01;                              // Number of FATs (1)
    buf[17] = 0x10; buf[18] = 0x00;              // Max root directory entries (16)
    buf[19] = (uint8_t)(DISK_SECTOR_COUNT);      // Total sectors (low)
    buf[20] = (uint8_t)(DISK_SECTOR_COUNT >> 8); // Total sectors (high)
    buf[21] = 0xF8;                              // Media descriptor (Fixed disk)
    buf[22] = 0x01; buf[23] = 0x00;              // Sectors per FAT (1)
    buf[510] = 0x55; buf[511] = 0xAA;            // Boot signature
  }
  
  // Сектор 1: Таблица размещения файлов (FAT12 Table)
  else if (lba == 1) {
    buf[0] = 0xF8; buf[1] = 0xFF; buf[2] = 0xFF; // Фиксированные маркеры FAT12
    
    // Вычисляем, сколько кластеров занимает наш HTML-файл
    uint32_t file_clusters = (HTML_DATA_LEN + DISK_SECTOR_SIZE - 1) / DISK_SECTOR_SIZE;
    
    // Создаем цепочку указателей FAT12
    for (uint32_t i = 0; i < file_clusters; i++) {
      uint32_t current_cluster = i + 2;
      uint32_t next_cluster = (i == file_clusters - 1) ? 0xFFF : (current_cluster + 1); // 0xFFF - конец файла
      
      // Специфическая побитовая упаковка 12-битных адресов FAT12
      if (current_cluster % 2 == 0) {
        buf[ (current_cluster * 3) / 2 ]     = (uint8_t)(next_cluster & 0xFF);
        buf[ ((current_cluster * 3) / 2) + 1 ] |= (uint8_t)((next_cluster >> 8) & 0x0F);
      } else {
        buf[ ((current_cluster * 3) / 2) ]   |= (uint8_t)((next_cluster << 4) & 0xF0);
        buf[ ((current_cluster * 3) / 2) + 1 ] = (uint8_t)((next_cluster >> 4) & 0xFF);
      }
    }
  }
  
  // Сектор 2: Корневой каталог (Root Directory)
  else if (lba == 2) {
    // Структура записи FAT12 для файла "INDEX   HTML"
    uint8_t dir_entry[32] = {
      'I', 'N', 'D', 'E', 'X', ' ', ' ', ' ', // Имя (8 символов)
      'H', 'T', 'M',                          // Расширение (3 символа)
      0x01,                                   // Атрибуты (0x01 = Read Only, чтобы пользователь случайно не удалил)
      0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      0x00, 0x00, 0x21, 0x00,                 // Время/Дата создания (заглушка)
      0x02, 0x00,                             // Стартовый кластер (Кластер №2)
      (uint8_t)(HTML_DATA_LEN),             // Размер файла в байтах (Low byte)
      (uint8_t)(HTML_DATA_LEN >> 8),
      (uint8_t)(HTML_DATA_LEN >> 16),
      (uint8_t)(HTML_DATA_LEN >> 24)        // Размер файла (High byte)
    };
    memcpy(buf, dir_entry, 32);
  }
  
  // Сектора 3 и далее: Область данных (Сюда проецируется наш массив HTML)
  else if (lba >= 3) {
    uint32_t file_offset = (lba - 3) * DISK_SECTOR_SIZE;
    
    if (file_offset < HTML_DATA_LEN) {
      uint32_t bytes_to_read = HTML_DATA_LEN - file_offset;
      if (bytes_to_read > DISK_SECTOR_SIZE) {
        bytes_to_read = DISK_SECTOR_SIZE;
      }
      // Копируем кусок HTML-кода из Flash памяти в USB-буфер чтения
      memcpy(buf, &HTML_DATA[file_offset], bytes_to_read);
    }
  }

  return bufsize;
}

int32_t msc_write_cb(uint32_t lba, uint8_t* buffer, uint32_t bufsize) {
  (void) lba; (void) buffer;
  return bufsize; 
}

void msc_flush_cb(void) {

}

bool msc_start_stop_cb_sd(uint8_t power_condition, bool start, bool load_eject) {
  (void) power_condition;
  if ( load_eject ) {
    if (start) {
      // load disk storage
    } else {
      // eject disk
    }
  }
  return true;
}
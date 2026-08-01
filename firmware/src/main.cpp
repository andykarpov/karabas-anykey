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
#include "parser.h"
#include "matrix_config.h"

uint8_t matrixState[MAX_ROWS][MAX_COLS]; 
KeyboardState globalState;

bool isPollingMode = false;
bool isFnPressed = false;
uint8_t activeReportCodes[6] = { 0 };
uint8_t activeModifiers = 0;
uint8_t prevReportCodes[6] = { 0 };
uint8_t prevModifiers = 0;
int activeCount = 0;
uint8_t const desc_hid_report[] = {TUD_HID_REPORT_DESC_KEYBOARD()};

#define UART_BUF_SIZE 32768
char uartBuffer[UART_BUF_SIZE];
int uartBufferIdx = 0;

LedMode currentLedMode = LED_NO_CONFIG;
unsigned long lastLedToggle = 0;
bool ledState = false;

unsigned long lastCommandTime = 0;
unsigned long lastDebugPrint = 0;

Adafruit_USBD_HID usb_hid(desc_hid_report, sizeof(desc_hid_report), HID_ITF_PROTOCOL_KEYBOARD, 2, false);

// Утилита для удаления символов возврата каретки \r и пробелов с конца строки c-string
void trimTrailingWhitespace(char* str) {
  int len = strlen(str);
  while (len > 0 && (str[len - 1] == '\r' || str[len - 1] == '\n' || str[len - 1] == ' ')) {
    str[len - 1] = '\0';
    len--;
  }
}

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

  size_t fileSize = configFile.size();
  char* fileBuf = new char[fileSize + 1];
  configFile.readBytes(fileBuf, fileSize);
  fileBuf[fileSize] = '\0';
  configFile.close();

  Serial.println("Config loaded from Flash memory successfully.");
  applyConfiguration(fileBuf, globalState);
  delete[] fileBuf;

  if (globalState.totalConfiguredKeys > 0) {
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

void handleIncomingCommand(char* cmd) {
  trimTrailingWhitespace(cmd);

  if (strstr(cmd, "POLL_KEY_") == cmd) {
    isPollingMode = true;
    while(Serial.available() > 0) { Serial.read(); } // Очистка буфера
  }
  else if (strcmp(cmd, "START_CONFIG") == 0) {
    isPollingMode = true;
    currentLedMode = LED_CONFIG_MODE;
    globalState.clear();
    resetAllPins();
    Serial.println("READY: Configuration mode started.");
  }
  else if (strcmp(cmd, "END_CONFIG") == 0) {
    isPollingMode = false;
    resetAllPins();
    Serial.println("READY: Configuration mode ended.");
    loadConfigFromFile();
  }
  else if (strstr(cmd, "WRITE_CONFIG:") == cmd) {
    // Находим указатель на начало JSON-строки (сдвиг на 13 символов фразы WRITE_CONFIG:)
    char* jsonPayload = cmd + 13;
    
    // Сохраняем сырой c-string во Flash
    File configFile = LittleFS.open("/config.json", "w");
    if (configFile) {
      configFile.print(jsonPayload);
      configFile.close();
    }
    
    // Применяем настройки
    applyConfiguration(jsonPayload, globalState);

    if (globalState.totalConfiguredKeys > 0) {
        currentLedMode = LED_WORKING;
      }
  }
}

void processCommand() {

  // Побайтовое неблокирующее чтение UART в char* буфер
  while (Serial.available() > 0) {
    char c = Serial.read();
    
    if (c == '\n') {
      uartBuffer[uartBufferIdx] = '\0'; // Завершаем c-string строка готова
      handleIncomingCommand(uartBuffer);
      uartBufferIdx = 0; // Сбрасываем индекс для следующей команды
    } else {
      if (uartBufferIdx < UART_BUF_SIZE - 1) {
        uartBuffer[uartBufferIdx++] = c;
      }
    }
  }
}

void scanMatrix() {
  for (int c = 0; c < globalState.colsCount; c++) {
    pinMode(globalState.colPins[c], INPUT_PULLUP);
  }

  for (int r = 0; r < globalState.rowsCount; r++) {
    pinMode(globalState.rowPins[r], OUTPUT);
    digitalWrite(globalState.rowPins[r], LOW);
    delayMicroseconds(40);

    for (int c = 0; c < globalState.colsCount; c++) {
      matrixState[r][c] = (digitalRead(globalState.colPins[c]) == LOW) ? 1 : 0;
    }

    pinMode(globalState.rowPins[r], INPUT_PULLUP);
    delayMicroseconds(40);
  }
}

void processMatrix() {
  activeCount = 0;
  memset(activeReportCodes, 0, sizeof(activeReportCodes));
  activeModifiers = 0;

  isFnPressed = false;
  for (int i = 0; i < globalState.totalConfiguredKeys; i++) {
    if (globalState.keys[i].baseCode == HID_KEY_FN) { // Ищем кнопку макроса FN
      if (matrixState[globalState.keys[i].rowIdx][globalState.keys[i].colIdx] == 1) {
        isFnPressed = true;
        break;
      }
    }
  }

  for (int i = 0; i < globalState.totalConfiguredKeys; i++) {
    if (globalState.keys[i].baseCode == HID_KEY_FN) continue;

    if (matrixState[globalState.keys[i].rowIdx][globalState.keys[i].colIdx] == 1) {
      uint8_t targetCode = isFnPressed ? globalState.keys[i].fnCode : globalState.keys[i].baseCode;
      bool isTargetModifier = isFnPressed ? globalState.keys[i].isFnModifier : globalState.keys[i].isBaseModifier;

      if (isFnPressed && targetCode == HID_KEY_NONE) {
        targetCode = globalState.keys[i].baseCode;
        isTargetModifier = globalState.keys[i].isBaseModifier;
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

  if (globalState.totalConfiguredKeys == 0 || globalState.rowsCount == 0) return;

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


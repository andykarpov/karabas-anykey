#pragma once

#ifdef ARDUINO
  // Если компилируем под микроконтроллер RP2040:
  #include <Arduino.h> 
#else
  // Если тестируем нативно на ПК под Linux (GCC):
  #include <cstdint>  // Предоставляет uint8_t, uint16_t, int32_t и т.д.
  #include <cstring>  // Предоставляет strcmp, strlen, memcpy
  #include <cstddef>  // Предоставляет size_t и NULL
#endif


struct KeyConfig {
  int rowIdx;
  int colIdx;
  uint8_t baseCode;
  uint8_t fnCode;
  bool isBaseModifier;
  bool isFnModifier;
};

struct KeyboardState {
  int totalConfiguredKeys = 0;
  int rowsCount = 0;
  int colsCount = 0;
  int* rowPins = nullptr;
  int* colPins = nullptr;
  KeyConfig* keys = nullptr;
  bool isConfigValid = false;

  void clear() {
    if (rowPins != nullptr) { delete[] rowPins; rowPins = nullptr; }
    if (colPins != nullptr) { delete[] colPins; colPins = nullptr; }
    if (keys != nullptr)    { delete[] keys;    keys = nullptr; }
    totalConfiguredKeys = 0;
    rowsCount = 0;
    colsCount = 0;
    isConfigValid = false;
  }
};

enum LedMode {
  LED_OFF,
  LED_WORKING,
  LED_CONFIG_MODE,
  LED_NO_CONFIG
};

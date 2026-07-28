#pragma once

#include <Arduino.h>

struct KeyConfig {
  int rowIdx;
  int colIdx;
  uint8_t baseCode;
  uint8_t fnCode;
  bool isBaseModifier;
  bool isFnModifier;
};

enum LedMode {
  LED_OFF,
  LED_WORKING,      // Горит постоянно (Клавиатура успешно загружена и работает)
  LED_CONFIG_MODE,  // Плавное редкое мигание (Идет интерактивный опрос в визарде)
  LED_NO_CONFIG     // Частое аварийное мигание (Конфигурация отсутствует в памяти)
};

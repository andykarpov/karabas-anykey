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
  LED_WORKING,
  LED_CONFIG_MODE,
  LED_NO_CONFIG
};

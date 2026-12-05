#pragma once

#include <Arduino.h> 
#include <ArduinoJson.h>
#include "parser.h"
#include "types.h"

inline bool applyConfiguration(const char* jsonString, KeyboardState& state) {
  state.clear();

  JsonDocument doc;
  DeserializationError error = deserializeJson(doc, jsonString);
  
  if (error) {
#ifdef ARDUINO
    Serial.print("ERROR: JSON parse error: ");
#endif
    return false;
  }

  state.totalConfiguredKeys = doc["totalKeys"] | 0;
  
  JsonArray rPins = doc["topology"]["rowPins"].as<JsonArray>();
  JsonArray cPins = doc["topology"]["colPins"].as<JsonArray>();
  
  state.rowsCount = rPins.size();
  state.colsCount = cPins.size();

  if (state.totalConfiguredKeys <= 0 || state.rowsCount == 0 || state.colsCount == 0 ||
      state.rowsCount > MAX_ROWS || state.colsCount > MAX_COLS) {
    state.clear();
    return false;
  }

  state.rowPins = new int[state.rowsCount];
  state.colPins = new int[state.colsCount];

  for(int i = 0; i < state.rowsCount; i++) state.rowPins[i] = rPins[i];
  for(int i = 0; i < state.colsCount; i++) state.colPins[i] = cPins[i];

  state.keys = new KeyConfig[state.totalConfiguredKeys];

  JsonArray matrixMap = doc["matrixMap"].as<JsonArray>();
  JsonArray baseLayer = doc["hidLayers"]["base"].as<JsonArray>();
  JsonArray fnLayer = doc["hidLayers"]["fn"].as<JsonArray>();

  for (int i = 0; i < state.totalConfiguredKeys; i++) {
    int pinA = matrixMap[i]["pinA"] | 0;
    int pinB = matrixMap[i]["pinB"] | 0;

    state.keys[i].rowIdx = -1;
    state.keys[i].colIdx = -1;
    
    for(int r = 0; r < state.rowsCount; r++) { 
      if(state.rowPins[r] == pinA) { state.keys[i].rowIdx = r; break; } 
    }
    for(int c = 0; c < state.colsCount; c++) { 
      if(state.colPins[c] == pinB) { state.keys[i].colIdx = c; break; }
    }

    // pinA must be a row and pinB a col, otherwise the scan would index matrixState out of bounds
    if (state.keys[i].rowIdx < 0 || state.keys[i].colIdx < 0) {
#ifdef ARDUINO
      Serial.print("ERROR: Key "); Serial.print(i);
      Serial.println(" pins do not match topology rows/cols");
#endif
      state.clear();
      return false;
    }

    bool isMod = false;
    
    state.keys[i].baseCode = getHidCodeFromString(baseLayer[i].as<const char*>(), isMod);
    state.keys[i].isBaseModifier = isMod;
    
    state.keys[i].fnCode = getHidCodeFromString(fnLayer[i].as<const char*>(), isMod);
    state.keys[i].isFnModifier = isMod;
  }
  
  state.isConfigValid = true;
  return true;
}

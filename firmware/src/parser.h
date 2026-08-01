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

#include "config.h"
#include "hid_keys.h"

/**
 * Transforms a text HID key name to USB HID byte
 */
inline uint8_t getHidCodeFromString(const char* str, bool& isModifier) {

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
  if (strcmp(str, "BACKSPACE") == 0) return HID_KEY_BACKSPACE;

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

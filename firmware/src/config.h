#pragma once

#define HOST_PIN_DP   24

#define PIN_LED1 26
#define PIN_BTN1 27
#define PIN_EXT1 28 // ps/2 clock
#define PIN_EXT2 29 // ps/2 data

const int RIBBON_PINS[26] = {
  0,  1,  2,  3,  4,  5,  6,  7,  8,  9, 
  10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 
  20, 21, 22, 23, 24, 25
};
const int TOTAL_PINS = 26;

#define MAX_ROWS 26
#define MAX_COLS 26

#ifndef WAIT_SERIAL
#define WAIT_SERIAL 0
#endif

#define HID_KEY_FN 0xFE
#define HID_KEY_NONE 0x00

#pragma once

void kb_init();
void kb_task();
void kb_send_report(uint8_t modifiers, uint8_t report[6], uint8_t prevModifiers, uint8_t prevReport[6]);

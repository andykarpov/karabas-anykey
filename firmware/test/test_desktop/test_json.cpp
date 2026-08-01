#ifdef ARDUINO
  // Если компилируем под микроконтроллер RP2040:
  #include <Arduino.h> 
#else
  // Если тестируем нативно на ПК под Linux (GCC):
  #include <cstdint>  // Предоставляет uint8_t, uint16_t, int32_t и т.д.
  #include <cstring>  // Предоставляет strcmp, strlen, memcpy
  #include <cstddef>  // Предоставляет size_t и NULL
#endif
#include <unity.h>
#include <ArduinoJson.h>
#include "matrix_config.h" 
#include "parser.h"

//REDIRECT_STDOUT_TO(Serial); 

// Функция подготовки перед каждым тестом (требуется для Unity)
void setUp(void) {
  // Вызывается перед каждым макросом RUN_TEST
}

// Функция очистки после каждого теста
void tearDown(void) {
  // Вызывается после каждого макросом RUN_TEST
}

// ТЕСТ 1: Успешный парсинг JSON от Vue
void test_successful_parsing(void) {
  KeyboardState testState;
  
  const char* validJson = "{\"modelName\":\"BK3001BA\",\"totalKeys\":2,\"rowsCount\":1,\"rowLayouts\":[2],\"matrixMap\":[{\"keyIndex\":0,\"pinA\":0,\"pinB\":1},{\"keyIndex\":1,\"pinA\":0,\"pinB\":2}],\"hidLayers\":{\"base\":[\"A\",\"B\"],\"fn\":[\"NONE\",\"NONE\"]},\"topology\":{\"rowPins\":[0],\"colPins\":[1,2]}}";

  bool result = applyConfiguration(validJson, testState);

  // Проверки фреймворка Unity
  TEST_ASSERT_TRUE(result);
  TEST_ASSERT_TRUE(testState.isConfigValid);
  TEST_ASSERT_EQUAL_INT(2, testState.totalConfiguredKeys);
  TEST_ASSERT_EQUAL_INT(1, testState.rowsCount);
  TEST_ASSERT_EQUAL_INT(2, testState.colsCount);

  // Проверяем пины и скан-коды
  TEST_ASSERT_EQUAL_INT(0, testState.rowPins[0]);
  TEST_ASSERT_EQUAL_INT(1, testState.colPins[0]);
  TEST_ASSERT_EQUAL_INT(0x04, testState.keys[0].baseCode); // KEY_A

  testState.clear();
}

// ТЕСТ 2: Поведение при битом JSON
void test_broken_json_fallback(void) {
  KeyboardState testState;
  const char* brokenJson = "{\"modelName\":\"Broken\",";

  bool result = applyConfiguration(brokenJson, testState);

  TEST_ASSERT_FALSE(result);
  TEST_ASSERT_FALSE(testState.isConfigValid);
  
  testState.clear();
}

int main() {
    UNITY_BEGIN();
    
    // Запуск тест-кейсов
    RUN_TEST(test_successful_parsing);
    RUN_TEST(test_broken_json_fallback);
    
    UNITY_END();
    return 0;
}

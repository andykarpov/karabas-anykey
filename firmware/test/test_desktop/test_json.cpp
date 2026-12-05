#include <Arduino.h> 
#include <unity.h>
#include <ArduinoJson.h>
#include "matrix_config.h" 
#include "parser.h"

using namespace fakeit;

void setUp(void) {
    ArduinoFakeReset();
}

void tearDown(void) {
}

// TEST 1: Successful JSON parsing
void test_successful_parsing(void) {
  KeyboardState testState;
  
  const char* validJson = "{\"modelName\":\"BK3001BA\",\"totalKeys\":2,\"rowsCount\":1,\"rowLayouts\":[2],\"matrixMap\":[{\"keyIndex\":0,\"pinA\":0,\"pinB\":1},{\"keyIndex\":1,\"pinA\":0,\"pinB\":2}],\"hidLayers\":{\"base\":[\"A\",\"B\"],\"fn\":[\"NONE\",\"NONE\"]},\"topology\":{\"rowPins\":[0],\"colPins\":[1,2]}}";

  bool result = applyConfiguration(validJson, testState);

  TEST_ASSERT_TRUE(result);
  TEST_ASSERT_TRUE(testState.isConfigValid);
  TEST_ASSERT_EQUAL_INT(2, testState.totalConfiguredKeys);
  TEST_ASSERT_EQUAL_INT(1, testState.rowsCount);
  TEST_ASSERT_EQUAL_INT(2, testState.colsCount);
  TEST_ASSERT_EQUAL_INT(0, testState.rowPins[0]);
  TEST_ASSERT_EQUAL_INT(1, testState.colPins[0]);
  TEST_ASSERT_EQUAL_INT(HID_KEY_A, testState.keys[0].baseCode); // A

  testState.clear();
}

// TEST 2: Failed JSON parsing (broken input)
void test_broken_json_fallback(void) {
  KeyboardState testState;
  const char* brokenJson = "{\"modelName\":\"Broken\",";

  bool result = applyConfiguration(brokenJson, testState);

  TEST_ASSERT_FALSE(result);
  TEST_ASSERT_FALSE(testState.isConfigValid);
  
  testState.clear();
}

// TEST 3: Key pins don't match topology (pinA is a col) -> config rejected
void test_key_pins_outside_topology(void) {
  KeyboardState testState;
  const char* json = "{\"modelName\":\"Split\",\"totalKeys\":2,\"rowsCount\":1,\"rowLayouts\":[2],\"matrixMap\":[{\"keyIndex\":0,\"pinA\":4,\"pinB\":22},{\"keyIndex\":1,\"pinA\":0,\"pinB\":4}],\"hidLayers\":{\"base\":[\"A\",\"B\"],\"fn\":[\"NONE\",\"NONE\"]},\"topology\":{\"rowPins\":[4],\"colPins\":[0,22]}}";

  bool result = applyConfiguration(json, testState);

  TEST_ASSERT_FALSE(result);
  TEST_ASSERT_FALSE(testState.isConfigValid);
  TEST_ASSERT_EQUAL_INT(0, testState.totalConfiguredKeys);
  TEST_ASSERT_NULL(testState.keys);
}

// TEST 4: Empty topology -> config rejected and state cleared
void test_empty_topology(void) {
  KeyboardState testState;
  const char* json = "{\"modelName\":\"Empty\",\"totalKeys\":2,\"matrixMap\":[],\"hidLayers\":{\"base\":[],\"fn\":[]},\"topology\":{\"rowPins\":[0],\"colPins\":[]}}";

  bool result = applyConfiguration(json, testState);

  TEST_ASSERT_FALSE(result);
  TEST_ASSERT_EQUAL_INT(0, testState.totalConfiguredKeys);
}

int main() {
    UNITY_BEGIN();
    
    RUN_TEST(test_successful_parsing);
    RUN_TEST(test_broken_json_fallback);
    RUN_TEST(test_key_pins_outside_topology);
    RUN_TEST(test_empty_topology);
    
    return UNITY_END();
}

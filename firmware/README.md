# Karabas Anykey Firmware

RP2040 firmware for Karabas Anykey.

## How to build

To build the firmware you have to install a VS Code + PlatformIO and all required dependencies.

`pio run -e pico`

## How to upload

To upload the firmware you have 2 standard choices:

1) Press Boot + Reset buttons, hold them, then release Reset. After a while you can put binary file firmware.uf2 to the mounted drive.
2) Via the VS Code, just press the Upload button from there. The firmware will be uploaded using a USB serial connection.

## How to run tests

### Native unit tests (on your computer)

`pio test -e desktop`

Will compile and run tests from `test\test_desktop` on your desktop

### Tests on pico

`pio test -e pico`

Will compile and run tests from `test\test_pico` on your board

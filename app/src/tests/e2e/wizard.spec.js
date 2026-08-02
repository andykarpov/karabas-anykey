import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

test.describe('Integration tests for Karabas Anykey Wizard', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Home page', async ({ page }) => {
    await expect(page.locator('h2:has-text("Create a new configuration")')).toBeVisible();
    await expect(page.locator('h2:has-text("Quick upload JSON")')).toBeVisible();
  });

  test('Run wizard should display a Step 1 of the wizard', async ({ page }) => {
    await page.click('button:has-text("Start Wizard")');
    await page.fill('input[type="text"]', 'Karabas Spec 48');
    await page.fill('input[type="number"]', '40');
    const nextButton = page.locator('footer button:has-text("Next")');
    await expect(nextButton).toBeEnabled();
    await nextButton.click();
    await expect(page.locator('text=Number of keyboard rows')).toBeVisible();
    await expect(page.locator('text=Step 2')).toBeVisible();
  });

  test('Should load a JSON-config via Drag-and-Drop', async ({ page }) => {
    const testConfigPath = path.resolve('tests/e2e/test_config.json');
    const mockConfig = {
      modelName: "Direct Keyboard",
      totalKeys: 2,
      rowsCount: 1,
      rowLayouts: [2],
      matrixMap: [{ keyIndex: 0, pinA: 4, pinB: 11 }, { keyIndex: 1, pinA: 4, pinB: 12 }],
      hidLayers: { base: ["A", "B"], fn: ["NONE", "NONE"] }
    };
    fs.mkdirSync(path.dirname(testConfigPath), { recursive: true });
    fs.writeFileSync(testConfigPath, JSON.stringify(mockConfig));

    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.click('button:has-text("Choose file...")');
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(testConfigPath);

    await expect(page.locator('text=Model name: Direct Keyboard')).toBeVisible();

    const editButton = page.locator('button:has-text("Change layout")');
    await expect(editButton).toBeVisible();
    
    await editButton.click();
    await expect(page.locator('text=USB HID code assignment and FN layers')).toBeVisible();

    fs.unlinkSync(testConfigPath);
  });

});

test.describe('Testing WebSerial poll via Mock API', () => {

    test('Step4 should be running (by using RP2040 emulation)', async ({ page }) => {
    await page.addInitScript(() => {
      let streamController = null;

      const mockReadable = new ReadableStream({
        start(controller) {
          streamController = controller;
        }
      });

      const mockWritable = new WritableStream({
        write(chunk) {
          const command = new TextDecoder().decode(chunk).trim();
          console.log(`[Mock Hardware] Got a command from Vue: ${command}`);

          if (command.startsWith('POLL_KEY_')) {
            const keyIndex = command.replace('POLL_KEY_', '');
            
            setTimeout(() => {
              const pinA = 0;
              const pinB = parseInt(keyIndex) + 1;
              const mockResponse = `PIN_A:${pinA},PIN_B:${pinB}\n`;
              if (streamController) {
                try {
                  streamController.enqueue(new TextEncoder().encode(mockResponse));
                } catch (e) {
                  console.error("[Mock Hardware Error] Error sending chunk:", e);
                }
              }
            }, 300);
          }
        }
      });

      const mockPort = {
        open: async (options) => {
          console.log('[Mock Port] Method open() invoked with parameters:', options);
          return Promise.resolve();
        },
        close: async () => {
          console.log('[Mock Port] Method close() invoked.');
          return Promise.resolve();
        },
        get readable() { return mockReadable; },
        get writable() { return mockWritable; }
      };

      Object.defineProperty(navigator, 'serial', {
        value: {
          requestPort: async () => {
            console.log('[Mock Serial] Method requestPort() invoked, returning a fake board.');
            return Promise.resolve(mockPort);
          },
          getPorts: async () => Promise.resolve([mockPort]),
          addEventListener: () => {},
          removeEventListener: () => {}
        },
        configurable: true,
        writable: true
      });
    });

    await page.goto('/');
    await page.click('button:has-text("Start Wizard")');
    await page.fill('input[type="text"]', 'Test Matrix Keyboard');
    await page.fill('input[type="number"]', '2');
    await page.click('footer button:has-text("Next")');

    await page.fill('input[type="number"] >> nth=0', '1');
    await page.waitForTimeout(100);
    await page.fill('input[type="number"] >> nth=1', '2');
    await page.click('footer button:has-text("Next")');

    await page.click('footer button:has-text("Next")');

    await expect(page.locator('text=Interactive controller ribbon polling')).toBeVisible();

    await page.click('button:has-text("Connect a Controller")');

    const logEntry = page.getByText(/successfully assigned to pins:\s*\[0\]\s*and\s*\[1\]/i);
    await expect(logEntry).toBeVisible({ timeout: 5000 });
    
    await expect(page.locator('text=Topology analysis and export')).toBeVisible({ timeout: 6000 });
    await expect(page.locator('text=Detected rows: 1')).toBeVisible();
  });


});

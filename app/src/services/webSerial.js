export class WebSerialService {
  constructor() {
    this.port = null;
    this.reader = null;
    this.writer = null;
  }

  get isPortOpen() {
    return this.port && this.port.readable && this.port.writable;
  }

  async connect() {
    try {
      if (this.isPortOpen) {
        await this.disconnect();
      }

      this.port = await navigator.serial.requestPort();
      await this.port.open({ baudRate: 115200 });
      this.writer = this.port.writable.getWriter();
      
      const textDecoder = new TextDecoderStream();
      this.port.readable.pipeTo(textDecoder.writable);
      this.reader = textDecoder.readable.getReader();
      return true;
    } catch (error) {
      console.error("WebSerial failed:", error);
      return false;
    }
  }

  async sendCommand(command) {
    if (!this.writer) throw new Error("Not connected");
    const encoder = new TextEncoder();
    await this.writer.write(encoder.encode(command + '\n'));
  }

  async readResponse() {
    if (!this.reader) throw new Error("Not connected");
    const { value, done } = await this.reader.read();
    if (done) return null;
    return value.trim();
  }

  async uploadConfig(configObject) {
    if (!this.isPortOpen) {
      const connected = await this.connect();
      if (!connected) throw new Error("Unable to open WebSerial port.");
    }

    const configString = JSON.stringify(configObject);
    
    await this.sendCommand(`WRITE_CONFIG:${configString}`);

    await new Promise(resolve => setTimeout(resolve, 150));
  }

  async disconnect() {
    try {
      if (this.reader) {
        await this.reader.cancel();
        this.reader.releaseLock();
      }
      if (this.writer) {
        await this.writer.close();
        this.writer.releaseLock();
      }
      if (this.port) {
        await this.port.close();
      }
    } catch (e) {
      console.error("Error during disconnect:", e);
    } finally {
      this.port = null;
      this.reader = null;
      this.writer = null;
    }
  }
}

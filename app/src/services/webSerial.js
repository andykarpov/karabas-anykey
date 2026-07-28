export class WebSerialService {
  constructor() {
    this.port = null;
    this.reader = null;
    this.writer = null;
  }

  async connect() {
    try {
      this.port = await navigator.serial.requestPort();
      await this.port.open({ baudRate: 115200 });
      
      this.writer = this.port.writable.getWriter();
      const textDecoder = new TextDecoderStream();
      this.port.readable.pipeTo(textDecoder.writable);
      this.reader = textDecoder.readable.getReader();
      
      return true;
    } catch (error) {
      console.error("WebSerial connection failed:", error);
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

  async disconnect() {
    if (this.reader) await this.reader.cancel();
    if (this.writer) this.writer.releaseLock();
    if (this.port) await this.port.close();
  }
}

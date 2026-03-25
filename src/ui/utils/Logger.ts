class Logger {
  private readonly prefix: string;

  constructor(name: string) {
    this.prefix = `[${name}]`;
  }

  log(...args: unknown[]): void {
    console.log(this.prefix, ...args);
  }

  error(...args: unknown[]): void {
    console.error(this.prefix, ...args);
  }

  warn(...args: unknown[]): void {
    console.warn(this.prefix, ...args);
  }
}

export default Logger;

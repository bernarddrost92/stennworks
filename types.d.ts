declare module "opentype.js" {
  export function parse(buffer: ArrayBuffer): {
    getPath(text: string, x: number, y: number, size: number): { commands: unknown[] };
  };
}

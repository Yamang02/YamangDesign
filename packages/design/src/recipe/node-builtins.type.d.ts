declare module 'node:fs' {
  interface DirectoryEntry {
    readonly name: string;
    isDirectory(): boolean;
  }

  export function readdirSync(
    path: string,
    options: { readonly withFileTypes: true }
  ): DirectoryEntry[];
  export function readFileSync(path: string, encoding: 'utf8'): string;
}

declare module 'node:path' {
  export function dirname(path: string): string;
  export function join(...paths: string[]): string;
}

declare module 'node:url' {
  export function fileURLToPath(url: string): string;
}

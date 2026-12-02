// Minimal types for @wowserhq/stormjs (StormLib compiled to WebAssembly), covering what we use.
declare module '@wowserhq/stormjs' {
  export interface MpqFile {
    read(): Uint8Array
    close(): void
  }
  export class MPQ {
    static open(path: string, mode?: 'r' | ''): Promise<MPQ>
    hasFile(name: string): boolean
    openFile(name: string): MpqFile
    /** Files matching a wildcard mask, from the archive's (listfile). Throws when the search fails. */
    search(mask: string, listfile?: string): { fileName: string; plainName: string; fileSize: number }[]
    close(): void
  }
  export const FS: {
    mkdir(path: string): void
    mount(type: unknown, opts: { root: string }, mountpoint: string): void
    unmount(mountpoint: string): void
    filesystems: { NODEFS: unknown }
  }
}

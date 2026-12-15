/**
 * Read one file out of a gzip-compressed tar archive, such as an npm package tarball.
 */
import { gunzipSync } from "node:zlib";

const BLOCK = 512;

/**
 * Find one file in a `.tgz` and return its bytes.
 *
 * Reads the whole archive into memory, so it suits packages of a few hundred megabytes at most.
 *
 * @param archive - Contents of the `.tgz` file
 * @param wanted - Path of the file inside the archive, for example `package/dist/plot-schema.json`
 * @returns The file contents
 * @throws When the archive has no file at that path
 */
export function readFromTarball(archive: Buffer, wanted: string): Buffer {
  const tar = gunzipSync(archive);
  let offset = 0;
  while (offset + BLOCK <= tar.length) {
    const header = tar.subarray(offset, offset + BLOCK);
    // Two empty blocks end the archive
    if (header.every((byte) => byte === 0)) break;
    const name = field(header, 0, 100);
    const prefix = field(header, 345, 155);
    const size = Number.parseInt(field(header, 124, 12).trim() || "0", 8);
    const type = String.fromCharCode(header[156] ?? 0);
    const start = offset + BLOCK;
    if ((type === "0" || type === "\0") && (prefix ? `${prefix}/${name}` : name) === wanted) return Buffer.from(tar.subarray(start, start + size));
    // Entry data is padded to a whole number of blocks
    offset = start + Math.ceil(size / BLOCK) * BLOCK;
  }
  throw new Error(`${wanted} is not in the archive`);
}

/** A NUL-terminated text field of a tar header */
function field(header: Buffer, start: number, length: number): string {
  const bytes = header.subarray(start, start + length);
  const end = bytes.indexOf(0);
  return bytes.subarray(0, end === -1 ? length : end).toString("utf8");
}

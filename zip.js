// Minimal uncompressed ZIP64 writer that streams to disk
const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function record(...fields) { // [bytes, value]
  const out = new Uint8Array(fields.reduce((s, f) => s + f[0], 0));
  let p = 0;
  for (const [len, value] of fields) {
    let v = BigInt(value);
    for (let i = 0; i < len; i++, v >>= 8n) out[p++] = Number(v & 255n);
  }
  return out;
}
function createZip(out) {
  const entries = [];
  let offset = 0;
  const write = async data => { await out.write(data); offset += data.size ?? data.length; };
  return {
    async add(name, blob) {
      let crc = 0xffffffff;
      for await (const chunk of blob.stream()) for (const b of chunk) crc = CRC[(crc ^ b) & 255] ^ (crc >>> 8);
      crc = (crc ^ 0xffffffff) >>> 0;
      const bytes = new TextEncoder().encode(name);
      const e = { bytes, crc, size: blob.size, offset };
      await write(record([4, 0x04034b50], [2, 45], [2, 0x800], [2, 0], [4, 0x00210000], [4, crc], [4, e.size], [4, e.size], [2, bytes.length], [2, 0]));
      await write(bytes);
      await write(blob);
      entries.push(e);
    },
    async close() {
      const start = offset;
      for (const e of entries) {
        await write(record([4, 0x02014b50], [2, 45], [2, 45], [2, 0x800], [2, 0], [4, 0x00210000], [4, e.crc], [4, e.size], [4, e.size],
          [2, e.bytes.length], [2, 12], [2, 0], [2, 0], [2, 0], [4, 0], [4, 0xffffffff]));
        await write(e.bytes);
        await write(record([2, 1], [2, 8], [8, e.offset]));
      }
      const size = offset - start, end = offset, n = entries.length;
      await write(record([4, 0x06064b50], [8, 44], [2, 45], [2, 45], [4, 0], [4, 0], [8, n], [8, n], [8, size], [8, start]));
      await write(record([4, 0x07064b50], [4, 0], [8, end], [4, 1]));
      await write(record([4, 0x06054b50], [2, 0], [2, 0], [2, 0xffff], [2, 0xffff], [4, 0xffffffff], [4, 0xffffffff], [2, 0]));
      await out.close();
    }
  };
}

export function validImage(bytes: Buffer) {
  if (
    bytes.length < 30 ||
    bytes.length > 1048576 ||
    bytes.toString('latin1', 0, 4) !== 'RIFF' ||
    bytes.readUInt32LE(4) !== bytes.length - 8 ||
    bytes.toString('latin1', 8, 12) !== 'WEBP'
  )
    return false
  let found = false
  let offset = 12
  while (offset + 8 <= bytes.length) {
    const type = bytes.toString('latin1', offset, offset + 4),
      size = bytes.readUInt32LE(offset + 4)
    const start = offset + 8
    if (size < 1 || start + size > bytes.length) return false
    let width = 0,
      height = 0
    if (type === 'VP8 ' && size >= 10 && bytes.readUIntLE(start + 3, 3) === 0x2a019d) {
      width = bytes.readUInt16LE(start + 6) & 0x3fff
      height = bytes.readUInt16LE(start + 8) & 0x3fff
      found = true
    } else if (type === 'VP8L' && size >= 5 && bytes[start] === 47) {
      const header = bytes.readUInt32LE(start + 1)
      width = (header & 0x3fff) + 1
      height = ((header >>> 14) & 0x3fff) + 1
      found = true
    } else if (type === 'VP8X' && size === 10) {
      width = bytes.readUIntLE(start + 4, 3) + 1
      height = bytes.readUIntLE(start + 7, 3) + 1
    } else if (type !== 'ALPH' && type !== 'ICCP') return false
    if (width > 1600 || height > 1600) return false
    offset = start + size + (size % 2)
  }
  return found && offset === bytes.length
}

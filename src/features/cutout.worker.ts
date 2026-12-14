// Follow connected background pixels from the corners, keeping enclosed garment details.
self.onmessage = ({ data }: { data: ImageData }) => {
  const { width: w, height: h, data: p } = data
  const queue = new Uint32Array(w * h)
  const seen = new Uint8Array(w * h)
  const seeds = [0, w - 1, w * (h - 1), w * h - 1].map((i) => p.slice(4 * i, 4 * i + 3))
  let start = 0,
    end = 0
  function add(i: number) {
    if (seen[i]) return
    seen[i] = 1
    const k = 4 * i
    if (
      !seeds.some(
        (c) => Math.abs(p[k] - c[0]) + Math.abs(p[k + 1] - c[1]) + Math.abs(p[k + 2] - c[2]) < 90,
      )
    )
      return
    p[k + 3] = 0
    queue[end++] = i
  }
  for (let x = 0; x < w; x++) {
    add(x)
    add((h - 1) * w + x)
  }
  for (let y = 0; y < h; y++) {
    add(y * w)
    add(y * w + w - 1)
  }
  while (start < end) {
    const i = queue[start++]
    if (i % w) add(i - 1)
    if (i % w < w - 1) add(i + 1)
    if (i >= w) add(i - w)
    if (i < w * (h - 1)) add(i + w)
  }
  self.postMessage(data)
}

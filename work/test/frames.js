// Jalankan di konsol browser perangkat uji saat menjelajah atau duel.
// Biarkan tab aktif tanpa membuka menu selama pengukuran.
async function ukurMuson(sampleCount = 300, warmup = 60) {
  if (!Number.isInteger(sampleCount) || sampleCount < 1 || !Number.isInteger(warmup) || warmup < 0) throw Error('Jumlah frame tidak sah')
  const canvas = document.querySelector('#view')
  const gl = canvas.getContext('webgl2')
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const next = () => new Promise(resolve => requestAnimationFrame(resolve))
  const state = () => {
    const s = window.jejak.state
    if (document.hidden || gl.isContextLost() || s.panel || s.cut || !['roam', 'duel'].includes(s.mode)) {
      throw Error('Buka adegan permainan dan pertahankan tab aktif')
    }
    return s
  }
  for (let i = 0; i < warmup; i++) await next()
  let previous = await next()
  const start = state()
  const frames = []
  for (let i = 0; i < sampleCount; i++) {
    const now = await next()
    const s = state()
    if (s.mode !== start.mode || s.A.id !== start.A.id) throw Error('Adegan berubah saat pengukuran')
    frames.push({
      ms: now - previous, width: canvas.width, height: canvas.height, scale: s.scale, level: s.level,
      weather: s.weather, calls: s.stats.calls, triangles: s.stats.triangles,
      textures: s.memory.textures, geometries: s.memory.geometries
    })
    previous = now
  }
  const times = frames.map(f => f.ms).sort((a,b) => a-b)
  const median = (times[Math.floor((sampleCount-1)/2)] + times[Math.floor(sampleCount/2)]) / 2
  return {
    browser: navigator.userAgent, gpu: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
    viewport: [innerWidth,innerHeight], quality: start.g.opts.quality, seed: start.g.seed, hour: start.hour,
    area: start.A.id, mode: start.mode, sampleCount, warmup, medianMs: median,
    p95Ms: times[Math.ceil(sampleCount*.95)-1], fps: sampleCount*1000/times.reduce((a,b) => a+b,0), frames
  }
}
ukurMuson().then(result => console.log(JSON.stringify(result)))

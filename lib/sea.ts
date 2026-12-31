/** A quiet sea, made from filtered noise. It is only heard while the volume edge is held or has just been moved. */
let gain: GainNode | null = null, ctx: AudioContext | null = null, timer = 0;
export function sea(level: number, start: boolean) {
  if (!ctx) {
    if (!start) return;
    try {
      ctx = new AudioContext(); const n = ctx.sampleRate * 6, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let v = 0;
      for (let i = 0; i < n; i++) { v = (v + 0.025 * (Math.random() * 2 - 1)) / 1.025; d[i] = v * 3.2 * (0.45 + 0.55 * Math.pow(Math.sin((Math.PI * i) / n), 2)); }
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(); src.buffer = b; src.loop = true; f.type = "lowpass"; f.frequency.value = 1100;
      gain = ctx.createGain(); gain.gain.value = 0; src.connect(f).connect(gain).connect(ctx.destination); src.start();
    } catch { return; }
  }
  if (start && ctx.state === "suspended") void ctx.resume();
  gain!.gain.setTargetAtTime(level * 0.5, ctx.currentTime, 0.06);
  clearTimeout(timer); timer = window.setTimeout(() => gain!.gain.setTargetAtTime(0, ctx!.currentTime, 0.5), 1800);
}

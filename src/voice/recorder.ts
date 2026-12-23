import { bytesOf } from './bytes';
import { VoiceError } from './dsp';

/** Records from the microphone. Android asks for permission here, and only here. */
export class Recorder {
  private readonly parts: Blob[] = [];
  private constructor(private readonly stream: MediaStream, private readonly rec: MediaRecorder, private readonly ctx: AudioContext, private readonly meter: AnalyserNode) {}
  static async start(): Promise<Recorder> {
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: false } });
      const ctx = new AudioContext(); const meter = ctx.createAnalyser(); meter.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(meter); void ctx.resume();
      const type = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t));
      const r = new Recorder(stream, new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 96000 }), ctx, meter);
      r.rec.ondataavailable = (e) => { if (e.data.size) r.parts.push(e.data); };
      r.rec.start(250);
      return r;
    } catch { stream?.getTracks().forEach((t) => t.stop()); throw new VoiceError('mic'); }
  }
  /** 0 to 1, for the meter. */
  level(): number { const d = new Uint8Array(this.meter.fftSize); this.meter.getByteTimeDomainData(d); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v - 128) / 128); return Math.min(1, m * 1.8); }
  private close(): void { this.stream.getTracks().forEach((t) => t.stop()); void this.ctx.close().catch(() => undefined); }
  async stop(): Promise<Uint8Array> {
    if (this.rec.state !== 'inactive') await new Promise<void>((ok) => { this.rec.onstop = () => ok(); this.rec.stop(); setTimeout(ok, 2000); });
    this.close(); return bytesOf(new Blob(this.parts));
  }
  cancel(): void { try { if (this.rec.state !== 'inactive') this.rec.stop(); } catch { /* already stopped */ } this.close(); }
}

import { InstrumentPlugin } from "../interfaces/InstrumentPlugin.js";
import { AudioUtils } from "../core/AudioUtils.js";

export class SnareDrumPlugin implements InstrumentPlugin {
  name = "snare";
  description = "Synthesized snare drum mixing tone and noise";
  presets = ["standard", "tight", "noise"];

  render(
    note: string | number,
    duration: number,
    velocity: number,
    sampleRate: number,
    preset: string = "standard"
  ): Float32Array {
    const numSamples = Math.ceil(duration * sampleRate);
    const buffer = new Float32Array(numSamples);
    
    let toneFreq = 180;
    
    // Allow tuning
    if (typeof note === "string") {
        const freq = AudioUtils.noteToFreq(note);
        if (freq > 0) toneFreq = freq;
    } else if (typeof note === "number" && note > 0) {
        toneFreq = note;
    }

    let noiseMix = 0.5;
    let decay = 15;

    if (preset === "tight") {
        toneFreq = 220;
        noiseMix = 0.3;
        decay = 20;
    } else if (preset === "noise") {
        noiseMix = 0.9;
        decay = 10;
    }

    let phase = 0;

    for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;

        // Tone component (body of the snare)
        phase += (2 * Math.PI * toneFreq) / sampleRate;
        const toneComponent = Math.sin(phase);

        // Noise component (snares)
        const noiseComponent = (Math.random() * 2 - 1);

        // Mix
        const rawSample = (toneComponent * (1 - noiseMix)) + (noiseComponent * noiseMix);

        // Envelope
        const envelope = Math.exp(-t * decay);
        
        let sample = rawSample * envelope * velocity;
        
        // Simple clip
        if (sample > 1) sample = 1;
        if (sample < -1) sample = -1;

        buffer[i] = sample;
    }

    return buffer;
  }
}

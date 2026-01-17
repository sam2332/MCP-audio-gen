import { InstrumentPlugin } from "../interfaces/InstrumentPlugin.js";
import { AudioUtils } from "../core/AudioUtils.js";

export class PadSynthPlugin implements InstrumentPlugin {
  name = "pad_synth";
  description = "Atmospheric synth pads with slow envelopes for ambient/sad music";
  presets = ["swelling-sine", "warm-triangle", "string-pad"];

  render(
    note: string | number,
    duration: number,
    velocity: number,
    sampleRate: number,
    preset: string = "swelling-sine"
  ): Float32Array {
    const freq = typeof note === "string" ? AudioUtils.noteToFreq(note) : note;
    const numSamples = Math.ceil(duration * sampleRate);
    const buffer = new Float32Array(numSamples);
    
    // Envelope settings based on preset
    let attackTime = 0.5; // seconds
    let releaseTime = 0.8; // seconds

    if (preset === "string-pad") {
        attackTime = 0.3;
        releaseTime = 0.5;
    } else if (preset === "warm-triangle") {
        attackTime = 0.2;
        releaseTime = 0.4;
    }

    const attackSamples = attackTime * sampleRate;
    const releaseSamples = releaseTime * sampleRate;

    for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        
        // Envelope ADSR (Attack, Sustain, Release)
        // Note: This is an idealized ADSR that fits within 'duration'.
        // Real synths release AFTER note off, but here we work with fixed blocks.
        // We will shape the amplitude over the total duration.
        let envelope = 1.0;
        
        if (i < attackSamples) {
            envelope = i / attackSamples;
        } else if (i > numSamples - releaseSamples) {
            envelope = (numSamples - i) / releaseSamples;
        }

        let sample = 0;
        
        switch (preset) {
            case "warm-triangle":
                 sample = (2 * Math.abs(2 * (freq * t - Math.floor(freq * t + 0.5))) - 1);
                 break;
            case "string-pad":
                 // Slight detuned saws
                 const s1 = 2 * (freq * t - Math.floor(0.5 + freq * t));
                 const s2 = 2 * ((freq * 1.01) * t - Math.floor(0.5 + (freq * 1.01) * t));
                 sample = (s1 + s2) * 0.5;
                 break;
            case "swelling-sine":
            default:
                sample = Math.sin(2 * Math.PI * freq * t);
                break;
        }

        buffer[i] = sample * velocity * envelope;
    }

    return buffer;
  }
}

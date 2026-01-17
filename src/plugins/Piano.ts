import { InstrumentPlugin } from "../interfaces/InstrumentPlugin.js";
import { AudioUtils } from "../core/AudioUtils.js";

export class PianoPlugin implements InstrumentPlugin {
  name = "piano";
  description = "Synthesized piano using additive synthesis with decay";
  presets = ["grand", "electric", "bright"];

  render(
    note: string | number,
    duration: number,
    velocity: number,
    sampleRate: number,
    preset: string = "grand"
  ): Float32Array {
    const freq = typeof note === "string" ? AudioUtils.noteToFreq(note) : note;
    const numSamples = Math.ceil(duration * sampleRate);
    const buffer = new Float32Array(numSamples);

    // Harmonics configuration
    let harmonics = [
        { mult: 1, amp: 1.0, decay: 1.0 },
        { mult: 2, amp: 0.6, decay: 1.5 }, // 2nd harmonic decays faster
        { mult: 3, amp: 0.3, decay: 2.0 }, // 3rd harmonic decays even faster
        { mult: 4, amp: 0.1, decay: 3.0 }
    ];

    if (preset === "electric") {
        harmonics = [
             { mult: 1, amp: 1.0, decay: 0.5 },
             { mult: 3, amp: 0.5, decay: 0.8 }, // Odd harmonics distinct for electric keys
             { mult: 7, amp: 0.2, decay: 1.0 }
        ];
    } else if (preset === "bright") {
        harmonics.push({ mult: 5, amp: 0.2, decay: 2.5 });
        harmonics.push({ mult: 6, amp: 0.1, decay: 3.0 });
    }

    // Base decay factor (how long the note rings)
    let baseDecay = 2.0; 
    if (preset === "electric") baseDecay = 4.0; // Sustain longer

    for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        let sample = 0;

        for (const h of harmonics) {
            const hFreq = freq * h.mult;
            
            // Additive synthesis
            const rawSine = Math.sin(2 * Math.PI * hFreq * t);
            
            // Envelope: Short attack, exponential decay
            // Attack: 0.01s
            const attackTime = 0.01;
            let envelope = 0;
            
            if (t < attackTime) {
                envelope = t / attackTime;
            } else {
                envelope = Math.exp(-(t - attackTime) * h.decay * baseDecay);
            }

            sample += rawSine * h.amp * envelope;
        }

        // Apply velocity and master clipping protection (soft clip)
        sample = sample * velocity * 0.5; // Scale down a bit due to summing
        
        buffer[i] = sample;
    }

    return buffer;
  }
}

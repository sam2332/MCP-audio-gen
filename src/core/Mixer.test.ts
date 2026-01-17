import { describe, it, expect } from 'vitest';
import { Mixer } from './Mixer.js';
import { OscillatorPlugin } from '../plugins/Oscillator.js';
import { Score } from '../interfaces/Score.js';

describe('Mixer', () => {
    const mixer = new Mixer();
    mixer.registerPlugin(new OscillatorPlugin());

    it('should render a simple score', () => {
        const score: Score = {
            tracks: [{
                instrumentId: "oscillator",
                events: [{
                    note: "A4",
                    duration: 1.0,
                    velocity: 0.5,
                    startTime: 0
                }]
            }]
        };

        const buffer = mixer.render(score);
        
        // Duration should be 1.0 + 1.0 tail = 2.0s
        expect(buffer.length).toBe(44100 * 2);
        
        // Should have non-zero data
        const maxAmp = buffer.reduce((acc, val) => Math.max(acc, Math.abs(val)), 0);
        expect(maxAmp).toBeGreaterThan(0);
    });

    it('should layer two tracks', () => {
        // This is harder to test deterministically without analyzing the wave,
        // but we can ensure it runs without error and produces output.
         const score: Score = {
            tracks: [
                {
                    instrumentId: "oscillator",
                    events: [{ note: "C4", duration: 1, velocity: 0.5, startTime: 0 }]
                },
                {
                    instrumentId: "oscillator",
                    events: [{ note: "E4", duration: 1, velocity: 0.5, startTime: 0 }]
                }
            ]
        };
        
        const buffer = mixer.render(score);
        expect(buffer.length).toBeGreaterThan(0);
    });
});

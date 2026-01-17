import { describe, it, expect } from 'vitest';
import { AudioUtils } from './AudioUtils.js';

describe('AudioUtils', () => {
    it('should calculate frequency for A4 correctly', () => {
        expect(AudioUtils.noteToFreq("A4")).toBeCloseTo(440);
    });

    it('should calculate frequency for A5 (octave up)', () => {
        expect(AudioUtils.noteToFreq("A5")).toBeCloseTo(880);
    });

    it('should calculate frequency for C4', () => {
        // C4 is 9 semitones below A4
        expect(AudioUtils.noteToFreq("C4")).toBeCloseTo(261.63);
    });

    it('should handle sharps', () => {
        expect(AudioUtils.noteToFreq("A#4")).toBeCloseTo(466.16);
    });

    it('should return 0 for noise', () => {
        expect(AudioUtils.noteToFreq("noise")).toBe(0);
    });
});

import { describe, it, expect } from 'vitest';
import { KickDrumPlugin } from './KickDrum.js';
import { SnareDrumPlugin } from './SnareDrum.js';
import { HiHatPlugin } from './HiHat.js';

describe('Drum Plugins', () => {
    it('KickDrum generates buffer', () => {
        const kick = new KickDrumPlugin();
        const buffer = kick.render('C4', 1.0, 0.8, 44100);
        expect(buffer).toBeInstanceOf(Float32Array);
        expect(buffer.length).toBe(44100);
        // Peak should be non-zero
        expect(Math.max(...buffer)).toBeGreaterThan(0);
    });

    it('SnareDrum generates buffer', () => {
        const snare = new SnareDrumPlugin();
        const buffer = snare.render('C4', 1.0, 0.8, 44100);
        expect(buffer).toBeInstanceOf(Float32Array);
        expect(buffer.length).toBe(44100);
        expect(Math.max(...buffer)).toBeGreaterThan(0);
    });

    it('HiHat generates buffer', () => {
        const hat = new HiHatPlugin();
        const buffer = hat.render('C4', 1.0, 0.8, 44100);
        expect(buffer).toBeInstanceOf(Float32Array);
        expect(buffer.length).toBe(44100);
        expect(Math.max(...buffer)).toBeGreaterThan(0);
    });
});

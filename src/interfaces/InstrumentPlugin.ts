export interface InstrumentPlugin {
  name: string;
  description: string;
  presets: string[];
  
  /**
   * Generates an audio buffer for a specific note/sound
   * @param note Frequency in Hz or note name like "C4"
   * @param duration Duration in seconds
   * @param velocity Volume (0.0 to 1.0)
   * @param sampleRate The sample rate to render at (default 44100)
   * @param preset Optional preset name
   */
  render(
    note: string | number,
    duration: number,
    velocity: number,
    sampleRate: number,
    preset?: string
  ): Float32Array;
}

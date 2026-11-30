import { gainFor } from "./experience-policy.js";
import { loadTone } from "./optional-libraries.js";
let Tone;

        class SoundFX {
            constructor() {
                this.enabled = true;
                this.initialized = false;
                this.initializing = null;
                this.synth = null;
                this.levels = {master:100,effects:80,timer:60};
                this.vibration = false;
            }

            async init() {
                if (!this.enabled) return;
                // A fresh button gesture can resume the audio context while the first
                // lazy initialization is pending (or after a browser suspends audio).
                if (Tone && (this.initializing || this.initialized)) {
                    try { void Tone.start().catch(() => {}); } catch {}
                }
                if (this.initialized) return;
                if (this.initializing) return this.initializing;
                this.initializing = this.initialize();
                try { await this.initializing; } finally { this.initializing = null; }
            }

            async initialize() {
                try {
                    Tone = await loadTone();
                    if (!this.enabled) return;
                    await Tone.start();
                    this.synth = new Tone.PolySynth(Tone.Synth, {
                        oscillator: { type: "triangle" },
                        envelope: { attack: 0.01, decay: 0.15, sustain: 0.1, release: 0.3 }
                    }).toDestination();
                    this.initialized = true;
                } catch (e) {
                    console.warn("Audio init deferred:", e);
                }
            }

            prepare(channel, pattern) {
                if (pattern && this.vibration && typeof navigator.vibrate === 'function') { try { navigator.vibrate(pattern); } catch {} }
                if (!this.enabled || !this.synth) return false;
                const gain = gainFor(this.levels.master,this.levels[channel]);
                if (!gain) return false;
                // Set per-note velocity rather than changing volume of already sounding notes.
                this.velocity = gain;
                return true;
            }
            playCorrect() {
                if (!this.prepare("effects", 35)) return;
                const now = Tone.now();
                this.synth.triggerAttackRelease("C5", "16n", now, this.velocity);
                this.synth.triggerAttackRelease("E5", "16n", now + 0.07, this.velocity);
                this.synth.triggerAttackRelease("G5", "8n", now + 0.14, this.velocity);
            }

            playPass() {
                if (!this.prepare("effects", 20)) return;
                const now = Tone.now();
                this.synth.triggerAttackRelease("D4", "32n", now, this.velocity);
                this.synth.triggerAttackRelease("A3", "16n", now + 0.05, this.velocity);
            }

            playFoul() {
                if (!this.prepare("effects", [45,40,45])) return;
                const now = Tone.now();
                this.synth.triggerAttackRelease(["F2", "F#2"], "8n", now, this.velocity);
            }

            playTick(urgent = false) {
                if (!this.prepare("timer", urgent ? 25 : 0)) return;
                this.synth.triggerAttackRelease(urgent ? "A5" : "C5", "64n", Tone.now(), 0.25 * this.velocity);
            }

            playWin() {
                if (!this.prepare("effects", [45,50,45,50,100])) return;
                const now = Tone.now();
                ["C4", "E4", "G4", "C5", "E5", "G5"].forEach((note, idx) => {
                    this.synth.triggerAttackRelease(note, "16n", now + idx * 0.08, this.velocity);
                });
            }

            playTimeUp() {
                if (!this.prepare("timer", 180)) return;
                const now = Tone.now();
                this.synth.triggerAttackRelease(["G3", "C3"], "4n", now, this.velocity);
                this.synth.triggerAttackRelease(["F3", "B2"], "2n", now + 0.25, this.velocity);
            }

            playRollTick() {
                if (!this.prepare("effects", 0)) return;
                this.synth.triggerAttackRelease("E5", "64n", Tone.now(), 0.2 * this.velocity);
            }
        }

        export const sfx = new SoundFX();


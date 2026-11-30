import * as Tone from "tone";

        class SoundFX {
            constructor() {
                this.enabled = true;
                this.initialized = false;
                this.synth = null;
            }

            async init() {
                if (this.initialized) return;
                try {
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

            playCorrect() {
                if (!this.enabled || !this.synth) return;
                const now = Tone.now();
                this.synth.triggerAttackRelease("C5", "16n", now);
                this.synth.triggerAttackRelease("E5", "16n", now + 0.07);
                this.synth.triggerAttackRelease("G5", "8n", now + 0.14);
            }

            playPass() {
                if (!this.enabled || !this.synth) return;
                const now = Tone.now();
                this.synth.triggerAttackRelease("D4", "32n", now);
                this.synth.triggerAttackRelease("A3", "16n", now + 0.05);
            }

            playFoul() {
                if (!this.enabled || !this.synth) return;
                const now = Tone.now();
                this.synth.triggerAttackRelease(["F2", "F#2"], "8n", now);
            }

            playTick(urgent = false) {
                if (!this.enabled || !this.synth) return;
                this.synth.triggerAttackRelease(urgent ? "A5" : "C5", "64n", Tone.now(), 0.25);
            }

            playWin() {
                if (!this.enabled || !this.synth) return;
                const now = Tone.now();
                ["C4", "E4", "G4", "C5", "E5", "G5"].forEach((note, idx) => {
                    this.synth.triggerAttackRelease(note, "16n", now + idx * 0.08);
                });
            }

            playTimeUp() {
                if (!this.enabled || !this.synth) return;
                const now = Tone.now();
                this.synth.triggerAttackRelease(["G3", "C3"], "4n", now);
                this.synth.triggerAttackRelease(["F3", "B2"], "2n", now + 0.25);
            }

            playRollTick() {
                if (!this.enabled || !this.synth) return;
                this.synth.triggerAttackRelease("E5", "64n", Tone.now(), 0.2);
            }
        }

        export const sfx = new SoundFX();


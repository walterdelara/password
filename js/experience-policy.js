/** @param {unknown} value @param {number} [fallback] */
export const clampVolume = (value, fallback=100) => value == null || value === '' || !Number.isFinite(Number(value)) ? fallback : Math.max(0, Math.min(100, Math.round(Number(value))));
/** @param {string} choice @param {boolean} systemDark */
export const resolveTheme = (choice, systemDark) => choice === 'dark' || (choice === 'system' && systemDark) ? 'dark' : 'light';
/** @param {unknown} master @param {unknown} channel */
export const gainFor = (master, channel) => clampVolume(master)/100 * clampVolume(channel)/100;
/** @param {string} screen @param {boolean} playing @param {boolean} [spectatorActive] */
export const safeToUpdate = (screen, playing, spectatorActive=false) => screen === 'home' && !playing && !spectatorActive;

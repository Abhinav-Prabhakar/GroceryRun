let voice: SpeechSynthesisVoice | null = null;
let warmed = false;

function pickVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const preferred =
    voices.find((v) => /en-IN/i.test(v.lang) && /veena|ravi|heera|india/i.test(v.name)) ??
    voices.find((v) => /en-IN/i.test(v.lang)) ??
    voices.find((v) => /en-GB/i.test(v.lang) && /serena|kate|daniel|sonia|libby/i.test(v.name)) ??
    voices.find((v) => /en-GB/i.test(v.lang)) ??
    voices.find((v) => /en-US/i.test(v.lang) && /samantha|ava|allison/i.test(v.name)) ??
    voices.find((v) => /^en/i.test(v.lang)) ??
    voices[0];
  return preferred ?? null;
}

export const speechAvailable = () =>
  'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

export function primeVoice() {
  if (!speechAvailable() || warmed) return;
  warmed = true;
  try {
    // A silent utterance unlocks the voice on some mobile browsers.
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    u.rate = 2;
    window.speechSynthesis.speak(u);
    window.speechSynthesis.cancel();
    voice = pickVoice();
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      voice = pickVoice();
    });
  } catch {
    /* no voice, no problem */
  }
}

export function speak(text: string) {
  if (!speechAvailable()) return;
  try {
    primeVoice();
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    voice = voice ?? pickVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? 'en-IN';
    utterance.rate = 0.98;
    utterance.pitch = 1.02;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  } catch {
    /* ignore */
  }
}

export function stopSpeaking() {
  if (!speechAvailable()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}

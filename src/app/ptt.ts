/**
 * Push-to-talk plumbing for the shop floor. Uses the browser's own speech
 * recognition when it exists (Chrome/Edge/Safari); no audio leaves the device
 * through GroceryRun itself.
 */

type RecognitionResult = {
  isFinal: boolean;
  0: { transcript: string; confidence: number };
  length: number;
};

type RecognitionEvent = {
  resultIndex: number;
  results: { length: number; [index: number]: RecognitionResult };
};

type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type RecognitionCtor = new () => RecognitionLike;

const ctor = (): RecognitionCtor | null => {
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

export const pttSupported = () => Boolean(ctor());

export type PttHandlers = {
  onInterim?: (text: string) => void;
  onResult: (text: string) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
};

export type PttSession = {
  stop: () => void;
  abort: () => void;
  active: () => boolean;
};

export function startPushToTalk(handlers: PttHandlers): PttSession | null {
  const Ctor = ctor();
  if (!Ctor) {
    handlers.onError?.('unsupported');
    return null;
  }
  const recognition = new Ctor();
  recognition.lang = 'en-IN';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  let active = true;
  let heard = false;

  recognition.onstart = () => handlers.onStart?.();
  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const text = result[0]?.transcript ?? '';
      if (result.isFinal) {
        heard = true;
        active = false;
        handlers.onResult(text.trim());
      } else {
        interim += text;
      }
    }
    if (interim) handlers.onInterim?.(interim.trim());
  };
  recognition.onerror = (event) => {
    active = false;
    handlers.onError?.(event.error);
  };
  recognition.onend = () => {
    const wasActive = active;
    active = false;
    handlers.onEnd?.();
    if (wasActive && !heard) handlers.onError?.('no-speech');
  };

  try {
    recognition.start();
  } catch {
    handlers.onError?.('start-failed');
    return null;
  }

  return {
    stop: () => {
      if (!active) return;
      try {
        recognition.stop();
      } catch {
        /* already ended */
      }
    },
    abort: () => {
      active = false;
      try {
        recognition.abort();
      } catch {
        /* already ended */
      }
    },
    active: () => active,
  };
}

export type VoiceIntent =
  | 'next'
  | 'repeat'
  | 'lost'
  | 'skip'
  | 'swap'
  | 'found'
  | 'pause'
  | 'checkout'
  | 'bag'
  | 'help'
  | 'yes'
  | 'no'
  | 'start'
  | 'mute'
  | 'unmute'
  | 'unknown';

const has = (text: string, ...words: string[]) => words.some((word) => text.includes(word));

export function parseVoiceCommand(input: string): VoiceIntent {
  const text = ` ${input
    .toLowerCase()
    .replace(/[.,!?;:'"“”]/g, ' ')
    .replace(/\s+/g, ' ')} `;
  if (!text.trim()) return 'unknown';

  if (has(text, ' where am i ', ' lost ', ' find me ', ' re anchor ', ' reanchor ')) return 'lost';
  if (has(text, ' what can i say ', ' help ', ' commands ', ' how does this work ')) return 'help';
  if (has(text, ' voice off ', ' mute ', ' quiet ', ' stop talking ')) return 'mute';
  if (has(text, ' voice on ', ' unmute ', ' speak up ')) return 'unmute';
  if (has(text, ' next stop ', ' next ', ' done here ', ' move on ', ' finished ', ' continue ', ' carry on ')) return 'next';
  if (has(text, ' repeat ', ' again ', ' say that ', ' what did you say ')) return 'repeat';
  if (has(text, ' checkout ', ' check out ', ' till ', ' pay ')) return 'checkout';
  if (has(text, ' bag ', ' packing ', ' pack ')) return 'bag';
  if (has(text, ' skip ', ' out of stock ', ' not here ', ' missing ', ' unavailable ')) return 'skip';
  if (has(text, ' substitute ', ' swap ', ' alternative ', ' replace ')) return 'swap';
  if (has(text, ' found ', ' got it ', ' i have it ', ' mark it ', ' checked ')) return 'found';
  if (has(text, ' pause ', ' take a break ', ' hold on ', ' stop ')) return 'pause';
  if (has(text, ' yes ', ' confirm ', ' do it ', ' go ahead ')) return 'yes';
  if (has(text, ' no ', ' cancel ', ' never mind ', ' nope ')) return 'no';
  if (has(text, ' start ', ' begin ', ' let s go ', ' lets go ', ' go ')) return 'start';
  if (has(text, ' where ')) return 'lost';
  return 'unknown';
}

export const PTT_HELP =
  'Try: next stop, repeat, found it, skip, substitute, where am I, bag plan, pause, or help.';

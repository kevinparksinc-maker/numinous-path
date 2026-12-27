import * as Speech from "expo-speech";
import { Platform } from "react-native";

type SpeechCallbacks = {
  onStart?: () => void;
  onEnd?: () => void;
};

// A lower pitch and slower cadence give the Companion a fuller, more deliberate
// delivery. The actual voice timbre still comes from the user's installed voice.
const NUMINOUS_VOICE = {
  language: "en-US",
  pitch: 0.72,
  rate: 0.82,
} as const;

let webSpeaking = false;
let webRun = 0;

function splitForSpeech(value: string, maxLength = 1800): string[] {
  const words = value.trim().split(/\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxLength && current) {
      chunks.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

function toggleWebSpeech(text: string, callbacks: SpeechCallbacks): boolean {
  const synth = window.speechSynthesis;

  if (webSpeaking || synth.speaking || synth.pending) {
    webRun += 1;
    webSpeaking = false;
    synth.cancel();
    callbacks.onEnd?.();
    return false;
  }

  const chunks = splitForSpeech(text);
  if (!chunks.length) return false;

  const run = ++webRun;
  let index = 0;
  webSpeaking = true;

  const speakNext = () => {
    if (run !== webRun) return;
    if (index >= chunks.length) {
      webSpeaking = false;
      callbacks.onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index++]);
    utterance.lang = NUMINOUS_VOICE.language;
    utterance.pitch = NUMINOUS_VOICE.pitch;
    utterance.rate = NUMINOUS_VOICE.rate;
    utterance.onstart = () => callbacks.onStart?.();
    utterance.onend = speakNext;
    utterance.onerror = () => {
      if (run !== webRun) return;
      webSpeaking = false;
      callbacks.onEnd?.();
    };
    synth.speak(utterance);
  };

  speakNext();
  return true;
}

export async function toggleSpeech(text: string, callbacks: SpeechCallbacks = {}) {
  if (!text.trim()) {
    callbacks.onEnd?.();
    return false;
  }

  try {
    if (Platform.OS === "web" && typeof window !== "undefined" && "speechSynthesis" in window) {
      return toggleWebSpeech(text, callbacks);
    }

    const isSpeaking = await Speech.isSpeakingAsync();
    if (isSpeaking) {
      await Speech.stop();
      callbacks.onEnd?.();
      return false;
    }

    Speech.speak(text, {
      ...NUMINOUS_VOICE,
      onStart: callbacks.onStart,
      onDone: callbacks.onEnd,
      onStopped: callbacks.onEnd,
      onError: () => callbacks.onEnd?.(),
    });
    return true;
  } catch (error) {
    callbacks.onEnd?.();
    console.error("Numinous speech playback failed:", error);
    return false;
  }
}

export async function stopSpeech() {
  if (Platform.OS === "web" && typeof window !== "undefined" && "speechSynthesis" in window) {
    webRun += 1;
    webSpeaking = false;
    window.speechSynthesis.cancel();
    return;
  }

  await Speech.stop();
}

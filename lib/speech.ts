import * as Speech from "expo-speech";

type SpeechCallbacks = {
  onStart?: () => void;
  onEnd?: () => void;
};

// A lower pitch and slower cadence give the Companion a fuller, more deliberate
// delivery. The actual voice timbre still comes from the voice installed on the
// user's device or browser; no third-party voice account or API key is required.
const NUMINOUS_VOICE = {
  language: "en-US",
  pitch: 0.72,
  rate: 0.82,
} as const;

export async function toggleSpeech(text: string, callbacks: SpeechCallbacks = {}) {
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
    onError: callbacks.onEnd,
  });
  return true;
}

export async function stopSpeech() {
  await Speech.stop();
}

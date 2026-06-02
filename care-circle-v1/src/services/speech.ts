import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

export type SpeechRecognitionSupport = 'available' | 'unavailable' | 'simulated-native';

type RecognitionConstructor = new () => SpeechRecognitionLike;

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  }
}

export interface SpeechSession {
  stop: () => void;
}

export function getSpeechRecognitionSupport(): SpeechRecognitionSupport {
  if (Platform.OS !== 'web') return 'simulated-native';
  if (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)) return 'available';
  return 'unavailable';
}

export function startWebSpeechRecognition(options: {
  onTranscript: (text: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): SpeechSession | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  if (!Recognition) return null;

  const recognition = new Recognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = 'en-US';
  recognition.onresult = (event) => {
    const transcript = event.results[0]?.[0]?.transcript;
    if (transcript) options.onTranscript(transcript);
  };
  recognition.onerror = (event) => {
    options.onError(event.error ? `Speech recognition error: ${event.error}` : 'Speech recognition stopped.');
  };
  recognition.onend = options.onEnd;
  recognition.start();

  return {
    stop: () => recognition.stop()
  };
}

export async function speak(message: string): Promise<void> {
  try {
    const available = await Speech.isSpeakingAsync().then(() => true).catch(() => true);
    if (available) {
      Speech.speak(message, { language: 'en-US', rate: 0.92, pitch: 1 });
    }
  } catch (error) {
    console.warn('Speech synthesis unavailable.', error);
  }
}

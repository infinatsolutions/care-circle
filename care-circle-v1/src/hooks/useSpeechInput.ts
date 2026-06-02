import { useCallback, useRef, useState } from 'react';

import { getSpeechRecognitionSupport, startWebSpeechRecognition, type SpeechSession } from '@/services/speech';

export function useSpeechInput(onTranscript: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState('Speech is ready.');
  const support = getSpeechRecognitionSupport();
  const sessionRef = useRef<SpeechSession | null>(null);

  const stopListening = useCallback(() => {
    sessionRef.current?.stop();
    sessionRef.current = null;
    setListening(false);
    setMessage('Not listening. You can type a request anytime.');
  }, []);

  const startListening = useCallback(() => {
    if (support !== 'available') {
      setListening(false);
      setMessage('Real speech recognition is not available here. Use the typed voice fallback or test buttons.');
      return;
    }

    setListening(true);
    setMessage('Listening. Speak a short Care Circle request.');
    const session = startWebSpeechRecognition({
      onTranscript: (text) => {
        onTranscript(text);
      },
      onError: (errorMessage) => {
        setMessage(errorMessage);
        setListening(false);
      },
      onEnd: () => {
        setListening(false);
        sessionRef.current = null;
      }
    });

    if (!session) {
      setListening(false);
      setMessage('Speech recognition could not start. Please type instead.');
      return;
    }

    sessionRef.current = session;
  }, [onTranscript, support]);

  return {
    listening,
    message,
    support,
    startListening,
    stopListening
  };
}

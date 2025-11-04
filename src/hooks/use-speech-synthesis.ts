"use client";

import { useState, useEffect, useCallback } from 'react';

type SpeechOptions = {
  text: string;
  lang?: string;
  pitch?: number;
  rate?: number;
  volume?: number;
};

export const useSpeechSynthesis = () => {
  const [isSupported, setIsSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);
      const updateVoices = () => {
        setVoices(window.speechSynthesis.getVoices());
      };
      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;

      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, []);

  const speak = useCallback(
    ({ text, lang = 'en-US', pitch = 1, rate = 1, volume = 1 }: SpeechOptions) => {
      if (!isSupported) {
        console.error('Speech synthesis not supported by this browser.');
        return;
      }
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.pitch = pitch;
      utterance.rate = rate;
      utterance.volume = volume;
      
      const englishVoices = voices.filter(voice => voice.lang.startsWith('en'));
      const preferredVoice = englishVoices.find(voice => voice.name.includes('Google') && voice.lang === 'en-US') || englishVoices[0];
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, voices]
  );

  return { speak, isSupported };
};

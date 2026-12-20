"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import type {
  SpeechRecognition,
  SpeechRecognitionEvent,
  SpeechRecognitionErrorEvent,
  SpeechRecognitionOptions,
} from "@/src//types/SpeechRecognition"; // ✅ 型をインポート

export const useSpeechRecognition = (options?: SpeechRecognitionOptions) => {
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [browserSupportsSpeechRecognition, setBrowserSupport] = useState(false);
  const [status, setStatus] = useState<"idle" | "connecting" | "connected" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const maxTimerRef = useRef<number | null>(null);
  const silenceTimerRef = useRef<number | null>(null);

  const stableOptions = JSON.stringify(options ?? {});

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setBrowserSupport(false);
      return;
    }

    setBrowserSupport(true);
    recognitionRef.current = new SpeechRecognition();

    const continuous = options?.continuous ?? true;
    const interimResults = options?.interimResults ?? true;
    const lang = options?.lang ?? "ja-JP";
    const silenceTimeoutMs = options?.silenceTimeoutMs ?? 10 * 1000;
    const maxListeningMs = options?.maxListeningMs ?? 60 * 1000;

    recognitionRef.current.lang = lang;
    recognitionRef.current.continuous = continuous;
    recognitionRef.current.interimResults = interimResults;

    const startSilenceTimer = () => {
      if (!silenceTimeoutMs) return;
      if (silenceTimerRef.current !== null) clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = window.setTimeout(() => recognitionRef.current?.stop(), silenceTimeoutMs);
    };

    const startMaxTimer = () => {
      if (!maxListeningMs) return;
      if (maxTimerRef.current !== null) clearTimeout(maxTimerRef.current);
      maxTimerRef.current = window.setTimeout(() => recognitionRef.current?.stop(), maxListeningMs);
    };

    recognitionRef.current.onstart = () => {
      startMaxTimer();
      startSilenceTimer();
      setListening(true);
      setStatus("connected");
      setErrorMessage("");
    };

    recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
      let fullTranscript = "";
      for (let i = 0; i < event.results.length; i++) {
        fullTranscript += event.results[i][0].transcript;
      }
      setTranscript(fullTranscript);
      startSilenceTimer();
    };

    recognitionRef.current.onend = () => {
      clearTimeout(maxTimerRef.current ?? undefined);
      clearTimeout(silenceTimerRef.current ?? undefined);
      setListening(false);
      setStatus("idle");
    };

    recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Speech recognition error:", event.error);
      setErrorMessage(event.message || event.error || "Speech recognition error");
      setStatus("error");
      setListening(false);
    };

    return () => recognitionRef.current?.abort();
  }, [stableOptions]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !listening) {
      setTranscript("");
      setStatus("connecting");
      setErrorMessage("");
      try {
        recognitionRef.current.start();
      } catch {
        setStatus("error");
        setErrorMessage("Failed to start speech recognition");
      }
    }
  }, [listening]);

  const stopListening = useCallback(() => recognitionRef.current?.stop(), []);
  const abortListening = useCallback(() => recognitionRef.current?.abort(), []);
  const resetTranscript = useCallback(() => setTranscript(""), []);

  return {
    transcript,
    listening,
    browserSupportsSpeechRecognition,
    startListening,
    stopListening,
    abortListening,
    resetTranscript,
    status,
    errorMessage,
  };
};
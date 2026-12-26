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
  const baseRef = useRef("");
  const canceledRef = useRef(false);
  const [canCancel, setCanCancel] = useState(false);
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
      setCanCancel(true);
      setStatus("connected");
      setErrorMessage("");
    };

    recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
      if (canceledRef.current) return;
      let fullTranscript = "";
      for (let i = 0; i < event.results.length; i++) {
        fullTranscript += event.results[i][0].transcript;
      }
      setTranscript(baseRef.current + fullTranscript);
      startSilenceTimer();
    };

    recognitionRef.current.onend = () => {
      clearTimeout(maxTimerRef.current ?? undefined);
      clearTimeout(silenceTimerRef.current ?? undefined);
      setListening(false);
      setStatus("idle");
    };

    recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === "aborted") return;
      console.error("Speech recognition error:", event.error);
      setErrorMessage(event.message || event.error || "Speech recognition error");
      setStatus("error");
      setListening(false);
    };

    return () => recognitionRef.current?.abort();
  }, [stableOptions]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !listening) {
      baseRef.current = transcript.trim() ? transcript.trimEnd() + "\n" : "";
      canceledRef.current = false;
      setStatus("connecting");
      setErrorMessage("");
      try {
        recognitionRef.current.start();
      } catch {
        setStatus("error");
        setErrorMessage("Failed to start speech recognition");
      }
    }
  }, [listening, transcript]);

  const stopListening = useCallback(() => recognitionRef.current?.stop(), []);
  const abortListening = useCallback(() => {
  canceledRef.current = true;
  recognitionRef.current?.abort();
  setTranscript(baseRef.current);
  setCanCancel(false);
}, []);

const editTranscript = useCallback((text: string) => {
  setTranscript(text);
  setCanCancel(false);
}, []);

const resetTranscript = useCallback(() => editTranscript(""), [editTranscript]);

  return {
    transcript,
    listening,
    setTranscript: editTranscript,
    canCancel,
    browserSupportsSpeechRecognition,
    startListening,
    stopListening,
    abortListening,
    resetTranscript,
    status,
    errorMessage,
  };
};
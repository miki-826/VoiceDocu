export interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

export interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

export interface SpeechRecognitionResult {
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
}

export interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

export interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

export interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: ((this: SpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => void) | null;
  onend: ((this: SpeechRecognition, ev: Event) => void) | null;
}

/**
 * useSpeechRecognition Hook 用の設定オプション
 */
export interface SpeechRecognitionOptions {
  /** 継続的に音声認識を行うかどうか（デフォルト: true） */
  continuous?: boolean;
  /** 中間結果を取得するかどうか（デフォルト: true） */
  interimResults?: boolean;
  /** 認識する言語（デフォルト: "ja-JP"） */
  lang?: string;
  /** 最大録音時間（ミリ秒）: 経過後に自動停止 */
  maxListeningMs?: number;
  /** 無音が続いたときに停止するまでの時間（ミリ秒） */
  silenceTimeoutMs?: number;
}

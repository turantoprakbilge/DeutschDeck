declare module "@met4citizen/talkinghead" {
  export class TalkingHead {
    constructor(node: HTMLElement, options?: Record<string, unknown>);
    showAvatar(
      avatar: {
        url: string;
        body?: "M" | "F";
        avatarMood?: string;
        lipsyncLang?: string;
      },
      onProgress?: (ev: { loaded?: number; total?: number }) => void,
    ): Promise<void>;
    speakAudio(
      audioObj: {
        audio: AudioBuffer;
        words?: string[];
        wtimes?: number[];
        wdurations?: number[];
      },
      opt?: { lipsyncLang?: string },
    ): void;
    stopSpeaking(): void;
    setMood(mood: string): void;
    setFixedValue(mt: string, val: number | null): void;
    start(): void;
    stop(): void;
    dispose(): void;
  }
}

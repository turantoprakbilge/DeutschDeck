import type {
  AgentCheatTopicId,
  AgentStudioTab,
  AgentViewId,
} from "../../shared/agent-tools.ts";
import type {
  GeneratedSet,
  GrammarTag,
  MistakeStatus,
  ObjectiveSubtestId,
  SubtestId,
} from "../../shared/types.ts";

export interface AppActionPayloads {
  navigate: { view: AgentViewId; studioTab?: AgentStudioTab };
  "studio-filters": {
    tab?: AgentStudioTab;
    subFilter?: "all" | ObjectiveSubtestId;
    grammarTag?: "all" | GrammarTag;
    regionFilter?: "ALL" | "DE" | "AT" | "CH";
  };
  "cheatsheet-topic": {
    topicId?: AgentCheatTopicId;
    tab?: "guide" | "practice" | "labs" | "flashcards";
    practiceKind?: "mc" | "order" | "match" | "error" | "grid";
    bookmarkRuleId?: string;
    bookmarked?: boolean;
    flashcardId?: string;
    flashcardMastered?: boolean;
  };
  "exam-launch": {
    examId?: string;
    order?: number;
    mode?: "full_written" | "lesen_sb" | "hoeren" | "schreiben";
  };
  "mistakes-action": {
    action: "filter" | "review" | "forge" | "refresh" | "open-set";
    status?: MistakeStatus | "";
    subtest?: SubtestId | "";
    tag?: GrammarTag | "";
    maxItems?: number;
    generatedSet?: GeneratedSet;
  };
  "settings-open": {
    section?: "ai" | "voice" | "appearance" | "ambient" | "backup";
  };
  "ambient-toggle": {
    open: boolean;
  };
  "daily-quest-start": {
    refresh?: boolean;
  };
  "refresh-dashboard": Record<string, never>;
  "launch-drill": {
    drillId: string;
  };
  "mentor-ask": {
    prompt: string;
    autoSend?: boolean;
  };
}

export type AppActionType = keyof AppActionPayloads;
type ActionListener<K extends AppActionType> = (payload: AppActionPayloads[K]) => void;

const listeners = new Map<AppActionType, Set<(payload: unknown) => void>>();
const pending = new Map<AppActionType, unknown>();

/**
 * Emits a typed in-app agent action event.
 * If `queueIfUnhandled` is true and no active subscriber is mounted yet (e.g., lazy-loaded view),
 * the payload is held briefly and consumed when the target view mounts.
 */
export function emitAppAction<K extends AppActionType>(
  type: K,
  payload: AppActionPayloads[K],
  options?: { queueIfUnhandled?: boolean },
): void {
  const subs = listeners.get(type);
  if (subs && subs.size > 0) {
    for (const cb of subs) {
      try {
        cb(payload);
      } catch (err) {
        console.error(`[actionBus] handler failed for "${type}":`, err);
      }
    }
    return;
  }
  if (options?.queueIfUnhandled !== false) {
    pending.set(type, payload);
  }
}

export function onAppAction<K extends AppActionType>(
  type: K,
  listener: ActionListener<K>,
): () => void {
  let set = listeners.get(type);
  if (!set) {
    set = new Set();
    listeners.set(type, set);
  }
  const wrapped = listener as (payload: unknown) => void;
  set.add(wrapped);
  return () => {
    set?.delete(wrapped);
    if (set && set.size === 0) listeners.delete(type);
  };
}

export function consumePendingAppAction<K extends AppActionType>(
  type: K,
): AppActionPayloads[K] | null {
  if (!pending.has(type)) return null;
  const payload = pending.get(type) as AppActionPayloads[K];
  pending.delete(type);
  return payload;
}

export function clearPendingAppActions(): void {
  pending.clear();
}

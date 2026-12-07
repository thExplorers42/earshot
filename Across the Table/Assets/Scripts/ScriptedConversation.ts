// Pure conversation model for Across the Table. No Lens Studio APIs here, so
// the same file runs in the Lens and under `node --test`.

export type Speaker = "maya" | "leo";
export type Language = "English" | "Español";
export type Phase = "intro" | "talking" | "complete";

export type Turn = {
  speaker: Speaker;
  English: string;
  Español: string;
  points?: boolean;
  /** Synthetic voice clip (Assets/Audio/Voices/<clip>.mp3) and its length. */
  clip: string;
  audioMs: number;
};

export const speakers: Record<Speaker, string> = { maya: "Maya", leo: "Leo" };
export const simulationLabel = "Scripted demo · synthetic voices";
/** One instruction, shown on the object it is about (≤ 40 characters). */
export const onboardingLine = "Captions sit beside each voice.";

// Fictional café exchange. Leo arrives out of view, so the very first line
// shows the edge cue before anything else happens.
export const turns: Turn[] = [
  { speaker: "leo", English: "Hi! Sorry I’m late. Is this seat free?", Español: "¡Hola! Perdón por la demora. ¿Está libre?", clip: "line1", audioMs: 3059 },
  { speaker: "maya", English: "It’s yours. I saved the one by the window.", Español: "Es tuyo. Te guardé el de la ventana.", points: true, clip: "line2", audioMs: 2595 },
  { speaker: "leo", English: "Perfect. Have you ordered yet?", Español: "Perfecto. ¿Ya pediste?", clip: "line3", audioMs: 2265 },
  { speaker: "maya", English: "Not yet. The soup’s sold out, so pasta.", Español: "Todavía no. Se acabó la sopa: pasta.", clip: "line4", audioMs: 4458 },
  { speaker: "leo", English: "Pasta for me too. My treat today!", Español: "Pasta para mí también. ¡Hoy invito yo!", clip: "line5", audioMs: 2942 },
];

export const readWindowMs = 12_000;
export const fadeMs = 800;
export const recallWindowMs = 15_000;
export const recallCount = 3;
export const finishDelayMs = 4_000;

/** Reading time a line gets after it is seen, before the next speaker talks. */
export function turnGapMs(turn: Turn): number {
  return Math.max(2_500 + 60 * turn.English.length, turn.audioMs + 1_200);
}

export type SpeakerCaption = {
  text: string;
  /** 0 hidden … 1 fully visible; includes fade-in and fade-out. */
  opacity: number;
  /** The line currently being spoken (others are dimmed older lines). */
  current: boolean;
  /** Spoken but not yet seen: the caption is waiting for the wearer. */
  waiting: boolean;
};

export type ConversationView = {
  phase: Phase;
  language: Language;
  turnNumber: number;
  turnCount: number;
  /** Speaker whose current line has not been seen yet (drives the edge cue). */
  unseenSpeaker: Speaker | null;
  captions: Record<Speaker, SpeakerCaption | null>;
  recallOpen: boolean;
  recallLines: string[];
  /** End-of-conversation summary (complete phase only). */
  summary: string;
  /** The line being voiced now: who, which clip, and when it started (for audio and lip sync). */
  speech: { speaker: Speaker; clip: string; startedAtMs: number; audioMs: number; points: boolean; index: number } | null;
  primaryLabel: string;
};

export function summarize(foundOutOfView: number): string {
  const leo = turns.filter(t => t.speaker === "leo").length;
  const found = foundOutOfView === 1 ? "1 line started out of view" : foundOutOfView + " lines started out of view";
  const total = "You followed all " + turns.length + " lines: " + leo + " from Leo, " + (turns.length - leo) + " from Maya.";
  return foundOutOfView > 0 ? total + " " + found + ", and the arrow led you to each one." : total;
}

export class ScriptedConversation {
  private language: Language = "English";
  private index = -1;
  private phase: Phase = "intro";
  private seenAt: (number | null)[] = turns.map(() => null);
  private readUntil: number[] = turns.map(() => 0);
  private spokenAt: number[] = turns.map(() => 0);
  private foundOutOfView = 0;
  private recallUntil = 0;
  private finishedAt: number | null = null;

  /** Back to the intro state (used when a profile is chosen again). */
  reset(): void {
    this.index = -1;
    this.phase = "intro";
    this.recallUntil = 0;
    this.finishedAt = null;
  }

  start(nowMs: number): void {
    this.index = 0;
    this.phase = "talking";
    this.seenAt = turns.map(() => null);
    this.readUntil = turns.map(() => 0);
    this.spokenAt = turns.map(() => 0);
    this.spokenAt[0] = nowMs;
    this.foundOutOfView = 0;
    this.recallUntil = 0;
    this.finishedAt = null;
  }

  /** Primary control: Start conversation in intro, Start again when complete. */
  primary(nowMs: number): void {
    if (this.phase === "talking") this.toggleRecall(nowMs);
    else this.start(nowMs);
  }

  toggleLanguage(nowMs: number): void {
    this.language = this.language === "English" ? "Español" : "English";
    // Captions still on screen get a fresh reading window in the new language.
    for (let i = 0; i <= this.index; i += 1) {
      if (nowMs < this.readUntil[i]) this.readUntil[i] = nowMs + readWindowMs;
    }
    if (this.recallOpenAt(nowMs)) this.recallUntil = nowMs + recallWindowMs;
  }

  toggleRecall(nowMs: number): void {
    if (this.index < 0) return;
    if (this.recallOpenAt(nowMs)) this.closeRecall(nowMs);
    else this.recallUntil = nowMs + recallWindowMs;
  }

  /**
   * Advance the scripted conversation. `inView` lists the speakers the wearer
   * can currently see. Returns the turn that was just revealed, if any.
   */
  tick(nowMs: number, inView: Speaker[]): Turn | null {
    if (this.phase !== "talking") return null;
    if (this.recallOpenAt(nowMs)) return null; // speakers wait while the wearer catches up
    if (this.recallUntil > 0) this.closeRecall(nowMs);

    const turn = turns[this.index];
    const seen = this.seenAt[this.index];
    if (seen === null) {
      if (!inView.includes(turn.speaker)) return null;
      this.seenAt[this.index] = nowMs;
      if (nowMs - this.spokenAt[this.index] > 300) this.foundOutOfView += 1;
      this.readUntil[this.index] = nowMs + readWindowMs;
      return turn;
    }
    if (nowMs - seen < turnGapMs(turn)) return null;
    if (this.index < turns.length - 1) {
      this.index += 1;
      this.spokenAt[this.index] = nowMs;
      return this.tick(nowMs, inView);
    }
    if (this.finishedAt === null) this.finishedAt = seen + turnGapMs(turn);
    if (nowMs >= this.finishedAt + finishDelayMs) {
      this.phase = "complete";
      this.recallUntil = 0;
    }
    return null;
  }

  view(nowMs: number): ConversationView {
    const recallOpen = this.phase === "talking" && this.recallOpenAt(nowMs);
    const captions: Record<Speaker, SpeakerCaption | null> = { maya: null, leo: null };
    if (this.phase === "talking") {
      for (let i = this.index; i >= 0; i -= 1) {
        const turn = turns[i];
        if (captions[turn.speaker]) continue;
        const seen = this.seenAt[i];
        const current = i === this.index;
        if (seen === null) {
          if (current) captions[turn.speaker] = { text: turn[this.language], opacity: 1, current, waiting: true };
          continue;
        }
        const opacity = Math.max(0, Math.min(1, (nowMs - seen) / 250, (this.readUntil[i] - nowMs) / fadeMs));
        if (opacity <= 0) continue;
        captions[turn.speaker] = { text: turn[this.language], opacity: current ? opacity : opacity * 0.6, current, waiting: false };
      }
    }
    const spoken = turns.slice(0, Math.max(0, this.index + 1));
    const line = (turn: Turn) => speakers[turn.speaker] + " · " + turn[this.language];
    const current = this.index >= 0 ? turns[this.index] : null;
    return {
      phase: this.phase,
      language: this.language,
      turnNumber: this.index + 1,
      turnCount: turns.length,
      unseenSpeaker: this.phase === "talking" && current && this.seenAt[this.index] === null ? current.speaker : null,
      captions,
      recallOpen,
      recallLines: recallOpen ? spoken.slice(-recallCount).map(line) : [],
      summary: this.phase === "complete" ? summarize(this.foundOutOfView) : "",
      speech: this.phase === "talking" && current
        ? { speaker: current.speaker, clip: current.clip, startedAtMs: this.spokenAt[this.index], audioMs: current.audioMs, points: !!current.points, index: this.index }
        : null,
      primaryLabel: this.phase === "intro" ? "Start conversation"
        : this.phase === "complete" ? "Start again"
        : recallOpen ? "Back to live" : "Missed that?",
    };
  }

  private recallOpenAt(nowMs: number): boolean {
    return nowMs < this.recallUntil;
  }

  private closeRecall(nowMs: number): void {
    // Time spent catching up does not eat into the current line's reading time.
    const opened = this.recallUntil - recallWindowMs;
    const paused = Math.max(0, Math.min(nowMs, this.recallUntil) - opened);
    for (let i = 0; i <= this.index; i += 1) {
      if (this.seenAt[i] !== null) {
        this.seenAt[i] = (this.seenAt[i] as number) + paused;
        this.readUntil[i] += paused;
      }
    }
    this.recallUntil = 0;
  }
}

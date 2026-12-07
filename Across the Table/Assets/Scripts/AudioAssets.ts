// Literal requireAsset paths so Lens Studio tracks every audio dependency.
export function loadVoices(): Record<string, AudioTrackAsset> {
  return {
    "behind": requireAsset("../Audio/Voices/behind.mp3") as AudioTrackAsset,
    "clock_1": requireAsset("../Audio/Voices/clock_1.mp3") as AudioTrackAsset,
    "clock_10": requireAsset("../Audio/Voices/clock_10.mp3") as AudioTrackAsset,
    "clock_11": requireAsset("../Audio/Voices/clock_11.mp3") as AudioTrackAsset,
    "clock_12": requireAsset("../Audio/Voices/clock_12.mp3") as AudioTrackAsset,
    "clock_2": requireAsset("../Audio/Voices/clock_2.mp3") as AudioTrackAsset,
    "clock_3": requireAsset("../Audio/Voices/clock_3.mp3") as AudioTrackAsset,
    "clock_4": requireAsset("../Audio/Voices/clock_4.mp3") as AudioTrackAsset,
    "clock_5": requireAsset("../Audio/Voices/clock_5.mp3") as AudioTrackAsset,
    "clock_6": requireAsset("../Audio/Voices/clock_6.mp3") as AudioTrackAsset,
    "clock_7": requireAsset("../Audio/Voices/clock_7.mp3") as AudioTrackAsset,
    "clock_8": requireAsset("../Audio/Voices/clock_8.mp3") as AudioTrackAsset,
    "clock_9": requireAsset("../Audio/Voices/clock_9.mp3") as AudioTrackAsset,
    "close": requireAsset("../Audio/Voices/close.mp3") as AudioTrackAsset,
    "guide_arrive": requireAsset("../Audio/Voices/guide_arrive.mp3") as AudioTrackAsset,
    "guide_start": requireAsset("../Audio/Voices/guide_start.mp3") as AudioTrackAsset,
    "line1": requireAsset("../Audio/Voices/line1.mp3") as AudioTrackAsset,
    "line2": requireAsset("../Audio/Voices/line2.mp3") as AudioTrackAsset,
    "line3": requireAsset("../Audio/Voices/line3.mp3") as AudioTrackAsset,
    "line4": requireAsset("../Audio/Voices/line4.mp3") as AudioTrackAsset,
    "line5": requireAsset("../Audio/Voices/line5.mp3") as AudioTrackAsset,
    "obj_chair": requireAsset("../Audio/Voices/obj_chair.mp3") as AudioTrackAsset,
    "obj_seat": requireAsset("../Audio/Voices/obj_seat.mp3") as AudioTrackAsset,
    "obj_table": requireAsset("../Audio/Voices/obj_table.mp3") as AudioTrackAsset,
    "steps_1": requireAsset("../Audio/Voices/steps_1.mp3") as AudioTrackAsset,
    "steps_2": requireAsset("../Audio/Voices/steps_2.mp3") as AudioTrackAsset,
    "steps_3": requireAsset("../Audio/Voices/steps_3.mp3") as AudioTrackAsset,
    "steps_many": requireAsset("../Audio/Voices/steps_many.mp3") as AudioTrackAsset,
  };
}

export function loadSounds(): Record<string, AudioTrackAsset> {
  return {
    "arrive": requireAsset("../GeneratedSFX/arrive.wav") as AudioTrackAsset,
    "cafe_bed": requireAsset("../GeneratedSFX/cafe_bed.mp3") as AudioTrackAsset,
    "cue_chime": requireAsset("../GeneratedSFX/cue_chime.wav") as AudioTrackAsset,
    "finale": requireAsset("../GeneratedSFX/finale.wav") as AudioTrackAsset,
    "recap_close": requireAsset("../GeneratedSFX/recap_close.wav") as AudioTrackAsset,
    "recap_open": requireAsset("../GeneratedSFX/recap_open.wav") as AudioTrackAsset,
    "sonar_ping": requireAsset("../GeneratedSFX/sonar_ping.wav") as AudioTrackAsset,
    "sonar_ping_1": requireAsset("../GeneratedSFX/sonar_ping_1.wav") as AudioTrackAsset,
    "sonar_ping_2": requireAsset("../GeneratedSFX/sonar_ping_2.wav") as AudioTrackAsset,
    "sonar_ping_3": requireAsset("../GeneratedSFX/sonar_ping_3.wav") as AudioTrackAsset,
    "sonar_ping_4": requireAsset("../GeneratedSFX/sonar_ping_4.wav") as AudioTrackAsset,
    "ui_click": requireAsset("../GeneratedSFX/ui_click.wav") as AudioTrackAsset,
    "ui_hover": requireAsset("../GeneratedSFX/ui_hover.wav") as AudioTrackAsset,
    "ui_toggle_off": requireAsset("../GeneratedSFX/ui_toggle_off.wav") as AudioTrackAsset,
    "ui_toggle_on": requireAsset("../GeneratedSFX/ui_toggle_on.wav") as AudioTrackAsset,
  };
}

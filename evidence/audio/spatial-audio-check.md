# Spatial audio check (Interactive Preview, 2026-12-08 00:42 IST)

**Fix.** On Spectacles, `AudioComponent.spatialAudio.enabled` alone does not pan. Its `positionEffect` and `distanceEffect` are separate and default to off. `AcrossTheTable.ts` `audio()` now enables both (distance 60–1500 cm). The camera also gets an `AudioListenerComponent` at start.

**Method.** I made a window-only ScreenCaptureKit recording of the Lens Studio window, with the app audio (`winrec2`). The run was the captions profile with the head facing Maya. Leo sits 42° to the right. I measured per-second left and right RMS with `tools/voice/measure_lr.py` and matched the seconds to Lens log timestamps. The recording started at 00:42:16.

| Event (Lens log) | Clip second | R − L |
|---|---|---|
| Leo's cue chime and voice line 1 (00:42:37.9), Leo out of view on the right | 20–23 | +4.4, +1.7, +0.7, +1.3 dB |
| Maya's voice line 2 (00:42:50.5), Maya about 6° left of centre | 34–36 | −0.4 dB |
| Leo's chime and line 3 (00:43:00.4), Leo out of view on the right | 39–45 | +4.7, +5.2 … +1.4 dB |

Before the fix, the same moments measured within ±0.5 dB, so there was no panning. Raw per-second levels are in `spatial-lr-levels.txt`.

**Limits.**
- Preview's spatializer pans modestly: about 5 dB for the chime and 1–2 dB for speech.
- I have not heard it on device.
- The guide's callouts come from the marker being announced: the voice source moves to the seat, the chair or the table before each callout. The sonar plays from the seat marker. I haven't measured these separately; they use the same `audio()` path.

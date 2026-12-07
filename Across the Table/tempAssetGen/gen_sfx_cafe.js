// Across the Table sound set, made offline with CLAD /build-sfx (ls-clad 1.1.0 engine).
// node tempAssetGen/gen_sfx_cafe.js
const path = require('path');
const fs = require('fs');
const ENGINE = '/Users/saurabh/.codex/plugins/cache/ls-extensions/ls-clad/1.1.0/skills/build-sfx/tools';
const audio = require(ENGINE);
const PROJECT_ASSETS_SFX = '/Users/saurabh/.t3/worktrees/ar-with-specs/specs-conversation-3f2b86a4a63135cb/Across the Table/Assets/GeneratedSFX';
fs.mkdirSync(PROJECT_ASSETS_SFX, { recursive: true });
const SR = audio.SAMPLE_RATE;
const p = audio.sfx_presets;

function save(buf, name, normalize = 'peak') {
  audio.mix_bus.masterChain(buf, { normalize });
  audio.WavBuilder.write(buf, path.join(PROJECT_ASSETS_SFX, name + '.wav'));
  console.log('wrote', name);
}

// Bell partial stack (fundamental + 2.76x + 5.4x, ~1.6 s decay): a soft, unmistakable
// "someone is speaking over there" chime, played from the off-view speaker's position.
function bell(freq, dur = 1.8, level = 1) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const partials = [[1, 1, 2.2], [2.76, 0.42, 3.6], [5.4, 0.2, 6]];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let v = 0;
    for (const [r, a, d] of partials) v += a * Math.sin(2 * Math.PI * freq * r * t) * Math.exp(-d * t);
    out[i] = level * v * Math.min(1, t / 0.004);
  }
  return out;
}

// Cue chime: two gentle bells, rising (attention without alarm).
{
  const out = new Float32Array(Math.floor(2.0 * SR));
  audio.addInto(out, bell(880), 0, 0.5);
  audio.addInto(out, bell(1174.7), Math.floor(0.14 * SR), 0.42);
  save(audio.mix_bus.applyFx(out, { reverb: 'smallRoom', gain: 0.8 }), 'cue_chime');
}

// Sonar ping for the audio guide: short sine blip with a soft tail.
{
  const n = Math.floor(0.35 * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] = Math.sin(2 * Math.PI * 990 * t) * Math.exp(-14 * t) * Math.min(1, t / 0.003);
  }
  save(audio.mix_bus.applyFx(out, { reverb: 'smallRoom', gain: 0.7 }), 'sonar_ping');
}

// Buttons: soft click; language toggle; recap open/close.
save(p.uiClick({ character: 'soft' }), 'ui_click');
save(p.uiToggle({ on: true }), 'ui_toggle_on');
save(p.uiToggle({ on: false }), 'ui_toggle_off');
save(p.uiHover({}), 'ui_hover');
save(p.whoosh({ duration: 0.45, size: 0.3, direction: 'up' }), 'recap_open');
save(p.whoosh({ duration: 0.4, size: 0.3, direction: 'down' }), 'recap_close');

// Arrival: a rising glissando with a soft light-sweep feel.
save(p.magicChime({}), 'arrive');

// Finale: four bell bursts 0.28 s apart, rising, then a sparkle tail.
{
  const out = new Float32Array(Math.floor(3.2 * SR));
  [659.3, 784, 987.8, 1318.5].forEach((f, k) => audio.addInto(out, bell(f, 2.2), Math.floor(k * 0.28 * SR), 0.5 + 0.05 * k));
  audio.addInto(out, p.sparkle({ duration: 1.6 }), Math.floor(0.9 * SR), 0.35);
  save(audio.mix_bus.applyFx(out, { reverb: 'hall', gain: 0.85 }), 'finale');
}

// Café bed: low murmur + room tone + a few cup clinks. Loops; kept quiet in the Lens.
{
  const dur = 24;
  const murmur = audio.granular.crowdMurmur(dur, 0.35);
  const tone = audio.granular.roomTone(dur);
  const n = Math.floor(dur * SR);
  const left = new Float32Array(n), right = new Float32Array(n);
  const ml = murmur.left || murmur, mr = murmur.right || murmur;
  const tl = tone.left || tone, tr = tone.right || tone;
  for (let i = 0; i < n; i++) {
    left[i] = 0.8 * ml[i] + 0.35 * tl[i];
    right[i] = 0.8 * mr[i] + 0.35 * tr[i];
  }
  for (const [at, pan] of [[3.1, 0.3], [9.7, -0.5], [15.2, 0.6], [20.4, -0.2]]) {
    const clink = p.impact({ material: 'glass', size: 0.15 });
    const c = clink.left || clink;
    const start = Math.floor(at * SR);
    for (let i = 0; i < c.length && start + i < n; i++) {
      left[start + i] += 0.12 * c[i] * (1 - pan) / 2;
      right[start + i] += 0.12 * c[i] * (1 + pan) / 2;
    }
  }
  // Crossfade the ends so the loop point is seamless.
  const fade = Math.floor(1.5 * SR);
  for (let i = 0; i < fade; i++) {
    const k = i / fade;
    left[i] = left[i] * k + left[n - fade + i] * (1 - k);
    right[i] = right[i] * k + right[n - fade + i] * (1 - k);
  }
  save({ left: left.subarray(0, n - fade), right: right.subarray(0, n - fade) }, 'cafe_bed', 'rms');
}

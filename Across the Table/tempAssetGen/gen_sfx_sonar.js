// Rising sonar set for the audio guide (CLAD /build-sfx engine): four pings, far → near,
// a musical step apart, so getting closer is heard as pitch going up as well as faster pings.
// node tempAssetGen/gen_sfx_sonar.js
const path = require('path');
const ENGINE = '/Users/saurabh/.codex/plugins/cache/ls-extensions/ls-clad/1.1.0/skills/build-sfx/tools';
const audio = require(ENGINE);
const OUT = path.join(__dirname, '..', 'Assets', 'GeneratedSFX');
const SR = audio.SAMPLE_RATE;
[659.3, 784.0, 987.8, 1174.7].forEach((freq, i) => {
  const n = Math.floor(0.35 * SR);
  const out = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const t = k / SR;
    out[k] = (Math.sin(2 * Math.PI * freq * t) + 0.18 * Math.sin(4 * Math.PI * freq * t)) * Math.exp(-14 * t) * Math.min(1, t / 0.003);
  }
  const buf = audio.mix_bus.applyFx(out, { reverb: 'smallRoom', gain: 0.7 });
  audio.mix_bus.masterChain(buf, { normalize: 'peak' });
  audio.WavBuilder.write(buf, path.join(OUT, 'sonar_ping_' + (i + 1) + '.wav'));
  console.log('wrote sonar_ping_' + (i + 1));
});

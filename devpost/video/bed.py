# Procedural soft "acoustic" bed: plucked arpeggios + warm pad + bass. No samples, no AI.
import sys, numpy as np, wave
out, dur = sys.argv[1], float(sys.argv[2]); sr = 48000
N = int(sr*(dur+1)); L = np.zeros(N); R = np.zeros(N)
def hz(m): return 440*2**((m-69)/12)
def pluck(m, t0, amp, pan):
    n = int(sr*3.0); t = np.arange(n)/sr; f = hz(m); y = np.zeros(n)
    for k in range(1, 8):
        y += (1/k**1.6)*np.sin(2*np.pi*f*k*t + k)*np.exp(-t*(1.6+0.9*k))
    y *= np.minimum(1, t/0.004)*amp
    i = int(t0*sr); e = min(N, i+n); y = y[:e-i]
    L[i:e] += y*(1-pan); R[i:e] += y*pan
bpm = 64; beat = 60/bpm
chords = [[48,55,64,71,74],[45,52,60,67,72],[41,48,57,64,69],[43,50,59,62,67]]  # Cmaj9, Am7, Fmaj7, G6
pattern = [0,2,3,4,3,2,1,2]
t = 0.0; ci = 0; rng = np.random.default_rng(3)
while t < dur:
    ch = chords[ci % 4]
    pluck(ch[0]-12, t, 0.5, 0.5)
    for b in range(16):
        tt = t + b*beat/2 + rng.uniform(0, 0.012)
        if tt >= dur: break
        nn = ch[pattern[b % 8]]; pluck(nn, tt, 0.28*(1.0 if b % 4 == 0 else 0.75), 0.35 + 0.3*((b % 3)/2))
    # pad
    n = int(sr*8*beat); tp = np.arange(n)/sr; env = np.minimum(1, tp/1.5)*np.minimum(1, (tp[::-1])/1.5)
    pad = sum(np.sin(2*np.pi*hz(m)*tp)*0.03 for m in ch[1:4])*env
    i = int(t*sr); e = min(N, i+n); L[i:e] += pad[:e-i]; R[i:e] += pad[:e-i]
    t += 8*beat; ci += 1
k = int(sr*min(2.0, dur)); fade = np.linspace(0, 1, k); L[:k] *= fade; R[:k] *= fade
st = np.stack([L, R], 1)[:int(sr*dur)]; st = st/np.abs(st).max()*0.6
w = wave.open(out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((st*32767).astype("<i2").tobytes()); w.close()

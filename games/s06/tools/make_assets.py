#!/usr/bin/env python3
"""
Builds games/s06/assets.js

  - Voice clips rendered offline with espeak-ng + MBROLA (us1, female US English),
    driven phoneme-by-phoneme so the phonics sounds are exact (/b/, /sss/, /mmm/ ...).
  - Each letter gets:   phon  (the letter's sound, spoken)
                        word  (the picture word, spoken)
                        song  (the sung vocal line of the letter's short song)
  - Clips are encoded as small mono MP3 and embedded as base64, so the game is
    fully offline and plays through WebAudio (no flaky speechSynthesis).
  - The Fredoka (OFL) rounded font is embedded as well.

Requirements: apt install espeak-ng mbrola mbrola-us1 ; ffmpeg ; numpy
Usage: python3 tools/make_assets.py  (run from games/s06)
"""
import base64, json, math, os, subprocess, sys, tempfile, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
US1 = '/usr/share/mbrola/us1/us1'
FONT = os.environ.get('FREDOKA_WOFF2', os.path.join(HERE, 'fredoka-latin-600-normal.woff2'))
SR = 16000
CAL_T = 0.2

VOWELS = set('i I E { A V O U u @ r= EI AI OI @U aU'.split())
PITCHABLE_CONS = set('m n N l r v z w j b d g D Z dZ'.split())
VOICED = VOWELS | PITCHABLE_CONS
NUCLEUS_CONS = ['m', 'n', 'l', 'r=', 'v', 'z']          # sustained phonics sounds that can be sung
UNVOICED_NUC = ['s', 'f', 'S', 'h']

ONSET_MS = {'b': 55, 'd': 55, 'g': 60, 'p': 70, 't': 70, 'k': 75, 'p_h': 85, 't_h': 85, 'k_h': 90,
            'f': 95, 's': 95, 'S': 100, 'v': 70, 'z': 80, 'h': 80, 'dZ': 95, 'tS': 95,
            'm': 70, 'n': 65, 'l': 65, 'r': 65, 'w': 75, 'j': 65, 'N': 70}

# ---------------------------------------------------------------------------
# The 26 letters.  phon = spoken phonics sound, sing = sung phonics syllable,
# syl = sung syllables of the word, stress = stressed syllable index,
# name = sung letter name (list of syllables)
# ---------------------------------------------------------------------------
L = {
 'A': dict(word='apple',    syl=['{', 'p @ l'],            stress=0, phon=[('{', 340)],              sing='{',     name=['EI']),
 'B': dict(word='ball',     syl=['b O l'],                 stress=0, phon=[('b', 70), ('@', 120)],   sing='b V',   name=['b i']),
 'C': dict(word='cat',      syl=['k_h { t'],               stress=0, phon=[('k_h', 115), ('@', 90)], sing='k_h V', name=['s i']),
 'D': dict(word='dog',      syl=['d A g'],                 stress=0, phon=[('d', 70), ('@', 120)],   sing='d V',   name=['d i']),
 'E': dict(word='egg',      syl=['E g'],                   stress=0, phon=[('E', 330)],              sing='E',     name=['i']),
 'F': dict(word='fish',     syl=['f I S'],                 stress=0, phon=[('f', 430)],              sing='f',     name=['E f']),
 'G': dict(word='guitar',   syl=['g I', 't_h A r'],        stress=1, phon=[('g', 75), ('@', 120)],   sing='g V',   name=['dZ i']),
 'H': dict(word='hen',      syl=['h E n'],                 stress=0, phon=[('h', 130), ('@', 110)],  sing='h V',   name=['EI tS']),
 'I': dict(word='igloo',    syl=['I g', 'l u'],            stress=0, phon=[('I', 310)],              sing='I',     name=['AI']),
 'J': dict(word='jelly',    syl=['dZ E', 'l i'],           stress=0, phon=[('dZ', 110), ('@', 110)], sing='dZ V',  name=['dZ EI']),
 'K': dict(word='key',      syl=['k_h i'],                 stress=0, phon=[('k_h', 115), ('@', 90)], sing='k_h V', name=['k_h EI']),
 'L': dict(word='lemon',    syl=['l E', 'm @ n'],          stress=0, phon=[('l', 400)],              sing='l',     name=['E l']),
 'M': dict(word='maracas',  syl=['m @', 'r A', 'k @ s'],   stress=1, phon=[('m', 400)],              sing='m',     name=['E m']),
 'N': dict(word='noodles',  syl=['n u', 'd @ l z'],        stress=0, phon=[('n', 400)],              sing='n',     name=['E n']),
 'O': dict(word='octopus',  syl=['A k', 't_h @', 'p @ s'], stress=0, phon=[('A', 330)],              sing='A',     name=['@U']),
 'P': dict(word='popcorn',  syl=['p_h A p', 'k O r n'],    stress=0, phon=[('p_h', 105), ('@', 90)], sing='p_h V', name=['p_h i']),
 'Q': dict(word='queen',    syl=['k w i n'],               stress=0, phon=[('k', 85), ('w', 90), ('@', 110)], sing='k w V', name=['k j u']),
 'R': dict(word='rabbit',   syl=['r {', 'b I t'],          stress=0, phon=[('r=', 400)],             sing='r=',    name=['A r']),
 'S': dict(word='sausage',  syl=['s O', 's I dZ'],         stress=0, phon=[('s', 440)],              sing='s',     name=['E s']),
 'T': dict(word='teapot',   syl=['t_h i', 'p A t'],        stress=0, phon=[('t_h', 115), ('@', 90)], sing='t_h V', name=['t_h i']),
 'U': dict(word='umbrella', syl=['V m', 'b r E', 'l @'],   stress=1, phon=[('V', 310)],              sing='V',     name=['j u']),
 'V': dict(word='violin',   syl=['v AI', '@', 'l I n'],    stress=2, phon=[('v', 400)],              sing='v',     name=['v i']),
 'W': dict(word='whale',    syl=['w EI l'],                stress=0, phon=[('w', 130), ('@', 120)],  sing='w V',   name=['d V', 'b @', 'l j u']),
 'X': dict(word='box',      syl=['b A k s'],               stress=0, phon=[('k', 95), ('s', 300)],   sing='k s',   name=['E k s']),
 'Y': dict(word='yo-yo',    syl=['j @U', 'j @U'],          stress=0, phon=[('j', 110), ('@', 120)],  sing='j V',   name=['w AI']),
 'Z': dict(word='zebra',    syl=['z i', 'b r @'],          stress=0, phon=[('z', 400)],              sing='z',     name=['z i']),
}
ORDER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

# ---------------------------------------------------------------------------
# Song: original 4-bar tune.  Beats:  0 S | 1 S | 2-3 WORD | 4-7 (object sound)
#                                     8 S | 9 S | 10-11 WORD | 12 NAME | 13 NAME | 14-15 S
# degrees: 1..8 of the major scale.  chords: one roman numeral per beat (16 beats)
# ---------------------------------------------------------------------------
VARIANTS = [
  dict(mel=[3, 3, (5, 5), 4, 4, (6, 5), 3, 2, 1], chords='I I I I V V V V IV IV IV IV I V I I'),
  dict(mel=[5, 5, (3, 1), 6, 6, (5, 3), 2, 2, 1], chords='I I I I IV IV V V IV IV I I V V I I'),
  dict(mel=[1, 3, (5, 5), 6, 5, (3, 3), 2, 3, 1], chords='I I I I V V V V IV I I I V I I I'),
  dict(mel=[5, 3, (5, 6), 5, 3, (2, 2), 4, 3, 1], chords='I I I IV V V V V I I V V IV I I I'),
]
TONICS = [60, 57, 58, 59, 56, 60, 58]
BPMS = [112, 108, 116, 104, 112, 120, 110]
DEG = {1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 8: 12}


def midi_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def nucleus_index(phs):
    for i, p in enumerate(phs):
        if p in VOWELS:
            return i, True
    for i, p in enumerate(phs):
        if p in NUCLEUS_CONS:
            return i, True
    for i in range(len(phs) - 1, -1, -1):
        if phs[i] in UNVOICED_NUC:
            return i, False
    return len(phs) - 1, False


class Pho:
    """Accumulates MBROLA .pho lines with absolute timing in seconds."""

    def __init__(self):
        self.items = []  # (ph, start, dur, pitchfunc or None)
        self.t = 0.0

    def sil(self, d):
        if d > 0.0005:
            self.items.append(('_', self.t, d, None))
            self.t += d

    def ph(self, p, d, pitch=None):
        d = max(0.02, d)
        self.items.append((p, self.t, d, pitch))
        self.t += d

    def text(self):
        out = []
        for p, st, d, pf in self.items:
            ms = int(round(d * 1000))
            if pf is None or p == '_' or p not in VOICED:
                out.append(f'{p} {ms}')
                continue
            n = max(2, min(24, int(d / 0.04) + 1))
            pts = []
            for k in range(n):
                frac = k / (n - 1)
                pts.append(f'{int(round(frac * 100))} {int(round(pf(st + frac * d)))}')
            out.append(f'{p} {ms} ' + ' '.join(pts))
        return '\n'.join(out) + '\n'


def render(pho_text, name, tmp):
    pf = os.path.join(tmp, name + '.pho')
    wf = os.path.join(tmp, name + '.wav')
    with open(pf, 'w') as f:
        f.write(pho_text)
    r = subprocess.run(['mbrola', '-e', US1, pf, wf], capture_output=True, text=True)
    if r.returncode != 0:
        print(pho_text)
        raise SystemExit(f'mbrola failed for {name}: {r.stderr}')
    with wave.open(wf) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    return x


def finish(x, fade_ms=12, peak=0.86):
    x = x - np.mean(x)
    m = np.max(np.abs(x)) or 1.0
    x = x * (peak / m)
    n = int(SR * fade_ms / 1000)
    if n and len(x) > 2 * n:
        ramp = np.linspace(0, 1, n)
        x[:n] *= ramp
        x[-n:] *= ramp[::-1]
    return x


def level_notes(x, regions):
    """Even out loudness note by note (fricative phonics like /f/ /s/ are far weaker than vowels)."""
    g = np.ones(len(x))
    ramp = int(SR * 0.012)
    for t0, t1, voiced in regions:
        a, b = int(t0 * SR), min(len(x), int(t1 * SR))
        if b - a < 40:
            continue
        rms = float(np.sqrt(np.mean(x[a:b] ** 2))) or 1e-4
        target = 0.20 if voiced else 0.16
        gain = float(np.clip(target / rms, 0.6, 14.0 if voiced else 40.0))
        env = np.full(b - a, gain)
        r = min(ramp, (b - a) // 3)
        if r > 0:
            env[:r] = np.linspace(1, gain, r)
            env[-r:] = np.linspace(gain, 1, r)
        g[a:b] = env
    return x * g


def detect_onset(x, rel=0.04):
    env = np.abs(x)
    k = int(SR * 0.002)
    if k > 1:
        env = np.convolve(env, np.ones(k) / k, mode='same')
    thr = rel * np.max(env)
    idx = np.argmax(env > thr)
    return idx / SR


def to_mp3_b64(x, name, tmp):
    wf = os.path.join(tmp, name + '_f.wav')
    mf = os.path.join(tmp, name + '.mp3')
    y = np.clip(x * 32767, -32768, 32767).astype(np.int16)
    with wave.open(wf, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wf, '-ac', '1', '-ar', '16000',
                    '-c:a', 'libmp3lame', '-q:a', '7', mf], check=True)
    with open(mf, 'rb') as f:
        return base64.b64encode(f.read()).decode('ascii')


# ------------------------------- spoken clips -------------------------------

def spoken_phon(L_):
    seq = L[L_]['phon']
    p = Pho()
    p.sil(0.04)
    total = sum(d for _, d in seq) / 1000
    t0 = p.t
    # gentle teacher-like contour: small rise then fall
    pf = lambda t: 250 + 22 * math.sin(math.pi * min(1, max(0, (t - t0) / total)) * 0.8) - 40 * max(0, (t - t0) / total - 0.5)
    for ph, d in seq:
        p.ph(ph, d / 1000, pf)
    p.sil(0.06)
    return p.text()


def spoken_word(word):
    raw = subprocess.run(['espeak-ng', '-v', 'mb-us1', '-q', '--pho', '-s', '120', word.replace('-', ' ')],
                         capture_output=True, text=True).stdout
    lines = [l.split() for l in raw.strip().splitlines() if l.strip()]
    items = []
    for parts in lines:
        ph, d = parts[0], int(parts[1])
        items.append([ph, d])
    # strip trailing silences, rebuild with a friendlier, slower prosody
    while items and items[-1][0] == '_':
        items.pop()
    p = Pho()
    p.sil(0.04)
    t0 = p.t
    total = sum(d for _, d in items) * 1.22 / 1000
    # find first vowel (stress is usually the first vowel in these words except a few)
    def pf(t):
        f = (t - t0) / total
        if f < 0.35:
            return 255 + 60 * (f / 0.35)
        return 315 - 120 * ((f - 0.35) / 0.65)
    for i, (ph, d) in enumerate(items):
        dd = d * 1.22 / 1000
        if i == len(items) - 1:
            dd *= 1.15
        p.ph(ph, dd, pf)
    p.sil(0.08)
    return p.text()


def spoken_yay():
    p = Pho()
    p.sil(0.04)
    t0 = p.t
    pf = lambda t: 290 + 70 * math.sin(math.pi * min(1, (t - t0) / 0.55))
    p.ph('j', 0.07, pf)
    p.ph('EI', 0.48, pf)
    p.sil(0.06)
    return p.text()


# -------------------------------- sung clip ---------------------------------

def sung(Lk, idx):
    info = L[Lk]
    var = VARIANTS[idx % len(VARIANTS)]
    tonic = TONICS[idx % len(TONICS)]
    bpm = BPMS[idx % len(BPMS)]
    beat = 60.0 / bpm
    mel = var['mel']

    def hz(deg):
        return midi_hz(tonic + DEG[deg])

    notes = []  # (beat_start, beats, phoneme list, f_start, f_end, kind)
    sing = info['sing'].split()
    def add_word(b0, pair):
        syls = [s.split() for s in info['syl']]
        n = len(syls)
        if n == 1:
            rh = [2]
        elif n == 2:
            rh = [1, 1] if info['stress'] == 0 else [0.5, 1.5]
        else:
            rh = {0: [0.5, 0.5, 1], 1: [0.5, 1, 0.5], 2: [0.5, 0.5, 1]}[info['stress']]
        b = b0
        for i, (s, r) in enumerate(zip(syls, rh)):
            f = hz(pair[0]) if i < n - 1 else hz(pair[1])
            fs = hz(pair[0]) if i == 0 else f
            notes.append((b, r, s, fs, f, 'W'))
            b += r
    notes.append((0, 1, sing, hz(mel[0]), hz(mel[0]), 'S'))
    notes.append((1, 1, sing, hz(mel[1]), hz(mel[1]), 'S'))
    add_word(2, mel[2])
    notes.append((8, 1, sing, hz(mel[3]), hz(mel[3]), 'S'))
    notes.append((9, 1, sing, hz(mel[4]), hz(mel[4]), 'S'))
    add_word(10, mel[5])
    # name twice (beats 12, 13) then the sound held (14-15)
    nm = [s.split() for s in info['name']]
    for k, nb in enumerate((12, 13)):
        f = hz(mel[6 + k])
        if len(nm) == 1:
            notes.append((nb, 1, nm[0], f, f, 'N'))
        else:
            step = 1 / len(nm)
            for j, s in enumerate(nm):
                notes.append((nb + j * step, step, s, f, f, 'N'))
    notes.append((14, 2, sing, hz(mel[8]), hz(mel[8]), 'S'))

    lead = 0.35  # seconds of room before beat 0 for onsets
    p = Pho()
    events = []
    regions = []
    for i, (b, nb, phs, fs, fe, kind) in enumerate(notes):
        T = lead + b * beat
        D = nb * beat
        ni, voiced = nucleus_index(phs)
        onset, nuc, coda = phs[:ni], phs[ni], phs[ni + 1:]
        on_d = [ONSET_MS.get(x, 70) / 1000 for x in onset]
        co_d = [ONSET_MS.get(x, 70) / 1000 * 0.9 for x in coda]
        start = T - sum(on_d)
        if start < p.t:  # squeeze onsets if no room
            on_d = [d * max(0.4, (T - p.t) / max(1e-3, sum(on_d))) for d in on_d]
            start = T - sum(on_d)
        p.sil(start - p.t)
        legato = 0.86 if nb <= 0.5 else (0.9 if nb <= 1 else 0.93)
        if not voiced:
            legato = min(legato, 0.62)
        sound_len = D * legato
        nuc_d = max(0.07, sound_len - sum(co_d))
        if not voiced:
            nuc_d = min(nuc_d, 0.42)

        def make_pf(T=T, fs=fs, fe=fe, nd=nuc_d):
            def pf(t):
                u = (t - T) / max(nd, 1e-3)
                u = min(1.0, max(0.0, u))
                base = fs + (fe - fs) * min(1.0, u * 1.6)
                scoop = 1 - 0.035 * max(0.0, 1 - (t - T) / 0.07) if t >= T else 0.965
                vib = 0.0
                if nd > 0.38 and u > 0.35:
                    vib = 0.013 * math.sin(2 * math.pi * 5.4 * (t - T)) * min(1, (u - 0.35) / 0.25)
                return base * scoop * (1 + vib)
            return pf
        pf = make_pf()
        r0 = p.t
        for x, d in zip(onset, on_d):
            p.ph(x, d, pf)
        p.ph(nuc, nuc_d, pf)
        for x, d in zip(coda, co_d):
            p.ph(x, d, pf)
        regions.append((r0, p.t, voiced))
        events.append(dict(b=round(b, 3), n=nb, k=kind, f=round(fs, 2), f2=round(fe, 2)))
    p.sil(0.15)
    beat0_wav = lead
    return p.text(), beat0_wav, regions, dict(bpm=bpm, tonic=tonic, variant=idx % len(VARIANTS),
                                     chords=var['chords'].split(), mel=[m if isinstance(m, int) else list(m) for m in mel],
                                     notes=events)


def main():
    out = {'voice': {}, 'song': {}, 'letters': {}}
    with tempfile.TemporaryDirectory() as tmp:
        for i, k in enumerate(ORDER):
            info = L[k]
            x = finish(render(spoken_phon(k), f'phon_{k}', tmp))
            out['voice'][f'phon_{k}'] = to_mp3_b64(x, f'phon_{k}', tmp)
            x = finish(render(spoken_word(info['word']), f'word_{k}', tmp))
            out['voice'][f'word_{k}'] = to_mp3_b64(x, f'word_{k}', tmp)
            txt, beat0, regions, meta = sung(k, i)
            x = render(txt, f'song_{k}', tmp)
            x = level_notes(x, regions)
            x = finish(x, fade_ms=6, peak=0.86)
            meta['beat0'] = round(beat0, 4)          # beat 0 position in the clip (before codec delay)
            out['voice'][f'song_{k}'] = to_mp3_b64(x, f'song_{k}', tmp)
            out['song'][k] = meta
            out['letters'][k] = dict(word=info['word'])
            print(k, info['word'], f'song {len(x)/SR:.2f}s', file=sys.stderr)
        x = finish(render(spoken_yay(), 'yay', tmp))
        out['voice']['yay'] = to_mp3_b64(x, 'yay', tmp)
        # calibration clip: a short click at exactly CAL_T seconds, encoded with the same settings.
        # The game decodes it and measures where the click lands -> the decoder's codec delay,
        # which is then applied to every song clip so the sung notes sit exactly on the beat.
        c = np.zeros(int(SR * 0.6))
        n0 = int(SR * CAL_T)
        tt = np.arange(int(SR * 0.004)) / SR
        c[n0:n0 + len(tt)] = 0.8 * np.sin(2 * np.pi * 1500 * tt) * np.hanning(len(tt))
        out['voice']['cal'] = to_mp3_b64(c, 'cal', tmp)
        out['calT'] = CAL_T
    font_b64 = ''
    if os.path.exists(FONT):
        with open(FONT, 'rb') as f:
            font_b64 = base64.b64encode(f.read()).decode('ascii')
    else:
        print('WARNING: font not found', FONT, file=sys.stderr)
    with open(os.path.join(ROOT, 'assets.js'), 'w') as f:
        f.write('/* generated by tools/make_assets.py - voice: espeak-ng + MBROLA us1; font: Fredoka (SIL OFL 1.1) */\n')
        f.write('window.ASSETS=')
        f.write(json.dumps({'font': font_b64, **out}, separators=(',', ':')))
        f.write(';\n')
    size = os.path.getsize(os.path.join(ROOT, 'assets.js'))
    print(f'assets.js written: {size/1024:.0f} KB', file=sys.stderr)


if __name__ == '__main__':
    main()

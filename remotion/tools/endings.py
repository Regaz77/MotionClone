#!/usr/bin/env python3
"""Endings to choose from: the last seconds of build_sound_v9.py (built first) with other strokes under the same, unbroken music.

    python3 tools/endings.py             # out/endings/<n>.f32 (from 261.67 s on), one for each of ENDINGS
"""
import numpy as np
from scipy.signal import butter, sosfiltfilt

import build_sound_v9 as V
from build_sound_v9 import BEAT2 as B, LOGO as L, N, SR, amp

A0 = 261.67
hit = V.hit


def low(lv=-17.5):
    hit(L, 'soft', lv)


def swoosh(lv=-18.5):
    """air that gathers for two seconds, is fullest on the name and goes on past it"""
    hit(L - 0.02, 'wh3', lv, 'peak', rate=0.6)
    hit(L + 0.05, 'breath', lv - 3, 'peak', rate=0.6)


def deepswoosh(lv=-17.5):
    hit(L - 0.02, 'wh2', lv, 'peak', rate=0.55, pan=-0.15)
    hit(L - 0.06, 'wh10', lv - 2, 'peak', rate=0.6, pan=0.2)
    hit(L + 0.35, 'breath', lv - 5, 'peak', rate=0.5)


def drums(lv=-17.0):
    """on the music's beats, closer and a little stronger each time; two far ones after the name, like a heart at rest"""
    for b, d in ((8, -7), (6, -6.5), (4, -5), (3, -4.5), (2, -3.5), (1.5, -5), (1, -2.5), (0.5, -4)):
        hit(L - b * B, 'taiko', lv + d, rate=(1.0, 1.04, 0.97)[int(b * 2) % 3], pan=(0.12, -0.12)[int(b * 2) % 2])
    hit(L, 'taiko', lv + 0.5)
    hit(L, 'smack', lv - 4)
    hit(L + 2 * B, 'taiko', lv - 7, rate=0.97)
    hit(L + 2.5 * B, 'taiko', lv - 11, rate=0.97)


def timpani(lv=-18.0):
    """the concert hall: a kettle drum roll and a cymbal that grow into the name"""
    hit(L - 2.25, 'timp', lv, rate=1.0)
    hit(L + 0.12, 'swell', lv - 4, 'end', rate=0.85)
    hit(L, 'taiko', lv - 1)


ENDINGS = {
    1: ('Soft swoosh', lambda: (swoosh(), low())),
    2: ('Deep swoosh', lambda: (deepswoosh(), low(-15.5))),
    3: ('Epic drums', lambda: (drums(), low(-18))),
    4: ('Swoosh and drums', lambda: (drums(-18), swoosh(-20), low(-17))),
    5: ('Orchestra roll', lambda: (timpani(), low(-17))),
}


def main():
    out = V.ROOT / 'out' / 'endings'
    out.mkdir(exist_ok=True)
    V.OLD = V.OLD + ('timp', 'swell')
    S = {n: np.fromfile(V.OUT / f'{n}.f32', np.float32).reshape(-1, 2).astype(float) for n in ('music', 'voice', 'fx')}
    i, t = int(250 * SR), np.arange(N) / SR
    V.design()
    base = [h for h in V.HITS if 246 < h[0] < L - 8.2 * B]
    voice = np.interp(t, [V.MAP['end'] - 0.3, V.MAP['end'] + 0.3], [1, 0])
    words = butter(2, (300, 4500), 'band', fs=SR, output='sos')
    fade = (np.cos(np.clip((t - L - 2.4) / (N / SR - L - 2.43), 0, 1) * np.pi / 2) ** 1.3)[:, None]

    def strokes(hits, wet):
        x = np.zeros((N, 2))
        V.lay(hits, x, x)
        x = x[i:]
        if wet:                                        # in the same hall as the music
            h = V.hall(x)
            x = x + h * amp(wet) * np.sqrt((x ** 2).mean() / (h ** 2).mean())
        v = voice[i:, None]
        return x * amp(-1.5 * v) - sosfiltfilt(words, x, axis=0) * (amp(-1.5 * v) * (1 - amp(-5 * v)))
    old = strokes(base, 0)
    a, b = int(5 * SR), int(8 * SR)
    k = np.sqrt((S['fx'][i:][a:b] ** 2).mean() / (old[a:b] ** 2).mean())
    for n, (name, make) in ENDINGS.items():
        V.HITS.clear()
        make()
        new = strokes(list(V.HITS), -5) * k
        fx = (old * k + new) * fade[i:]
        m, red = V.limit(S['music'][i:] + S['voice'][i:] + fx, -1.5)
        m = m[int((A0 - 250) * SR):]
        m.astype(np.float32).tofile(out / f'{n}.f32')
        q = lambda x: [int(round(10 * np.log10(np.mean(x[int(u * SR):int((u + .25) * SR)] ** 2) + 1e-9))) for u in np.arange(13.4, 19.4, .25)]
        print(n, name, 'limiter %.1f' % red, '\n  strokes', q(new * fade[i:]), '\n  music  ', q(S['music'][i:]))


if __name__ == '__main__':
    main()

"""Word timings for a speech recording (sherpa-onnx, offline zipformer): [[word, start, end], ...].

  ASR_DIR=/path/to/sherpa-onnx-zipformer-en-2023-06-26 python3 tools/words.py <audio> <seconds> <out.json>

Model: https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-zipformer-en-2023-06-26.tar.bz2
Used on the original narration (public/audio26.m4a, first 128 s) and on the new one
(senti_eleven_labs.mp3) to feed tools/build_vo_flow.py. Spellings are the recogniser's
(KOHEMA, SHANKIGON, CAMPASSES...); only the timings are used.
"""
import json, os, subprocess, sys
import numpy as np
import sherpa_onnx

d = os.environ.get('ASR_DIR', 'asr/sherpa-onnx-zipformer-en-2023-06-26').rstrip('/') + '/'
r = sherpa_onnx.OfflineRecognizer.from_transducer(
    encoder=d + 'encoder-epoch-99-avg-1.onnx', decoder=d + 'decoder-epoch-99-avg-1.onnx',
    joiner=d + 'joiner-epoch-99-avg-1.onnx', tokens=d + 'tokens.txt', num_threads=8)
src, T, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                                 capture_output=True).stdout, dtype=np.float32)
fr = int(0.02 * 16000)
e = np.array([np.sqrt(np.mean(x[i:i + fr] ** 2) + 1e-12) for i in range(0, len(x) - fr, fr)])
words, a = [], 0.0
while a < min(T, len(x) / 16000) - 0.3:
    b = min(a + 18, len(x) / 16000)
    if b < len(x) / 16000:  # cut the chunk at the quietest 20 ms in its last 4 s
        i0, i1 = int((b - 4) / 0.02), int(b / 0.02)
        b = (i0 + int(np.argmin(e[i0:i1]))) * 0.02
    s = r.create_stream()
    s.accept_waveform(16000, x[int(a * 16000):int(b * 16000)])
    r.decode_stream(s)
    toks, ts = s.result.tokens, [t + a for t in s.result.timestamps]
    for k, (tok, t) in enumerate(zip(toks, ts)):
        if tok.startswith(' ') or tok.startswith('▁') or not words or k == 0:
            words.append([tok.strip(' ▁'), t, t])
        else:
            words[-1][0] += tok
        words[-1][2] = ts[k + 1] if k + 1 < len(ts) else t + 0.25
        if k + 1 < len(ts) and ts[k + 1] - t > 0.6:
            words[-1][2] = t + 0.3
    a = b
json.dump(words, open(out, 'w'))
print(len(words), ' '.join(w[0] for w in words))

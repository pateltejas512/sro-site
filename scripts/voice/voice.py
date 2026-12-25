"""One teacher's voice (Supertonic 3, voice M1) and a speech reader that listens to every clip. Both run on the machine itself, nothing is sent out."""
import re, subprocess, unicodedata
import jiwer, numpy as np, sherpa_onnx
from words import norm

LETTER = {'gu': ['એ', 'બી', 'સી', 'ડી'], 'hi': ['ए', 'बी', 'सी', 'डी'], 'en': ['A', 'B', 'C', 'D']}
LETTER['mr'] = LETTER['hi']
RIGHT = {'gu': 'સાચો જવાબ છે, ', 'hi': 'सही जवाब है, ', 'mr': 'बरोबर उत्तर आहे, ', 'en': 'The right answer is, '}
SID, STEPS, FRAME = 5, 8, 120
K = dict(zip('कखगघङचछजझञटठडढणतथदधनपफबभमयरलळवशषसह', 'kkggnccjjnttddnttddnppbbmyrllvsssh'))
URDU = dict(zip('کكگخغقچجزذظژٹتطثسصشڈدضڑنںپفبمرلہحهھعءآایىےۓئؤوةٔ', 'kkgkgkcjjjjjtttssssdddrnnppbmrl' + ' ' * 18))
SAME = (('ी', 'ि'), ('ू', 'ु'), ('ई', 'इ'), ('ऊ', 'उ'), ('ै', 'े'), ('ौ', 'ो'), ('ॉ', 'ो'), ('ॅ', 'े'), ('ऐ', 'ए'), ('औ', 'ओ'), ('ऑ', 'ओ'), ('ळ', 'ल'), ('ष', 'श'), ('ण', 'न'))


def deva(t):
    """Every Indian script has its letters in the same order, so all can be compared in Devanagari."""
    return ''.join(chr(0x900 + (ord(c) & 0x7f)) if 0x0980 <= ord(c) <= 0x0d7f else c for c in t)


def spoken(t, l):
    """Letters that this voice says wrong are written as they sound."""
    if l == 'en':
        return t
    R = (('ळ', 'ल'), ('ऍ', 'ऐ'), ('ॅ', 'ै'), ('ऋ', 'रु'), ('ृ', '्रु'), ('ज्ञ', 'ग्न')) if l == 'gu' else (('ऋ', 'रि'), ('ृ', '्रि'), ('ज्ञ', 'ग्य'))
    t = deva(t)
    for a, b in R:
        t = t.replace(a, b)
    return t


def plain(t):
    t = re.sub(r'[\u093c\u0901\u0902\u0903\u094d]', '', deva(t.lower()))
    for a, b in SAME:
        t = t.replace(a, b)
    return re.sub(r'[^\w\u0900-\u097f]', '', t)


def bones(t):
    """Only the consonants, in Latin letters: the speech reader sometimes answers in another script."""
    t = unicodedata.normalize('NFD', ''.join(K.get(c, c) for c in deva(t.lower())))
    t = re.sub(r'(?<=[kgcjtdbps])h', '', t).replace('f', 'p').replace('w', 'v').replace('z', 'j').replace('q', 'k').replace('x', 'ks')
    return re.sub(r'(.)\1+', r'\1', re.sub(r'[^bcdgjklmnprstv]', '', t))


def differ(said, heard, l):
    """Share of wrong letters, None when the answer came in a script that cannot be compared."""
    if re.search(r'[\u0600-\u06ff]', heard):  # Urdu letters: only the consonants that are the same in both can be compared
        a, b = (re.sub('[vy]', '', x) for x in (bones(said), bones(''.join(URDU.get(c, c) for c in heard))))
        return jiwer.cer(a, b or ' ') if len(a) > 5 else None
    e = 1.
    for h in (heard, norm(heard, l) or heard):  # the reader may write 1905 for the spoken year
        e = min(e, jiwer.cer(plain(said) or ' ', plain(h) or ' '))
        a, b = bones(said), bones(h)
        if len(a) > 2:
            e = min(e, jiwer.cer(a, b or ' '))
    return e


class Teacher:
    def __init__(self, tts, asr, threads=2):
        m = sherpa_onnx.OfflineTtsSupertonicModelConfig(duration_predictor=f'{tts}/duration_predictor.int8.onnx', text_encoder=f'{tts}/text_encoder.int8.onnx', vector_estimator=f'{tts}/vector_estimator.int8.onnx', vocoder=f'{tts}/vocoder.int8.onnx', tts_json=f'{tts}/tts.json', unicode_indexer=f'{tts}/unicode_indexer.bin', voice_style=f'{tts}/voice.bin')
        self.t = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=m, num_threads=threads)))
        self.r = sherpa_onnx.OfflineRecognizer.from_omnilingual_asr_ctc(model=f'{asr}/model.int8.onnx', tokens=f'{asr}/tokens.txt', num_threads=threads)

    def say(self, t, l):
        g = sherpa_onnx.GenerationConfig()
        g.sid, g.num_steps, g.speed, g.extra = SID, STEPS, 1.0, {'lang': 'en' if l == 'en' else 'hi'}
        a = self.t.generate(spoken(t, l), g)
        return np.array(a.samples, dtype=np.float32), a.sample_rate

    def hear(self, w, sr):
        x = np.interp(np.linspace(0, len(w) - 1, int(len(w) * 16000 / sr)), np.arange(len(w)), w).astype(np.float32)
        s = self.r.create_stream()
        s.accept_waveform(16000, np.concatenate([np.zeros(3000, np.float32), x, np.zeros(3000, np.float32)]))
        self.r.decode_stream(s)
        return s.result.text

    def clip(self, t, l, good, tries):
        """Says it until the reader understands it; the best try stays."""
        t = t if t[-1] in '.?!' else t + '.'
        best = None
        for _ in range(tries):
            w, sr = self.say(t, l)
            if not len(w) or not np.isfinite(w).all():
                continue
            e = differ(t, self.hear(w, sr), l)
            e = .3 if e is None else e
            if best is None or e < best[1]:
                best = (w, e, sr)
            if e <= good:
                break
        if best is None:
            raise ValueError('no sound')
        return trim(best[0], best[2]), best[1], best[2]

    def question(self, n, a, l):
        """n: question and four options as spoken text. Gives the MP3, bytes up to the answer, times of the options, and why not when it is not good enough."""
        q, e, sr = self.clip(n[0], l, .1, 4)
        hush = lambda s: np.zeros(int(s * sr), np.float32)
        if e > .25:
            return None, 0, [], f'The question was not clear ({e:.2f}).'
        P, at, T = [q, hush(.45)], [], len(q) + int(.45 * sr)
        for j in range(4):
            w, e, _ = self.clip(f'{LETTER[l][j]}, {n[j + 1]}', l, .26, 3)
            if e > .5 and len(re.sub(r'\W', '', n[j + 1])) > 5:
                return None, 0, [], f'Option {"ABCD"[j]} was not clear ({e:.2f}).'
            at.append(round(T / sr * 100))
            P += [w, hush(.32)]
            T += len(w) + len(P[-1])
        w, e, _ = self.clip(f'{RIGHT[l]}{LETTER[l][a]}, {n[a + 1]}', l, .15, 3)
        if e > .3:
            return None, 0, [], f'The answer was not clear ({e:.2f}).'
        x, y = mp3(np.concatenate(P), sr), mp3(np.concatenate([w, hush(.1)]), sr)
        return x + y, len(x), at, ''


def trim(w, sr):
    """No silence at the ends, and every clip equally loud."""
    ix = np.where(np.abs(w) > .012)[0]
    if len(ix):
        w = w[max(0, ix[0] - int(.03 * sr)):ix[-1] + int(.09 * sr)]
    f = int(.03 * sr)
    e = np.sqrt(np.mean(w[:len(w) // f * f].reshape(-1, f) ** 2, axis=1)) if len(w) > f else np.array([.1])
    e = e[e > e.max() * .15]
    return w * (.115 / max(1e-3, float(np.sqrt(np.mean(e ** 2)))))


def mp3(w, sr):
    """40 kbit/s, 24 kHz, no header: every frame is 120 bytes, so the app can join clips and jump to a time."""
    w = np.tanh(w * 1.02) if np.abs(w).max() > .95 else w
    b = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'highpass=f=60,aresample=24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=w.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    if len(b) % FRAME or any(b[i:i + 2] != b'\xff\xf3' for i in range(0, len(b), FRAME)):
        raise ValueError('the MP3 has frames of another size')
    return b

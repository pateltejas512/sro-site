"""Asks the website which questions have no voice yet, records them and sends them back. Started by .github/workflows/voice.yml."""
import base64, json, os, re, sys, time, urllib.error, urllib.request
from words import norm

SITE, KEY = os.environ['SITE'].rstrip('/'), os.environ['SRO_DEPLOY_KEY']
END = time.time() + 60 * float(os.environ.get('MINUTES', '45'))
MATH = re.compile(r'\$|\\\(|\\\[|\\frac|<table|<img|\||\^|_\{')
PICT = re.compile(r'figure|diagram|shown (below|above)|નીચેની આકૃતિ|આકૃતિમાં|चित्र|आकृति', re.I)


def call(path, body=None, tries=3):
    for k in range(tries):
        try:
            r = urllib.request.Request(f'{SITE}/wp-json/mxapp/v1/voice-work/{path}', None if body is None else json.dumps(body).encode(), {'X-SRO-Deploy-Key': KEY, 'User-Agent': 'MockExam-Voice', 'Content-Type': 'application/json'})
            with urllib.request.urlopen(r, timeout=60) as x:
                return json.load(x)
        except urllib.error.HTTPError as e:
            if e.code < 500 and e.code != 429:
                return {'error': e.code}
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
            pass
        time.sleep(10 * (k + 1))
    return {'error': 0}


def ready(x, l):
    """Spoken text of the question and options, or None: a formula, a table or a picture is not for the ear."""
    if any(MATH.search(t) for t in x) or PICT.search(x[0]) or len(x[0]) > 420 or max(map(len, x[1:])) > 160:
        return None
    clean = [re.sub(r'<[^>]+>', ' ', t).replace('**', '').strip() for t in x]
    n = [norm(t, l) for t in clean]
    return n if all(n) else None


def main():
    a = call('todo?n=1')
    if 'error' in a:
        sys.exit(f'The website did not answer ({a["error"]}). Is MockExam App 1.2.0 active, and is the key right?')
    print('left', a['left'], flush=True)
    if '--count' in sys.argv:
        with open(os.environ.get('GITHUB_OUTPUT', os.devnull), 'a') as f:
            f.write(f'left={a["left"]}\n')
        return
    from voice import Teacher
    T, ok, no, bad = Teacher(os.environ['TTS'], os.environ['ASR']), 0, 0, 0
    while time.time() < END and bad < 5:
        L = call('todo?n=30').get('items')
        if not L:
            break
        for q in L:
            if time.time() > END:
                break
            k = {'uid': q['uid'], 'lang': q['lang'], 'src': q['src']}
            n = ready(q['x'], q['lang'])
            why, b = 'It has a formula, a table or a picture.', None
            if n:
                try:
                    b, qb, at, why = T.question(n, q['a'], q['lang'])
                except (ValueError, OSError) as e:
                    why = f'It could not be recorded: {e}'
            r = call('put', {**k, 'qb': qb, 'at': at, 'mp3': base64.b64encode(b).decode()}) if b else call('skip', {**k, 'why': why})
            if r.get('ok'):
                ok, no, bad = ok + bool(b), no + (not b), 0
            elif r.get('error') != 409:  # 409: it was edited in between and comes again
                bad += 1
                print('not saved', q['uid'], q['lang'], r, flush=True)
                if bad >= 5:
                    break
    line = f'{ok} voices made, {no} questions left out, {call("todo?n=1").get("left", "?")} still to make'
    print(line)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as f:
            f.write(line + '\n')
    if bad >= 5:
        sys.exit('The website refused five recordings one after the other.')


if __name__ == '__main__':
    main()

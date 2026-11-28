"""push 전 점검: python tools/check.py

직업·스킨 목록(board-data)과 기본 설정이 맞는지, 버전·업데이트 내역·zip이 맞는지,
이모지·저장 키 같은 규칙을 지켰는지, 두 페이지가 오류 없이 뜨는지 확인함.
문제가 있으면 목록을 보여주고 1로 끝남(통과하면 0).
"""
import io, json, os, re, socket, subprocess, sys, tempfile, threading, zipfile
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
BAD = []


def bad(msg):
    BAD.append(msg)


def read(p):
    return io.open(p, encoding="utf-8").read()


IDX, BRD = read("index.html"), read("roulette-board.html")

# 0. 현황판이 src/board에서 만든 그대로인지 (roulette-board.html을 직접 고치면 다음 빌드 때 사라짐)
sys.path.insert(0, os.path.join(ROOT, "tools"))
import build as _build
if _build.build() != io.open("roulette-board.html", encoding="utf-8", newline="").read():
    bad("roulette-board.html이 src/board와 다름 → src/board에서 고치고 python tools/build.py")


def js_value(src, name):
    """`const NAME=` 뒤의 배열·객체 글자를 괄호 짝을 맞춰 잘라 냄"""
    m = re.search(r"(?:const|var|let)\s+" + name + r"\s*=\s*", src)
    if not m:
        bad(f"{name}을(를) 못 찾음")
        return None
    i, depth, q = m.end(), 0, None
    for j in range(i, len(src)):
        c = src[j]
        if q:
            if c == "\\":
                continue
            if c == q and src[j - 1] != "\\":
                q = None
        elif c in "\"'`":
            q = c
        elif c in "[{":
            depth += 1
        elif c in "]}":
            depth -= 1
            if depth == 0:
                return src[i:j + 1]
    bad(f"{name} 끝을 못 찾음")
    return None


def js_json(text):
    """키에 따옴표가 없는 간단한 JS 객체를 JSON으로 읽음"""
    t = re.sub(r'([{,]\s*)([A-Za-z_$][\w$]*)\s*:', r'\1"\2":', text)
    return json.loads(t)


# 1. 직업·줄임 이름·스킨 목록 (현황판 board-data 한 곳. 설정 페이지도 여기서 읽음)
data = {}
m = re.search(r'<script id="board-data" type="application/json">(.*?)</script>', BRD, re.S)
try:
    data = json.loads(m.group(1))
except Exception as e:
    bad(f"board-data JSON 오류: {e}")
jobs = [j for g in data.get("groups", []) for j in g[1]]
if len(jobs) != len(set(jobs)):
    bad("직업 목록에 같은 이름이 두 번 있음")
for k in ("short", "abbr"):
    for j in data.get(k, {}):
        if j not in jobs:
            bad(f"board-data {k}에 없는 직업: {j}")
skins = data.get("skins", {})
if "" not in skins:
    bad("기본 스킨('')이 없음")
ic = js_value(IDX, "SKIN_IC")
icons = set(re.findall(r"""(?:^|[{,])\s*"?([a-z]*)"?\s*:\s*'""", ic or ""))
for k, v in skins.items():
    if "n" not in v or (k and "t" not in v):
        bad(f"스킨 '{k}'에 이름(n)이나 색(t)이 없음")
    if k and f".sk-{k}" not in BRD:
        bad(f"스킨 '{k}'의 .sk-{k} CSS가 현황판에 없음")
    if k not in icons:
        bad(f"스킨 '{k}'의 고르기 아이콘(index.html SKIN_IC)이 없음")
for name in ("GROUPS", "SKINS", "SHORT", "LEAF"):
    if re.search(r"const " + name + r"\s*=\s*[\[{\"]", IDX):
        bad(f"index.html에 {name} 목록이 다시 생김 (현황판 board-data에서 읽어야 함)")

# 3. 현황판 기본 설정(board-config)
m = re.search(r'<script id="board-config" type="application/json">(.*?)</script>', BRD, re.S)
cfg = {}
try:
    cfg = json.loads(m.group(1))
except Exception as e:
    bad(f"board-config JSON 오류: {e}")
if not str(cfg.get("avatarImg", "")).startswith("data:image/"):
    bad("board-config에 기본 단풍잎(avatarImg)이 없음 (설정 페이지가 여기서 읽음)")
dkeys = set(re.findall(r'[{,]\s*([A-Za-z_]\w*)\s*:', js_value(BRD, "DEF") or "{}"))
for k in cfg:
    if k not in dkeys and k != "v":
        bad(f"board-config의 '{k}'가 현황판 DEF에 없음")

# 4. 버전·업데이트 내역
vm = re.search(r'var BOARD_VER="([\d.]+)",BOARD_BUILD=(\d+);', BRD)
try:
    log = json.loads(read("version.json"))["log"]
except Exception as e:
    log = []
    bad(f"version.json 오류: {e}")
if not vm:
    bad("BOARD_VER·BOARD_BUILD를 못 찾음")
elif log:
    ver, build = vm.group(1), int(vm.group(2))
    if log[0].get("v") != ver or log[0].get("build") != build:
        bad(f"version.json 맨 앞({log[0].get('v')}, 수정 {log[0].get('build')})이 현황판(v{ver}, 수정 {build})과 다름")
    vt = lambda v: tuple(int(x) for x in v.split("."))
    for a, b in zip(log, log[1:]):
        if vt(a["v"]) < vt(b["v"]) or (a.get("build") is not None and b.get("build") is not None and a["build"] < b["build"]):
            bad(f"version.json 순서가 거꾸로: {a['v']} 다음에 {b['v']}")
    for e in log:
        for k in ("v", "date", "title", "items"):
            if k not in e:
                bad(f"version.json {e.get('v')}에 '{k}'가 없음")

# 5. 다운로드 zip = 지금 현황판 + GUIDE.pdf
try:
    with zipfile.ZipFile("download/job-roulette-board.zip") as z:
        names = set(z.namelist())
        want = {"job-roulette-board/roulette-board.html", "job-roulette-board/GUIDE.pdf"}
        if names != want:
            bad(f"zip 안 파일이 다름: {sorted(names)}")
        else:
            if z.read("job-roulette-board/roulette-board.html") != open("roulette-board.html", "rb").read():
                bad("zip 안 현황판이 지금 roulette-board.html과 다름 (zip 다시 만들기)")
            if z.read("job-roulette-board/GUIDE.pdf") != open("GUIDE.pdf", "rb").read():
                bad("zip 안 GUIDE.pdf가 지금 GUIDE.pdf와 다름")
except Exception as e:
    bad(f"zip 오류: {e}")

# 6. 규칙: 저장 키, 이모지
if 'KEY="mapleJobRouletteBoard.v1"' not in BRD:
    bad("현황판 저장 키 mapleJobRouletteBoard.v1이 바뀜")
EMOJI = re.compile("[\U0001F300-\U0001FAFF\U00002600-\U000027BF\U0001F000-\U0001F2FF\u2B50\u2B06\u2B07\u2B05\u27A1\uFE0F]")
for p in ("index.html", "roulette-board.html", "README.md", "tools/guide-source.html", "version.json"):
    for n, line in enumerate(read(p).splitlines(), 1):
        e = EMOJI.search(line.replace('avatarText==="🍁"', ""))  # 예전 기본 아바타(단풍잎 이모지) 옮기기용
        if e and e.group() not in "✓✔☐☑":  # 체크 표시·네모 칸은 글자로 씀
            bad(f"이모지 {p}:{n} '{e.group()}'")

# 7. 두 페이지가 오류 없이 뜨는지 (Edge 헤드리스, 콘솔 오류 확인)
EDGE = next((p for p in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                         r"C:\Program Files\Microsoft\Edge\Application\msedge.exe") if os.path.exists(p)), None)


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def page_errors(url):
    with tempfile.TemporaryDirectory() as prof:
        r = subprocess.run([EDGE, "--headless", "--disable-gpu", "--no-first-run", f"--user-data-dir={prof}",
                            "--enable-logging=stderr", "--v=0", "--virtual-time-budget=4000", "--dump-dom", url],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60)
    errs = [l for l in r.stderr.splitlines() if "CONSOLE" in l and re.search(r"Uncaught|Error", l)]
    return errs, r.stdout


if "--fast" in sys.argv:
    pass
elif not EDGE:
    print("(Edge가 없어 페이지 띄우기 점검은 건너뜀)")
else:
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    srv = ThreadingHTTPServer(("127.0.0.1", port), partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        base = f"http://127.0.0.1:{port}/"
        web = base + "roulette-board.html#c=eyJ0aXRsZSI6IuygkOqygCJ9"  # {"title":"점검"}
        for name, url, need in (("설정 페이지", base, 'id="banJobs"'),
                                ("현황판", base + "roulette-board.html", 'id="list"'),
                                ("현황판(바로 시작하기)", web, "점검"),
                                ("현황판(파일)", "file:///" + os.path.join(ROOT, "roulette-board.html").replace("\\", "/"), 'id="list"')):
            errs, dom = page_errors(url)
            for e in errs:
                bad(f"{name} 오류: {e.split('] ', 1)[-1][:200]}")
            if need not in dom:
                bad(f"{name}이(가) 제대로 안 뜸 ('{need}' 없음)")
    finally:
        srv.shutdown()

if BAD:
    print(f"문제 {len(BAD)}개")
    for b in BAD:
        print(" -", b)
    sys.exit(1)
print("통과")

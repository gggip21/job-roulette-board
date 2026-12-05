"""페이지 만들기: python tools/build.py

src/<이름>/page.html의 <!--#include 경로--> 자리에 같은 폴더 안 파일 내용을 넣어 한 파일을 만듦.
  src/board → roulette-board.html (현황판: OBS에서 파일 하나로 돌아야 해서 배포는 한 파일)
  src/site  → index.html (설정·다운로드 페이지)
파일 끝의 줄바꿈 하나는 빼고 넣음. 현황판이 바뀌면 download/job-roulette-board.zip도 다시 만듦.

  python tools/build.py          만들기 (바뀐 게 없으면 그대로)
  python tools/build.py --check  만들어 보기만 하고, 지금 파일과 다르면 1로 끝남
"""
import io, os, re, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGETS = {"board": "roulette-board.html", "site": "index.html", "custom": "custom.html"}
ZIP = os.path.join(ROOT, "download", "job-roulette-board.zip")
INC = re.compile(r"<!--#include ([\w./-]+)-->")


def read(p):
    return io.open(p, encoding="utf-8", newline="").read()


def custom_page(html):
    """index.html과 같은 소스에서 커스텀 전용 페이지(custom.html)를 뽑음: 처음부터 커스텀 모드, 리디렉션 제거"""
    html = re.sub(r"<!--redir-->.*?<!--/redir-->\r?\n?", "", html, flags=re.S)
    html = html.replace("<head>", "<head>\n<script>window.CUSTOM_PAGE=1</script>", 1)
    html = html.replace("<body>", '<body class="cus">', 1)
    html = re.sub(r"<title>.*?</title>", "<title>커스텀 후원 집계 대시보드 — 방송용 (무료)</title>", html, count=1)
    html = re.sub(r'(<meta name="description" content=")[^"]*"', lambda m: m.group(1) + '내가 정한 항목으로 후원을 집계해 방송 화면(OBS)에 띄우는 커스텀 후원 집계 대시보드. 설정하고 파일 하나로 바로 사용하세요."', html, count=1)
    html = re.sub(r'(<meta property="og:title" content=")[^"]*"', lambda m: m.group(1) + '커스텀 후원 집계 대시보드"', html, count=1)
    html = re.sub(r'(<meta property="og:description" content=")[^"]*"', lambda m: m.group(1) + '내가 정한 항목으로 후원을 집계해 OBS에 띄우는 대시보드 · 무료"', html, count=1)
    html = html.replace('property="og:url" content="https://gggip21.github.io/job-roulette-board/"', 'property="og:url" content="https://gggip21.github.io/job-roulette-board/custom.html"', 1)
    return html


def build(name="board"):
    if name == "custom":
        return custom_page(build("site"))
    src = os.path.join(ROOT, "src", name)

    def part(m):
        t = read(os.path.join(src, m.group(1)))
        if INC.search(t):
            raise SystemExit(f"{name}/{m.group(1)}: include 안에 include는 안 됨")
        return t[:-1] if t.endswith("\n") else t
    return INC.sub(part, read(os.path.join(src, "page.html")))


def make_zip():
    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
        z.write(os.path.join(ROOT, TARGETS["board"]), "job-roulette-board/roulette-board.html")
        z.write(os.path.join(ROOT, "GUIDE.pdf"), "job-roulette-board/GUIDE.pdf")


def stale():
    """src와 다른 결과 파일 목록"""
    out = []
    for name, f in TARGETS.items():
        p = os.path.join(ROOT, f)
        if build(name) != (read(p) if os.path.exists(p) else ""):
            out.append(f)
    return out


if __name__ == "__main__":
    if "--check" in sys.argv:
        s = stale()
        for f in s:
            print(f"{f}이(가) src와 다름 → python tools/build.py (src에서 고칠 것)")
        if s:
            sys.exit(1)
        print("빌드 최신")
        sys.exit(0)
    done = []
    for name, f in TARGETS.items():
        p, html = os.path.join(ROOT, f), build(name)
        if not os.path.exists(p) or read(p) != html:
            io.open(p, "w", encoding="utf-8", newline="").write(html)
            done.append(f)
            if name == "board":
                make_zip()
                done.append("zip")
    print(", ".join(done) + " 다시 만듦" if done else "바뀐 것 없음")

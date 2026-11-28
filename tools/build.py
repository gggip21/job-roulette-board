"""현황판 만들기: python tools/build.py

src/board/page.html의 <!--#include 경로--> 자리에 src/board/ 안의 파일 내용을 넣어
roulette-board.html 한 파일을 만듦(현황판은 OBS에서 파일 하나로 돌아야 해서 배포는 한 파일).
파일 끝의 줄바꿈 하나는 빼고 넣음. 결과가 바뀌면 download/job-roulette-board.zip도 다시 만듦.

  python tools/build.py          만들기 (바뀐 게 없으면 그대로)
  python tools/build.py --check  만들어 보기만 하고, roulette-board.html과 다르면 1로 끝남
"""
import io, os, re, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src", "board")
OUT = os.path.join(ROOT, "roulette-board.html")
ZIP = os.path.join(ROOT, "download", "job-roulette-board.zip")
INC = re.compile(r"<!--#include ([\w./-]+)-->")


def read(p):
    return io.open(p, encoding="utf-8", newline="").read()


def build():
    def part(m):
        t = read(os.path.join(SRC, m.group(1)))
        if INC.search(t):
            raise SystemExit(f"{m.group(1)}: include 안에 include는 안 됨")
        return t[:-1] if t.endswith("\n") else t
    return INC.sub(part, read(os.path.join(SRC, "page.html")))


def make_zip():
    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
        z.write(OUT, "job-roulette-board/roulette-board.html")
        z.write(os.path.join(ROOT, "GUIDE.pdf"), "job-roulette-board/GUIDE.pdf")


if __name__ == "__main__":
    html = build()
    now = read(OUT) if os.path.exists(OUT) else ""
    if "--check" in sys.argv:
        if html != now:
            print("roulette-board.html이 src/board와 다름 → python tools/build.py (현황판은 src/board에서 고침)")
            sys.exit(1)
        print("현황판 빌드 최신")
    elif html == now:
        print("바뀐 것 없음")
    else:
        io.open(OUT, "w", encoding="utf-8", newline="").write(html)
        make_zip()
        print("roulette-board.html, zip 다시 만듦")

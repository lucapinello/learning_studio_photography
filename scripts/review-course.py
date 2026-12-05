"""Check every lesson and its figures in a fresh desktop and phone-size browser."""
import json
import os
import subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def catalogue():
    program = """
      import {lessons} from './dist/course.js';
      console.log(JSON.stringify(lessons.map(({id,title,quiz})=>({id,title,answer:quiz.answer}))));
    """
    return json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", program], cwd=ROOT))


def review(browser, url, lessons, width, height):
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=width < 500)
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
    count = 0
    try:
        for lesson in lessons:
            page.goto(url + "#lesson/" + lesson["id"])
            page.wait_for_function(
                "title => document.querySelector('#lesson-heading')?.textContent === title",
                arg=lesson["title"])
            report = page.locator(".lesson-article").evaluate("""async host => {
              const images = [...host.querySelectorAll('img[src]')];
              await Promise.all(images.map(img => { img.loading='eager'; return img.decode(); }));
              await document.fonts.ready;
              return {
                images: images.length,
                invalid: images.filter(img => !img.naturalWidth || !img.hasAttribute('alt')).map(img=>img.src),
                overflow: document.documentElement.scrollWidth - innerWidth,
                intro: !!host.querySelector('.lede')?.textContent.trim(),
                steps: host.querySelectorAll('.exercise ol li').length
              };
            }""")
            assert report["intro"] and report["steps"], lesson["id"]
            assert not report["invalid"] and report["overflow"] <= 1, (lesson["id"], report)
            count += report["images"]
            page.locator(".quiz-options button").nth(lesson["answer"]).click()
            page.wait_for_function("() => document.querySelector('.quiz-feedback')?.textContent.trim()")
            assert not errors, (lesson["id"], errors)
        print(f"{width} × {height} | {len(lessons)} lessons and quizzes | {count} image placements decoded")
    finally:
        page.close()


if __name__ == "__main__":
    release = json.loads((ROOT / "package.json").read_text())["version"]
    assert f'src="./app.js?v={release}"' in (ROOT / "dist/index.html").read_text()
    assert json.loads((ROOT / "package-lock.json").read_text())["version"] == release
    lessons = catalogue()
    handler = partial(QuietHandler, directory=str(ROOT / "dist"))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"), args=["--disable-webgl"])
        try:
            for size in [(1366, 768), (390, 844)]:
                review(browser, f"http://127.0.0.1:{server.server_port}/", lessons, *size)
        finally:
            browser.close()
            server.shutdown()

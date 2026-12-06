"""Typeset a 1200 × 630 link card with the unmodified Light lab homepage still."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

dist = Path(__file__).resolve().parents[1] / "dist"
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    page.route("**/index.html", lambda route: route.fulfill(content_type="text/html", body="<!doctype html>"))
    page.goto((dist / "index.html").as_uri())
    page.set_content("""<!doctype html><meta charset="utf-8">
    <style>
      body{margin:0;background:#0d1218;color:#f1f4f6;font-family:system-ui,sans-serif}
      .still{position:absolute;right:-79px;top:0;height:630px;width:945px}
      main{position:relative;box-sizing:border-box;padding:63px 72px;height:630px;
        background:linear-gradient(90deg,#0d1218 0%,#0d1218 33%,transparent 64%)}
      header{display:flex;align-items:center;gap:15px;font-weight:600;font-size:28px;letter-spacing:-.7px}
      header img{width:52px;height:52px;margin-left:-7px}
      h1{font-size:105px;line-height:1;letter-spacing:-6px;font-weight:650;margin:66px 0 0}
      em{font:italic 112px/1 Georgia,"Times New Roman",serif;letter-spacing:-5px;color:#c5f17b}
      p{margin:40px 0 0;font-size:30px;line-height:1.45;letter-spacing:-.6px}
      small{font-size:23px;color:#abb6c3;display:block;margin-top:12px}
    </style>
    <img class="still" src="./assets/home/cinematic-portrait.webp" alt="">
    <main>
      <header><img src="./favicon.svg" alt="">Learning Studio Photography</header>
      <h1>Learn to<br><em>shape light.</em></h1>
      <p>65 free lessons and a virtual studio</p>
      <small>By Luca Pinello</small>
    </main>""")
    page.evaluate("Promise.all([...document.images].map(img => img.decode()))")
    page.screenshot(path=dist / "assets/home/workshop-share.jpg", quality=95)
    page.set_viewport_size({"width": 180, "height": 180})
    page.set_content('<style>body{margin:0;background:#0d1218}</style><img src="./favicon.svg" width="180" height="180">')
    page.locator("img").evaluate("img => img.decode()")
    page.screenshot(path=dist / "apple-touch-icon.png")
    browser.close()

"""Exercise the Pages folder in a real, disposable Chromium profile."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(page, root):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(10000)
    page.set_viewport_size({"width": 390, "height": 844})
    locate = page.locator
    page.add_init_script("""Object.defineProperty(navigator, "connection", {
        configurable: true, value: {saveData: false, effectiveType: "4g"}
    })""")
    requests = []
    page.on("request", lambda request: requests.append(request.url))
    page.goto(root)
    expect(locate(".studio-warm")).to_contain_text("downloaded", timeout=30000)
    assert not any("mesh-renderer.js" in path or "mesh-cpu-renderer.js" in path for path in requests)
    assert [path for path in requests if ".glb" in path] == [root + "assets/characters/portrait-female.glb.gz"]
    locate('.hero .actions a[href="#lab"]').click()
    expect(locate("#portrait")).to_have_attribute("data-capture-ready", "true", timeout=30000)
    expect(locate("[data-portrait-loader]")).to_be_hidden()
    assert len([path for path in requests if ".glb" in path]) == 1
    assert len([path for path in requests if "mesh-vendor.js" in path]) == 1
    expect(locate("#hair-tone")).to_have_value("light")
    locate("#subject-pose").select_option("seated")
    expect(locate("#ctl-aimZ")).to_have_value("0.99")
    locate("#subject-pose").select_option("seated-turn")
    expect(locate("#ctl-aimZ")).to_have_value("0.99")
    locate("#subject-pose").select_option("neutral")
    expect(locate("#ctl-aimZ")).to_have_value("1.25")
    page.goto(root + "#learn")
    expect(locate(".card-lesson").first).to_be_visible()
    locate(".course-search input").fill("low key")
    expect(locate(".card-lesson").first).to_have_attribute("href", "#lesson/low-key")
    locate(".course-search input").fill("")
    link = locate('.card-lesson[href="#lesson/high-key"]')
    link.click()
    expect(locate("#lesson-heading")).to_be_visible()
    page.go_back()
    expect(link).to_be_in_viewport()
    expect(link).to_be_focused()

    locate(".portrait-path summary").click()
    locate(".portrait-path nav a").first.click()
    locate(".first-frame summary").click()
    expect(locate(".first-frame li")).to_have_count(5)
    locate('[data-action="complete"]').click()
    expect(locate(".portrait-onward a").first).to_have_attribute("href", "#lesson/shadow-direction")
    page.goto(root + "#learn")
    page.reload()
    expect(locate(".hero .primary")).to_have_attribute("href", "#lesson/shadow-direction")
    locate(".hero .primary").click()
    expect(locate(".portrait-onward a")).to_have_count(1)
    expect(locate(".portrait-onward a")).to_have_attribute("href", "#lesson/key-height-study")

    page.goto(root + "#lesson/first-observation")
    locate(".lesson-article [data-action=exercise-studio]").first.click()
    expect(locate("#portrait")).to_be_in_viewport()
    locate("[data-action=find-lab-control]").first.click()
    expect(locate("#ctl-azimuth")).to_be_focused()
    entry = locate('[data-exact="azimuth"]')
    page.keyboard.press("Tab")
    expect(entry).to_be_focused()
    entry.fill("-75")
    entry.press("Enter")
    expect(locate("#ctl-azimuth")).to_have_value("-75")
    locate(".lab-guide-heading a").click()
    locate(".lesson-article [data-action=exercise-studio]").first.click()
    expect(locate("#ctl-azimuth")).to_have_value("-75")

    page.set_viewport_size({"width": 1440, "height": 900})
    page.goto(root + "#lab/third-light")
    expect(locate(".lab-guide-heading")).to_contain_text("Lesson 32")
    switch = locate("[data-control=on]")
    switch.press("Space")
    expect(switch).to_be_focused()
    page.goto(root + "#lab")
    page.reload()
    locate("#tab-room").click()
    depth = locate("[data-studio-key=depth]")
    depth.select_text()
    depth.press_sequentially("3.6")
    depth.press("Enter")
    expect(locate("[data-studio-key=y]")).to_have_value("-1.65")
    without = locate('[data-mode="without"]')
    without.click()
    expect(without).to_have_attribute("aria-pressed", "true")
    locate('[data-action="preview-sheet"]').click()
    preview = locate("#sheet-preview")
    expect(preview).to_contain_text("Without A")
    expect(preview).to_contain_text("Position (")
    page.keyboard.press("Escape")
    expect(preview).not_to_be_visible()
    page.goto(root + "#equipment")
    locate("[data-kit-count]").select_option("1")
    locate("[data-kit-action=start]").click()
    expect(locate(".kit-item")).to_have_count(1)
    expect(locate("[data-kit-count]")).to_have_value("1")
    page.goto(root + "#reading")
    expect(locate(".reading-card").first).to_be_visible()
    page.goto(root + "#lesson/combined-flash-reading")
    locate(".meter-check summary").click()
    locate(".meter-check button").click()
    expect(locate(".meter-result")).to_contain_text("A alone to B alone is 4:1")
    expect(locate(".meter-result")).to_contain_text("B alone is 5:1")
    page.goto(root + "#lesson/balance-both-cheeks")
    locate(".meter-check summary").click()
    locate('.meter-check [name="left"]').fill("4")
    locate(".meter-check button").click()
    expect(locate(".meter-result")).to_contain_text("Image right receives 2.00 stops more")
    locate('.meter-check [name="right"]').fill("4")
    expect(locate(".meter-row")).to_have_count(0)
    page.goto(root + "#journal")
    expect(locate("[data-action=export-notes]")).to_be_visible()
    page.emulate_media(media="print")
    expect(locate(".workshop-sheet")).to_contain_text("blank observation sheet")
    expect(locate("[data-action=export-notes]")).not_to_be_visible()
    page.emulate_media(media="screen")
    assert not errors, errors

    page.route("**/kit-ui.js*", lambda route: route.abort())
    page.reload()
    expect(locate("#retry-start")).to_be_visible()
    page.unroute("**/kit-ui.js*")
    locate("#retry-start").click()
    expect(locate("[data-action=export-notes]")).to_be_visible()


if __name__ == "__main__":
    dist = Path(__file__).resolve().parents[1] / "dist"
    handler = partial(QuietHandler, directory=str(dist))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"), args=["--disable-webgl"])
        try:
            check(browser.new_page(), f"http://127.0.0.1:{server.server_port}/")
            print("Workshop browser checks passed")
        finally:
            browser.close()
            server.shutdown()

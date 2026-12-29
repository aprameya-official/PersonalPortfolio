"""Public availability, rendered UI, and read-only API checks without credentials."""
import asyncio
import os
import time
from playwright.async_api import async_playwright, expect

sites = {
    "ats-precision": ("résumé", "/api/cloud", 401),
    "textcraftpro-pi": ("rewrite", "/api/cloud", 401),
    "smartbookmark-aprameya": ("save", "/api/workspace", 401),
    "wardline-aprameya": ("clinic", "/api/workspace", 401),
    "odia-clinical-ner": ("annotation", "/api/workspace", 200),
    "aprameya-portfolio": ("aprameya", "/projects", 200),
}


async def check(browser, name, mobile):
    origin = "https://" + name + ".vercel.app"
    heading, path, expected = sites[name]
    page = await browser.new_page(viewport={"width": 390 if mobile else 1440, "height": 900},
                                  color_scheme="dark" if mobile else "light", is_mobile=mobile,
                                  has_touch=mobile, reduced_motion="reduce")
    page.set_default_timeout(15000)
    faults = []
    page.on("pageerror", lambda _: faults.append("runtime"))
    page.on("response", lambda r: faults.append("asset") if r.status >= 400 and
            r.request.resource_type in ("script", "stylesheet") and r.url.startswith(origin+"/") else None)
    try:
        start = time.monotonic()
        home = await page.goto(origin, wait_until="domcontentloaded", timeout=30000)
        assert home.status == 200
        policy = home.headers["content-security-policy"]
        assert "frame-ancestors 'none'" in policy and "script-src-attr 'none'" in policy
        script = next(s.strip() for s in policy.split(";") if s.strip().startswith("script-src "))
        assert not any(x in script for x in ("unsafe-inline", "unsafe-eval", "*"))
        await page.locator("h1").first.wait_for()
        assert heading in (await page.locator("h1").first.inner_text()).lower()
        elapsed = round(1000*(time.monotonic()-start))
        if path.endswith("workspace"):
            api = await page.request.post(origin+path, data={"action": "load"},
                                          headers={"X-Visitor": "1", "Origin": origin})
        else:
            api = await page.request.get(origin+path)
        assert api.status == expected
        if path.startswith("/api/"):
            assert "no-store" in api.headers["cache-control"]
            body = await api.json()
            assert ("data" not in body if expected == 401 else body["data"] is None)
        else:
            assert "<title" in await api.text()
        await page.evaluate("document.fonts.ready")
        assert await page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        if heading == "résumé":
            await page.get_by_role("button", name="Paste text", exact=True).first.click()
            await expect(page.get_by_label("Résumé text", exact=True)).to_be_visible()
        elif heading == "rewrite":
            await page.locator("footer .folio-cta").click()
            await expect(page.get_by_test_id("input-textarea")).to_be_visible()
        elif heading == "save":
            await page.get_by_label("Search sample bookmarks").fill("NASA")
            await expect(page.locator("#sample li")).to_have_count(1)
        elif heading == "clinic":
            await page.locator(".ward-title a[href='#tour']").click()
            await expect(page.locator("#tour")).to_be_visible()
        elif heading == "annotation":
            await page.get_by_label("Find an entity").fill("sym")
            await expect(page.locator(".entity").first).to_be_visible()
        else:
            await page.get_by_label("Search projects and technologies").fill("FastAPI")
            await expect(page.locator("#projects article").first).to_be_visible()
        await page.context.set_offline(True)
        await expect(page.locator(".network-advisory")).to_contain_text("offline")
        await page.context.set_offline(False)
        await expect(page.locator(".network-advisory")).to_contain_text("Back online")
        assert not faults
        return elapsed
    finally:
        await page.close()


async def main():
    limit = asyncio.Semaphore(2)
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(channel="chrome")

        async def run(name, mobile):
            async with limit:
                label = name + (" mobile" if mobile else " desktop")
                for attempt in range(2):
                    try:
                        ms = await check(browser, name, mobile)
                        print(label, ms, "ms", flush=True)
                        return f"| {label} | {ms} ms | {attempt} |", True
                    except Exception as err:
                        import traceback
                        line = [f.lineno for f in traceback.extract_tb(err.__traceback__) if f.name == "check"]
                        print(label, type(err).__name__, line, flush=True)
                        if not attempt:
                            await asyncio.sleep(4)
                print(f"::error::{label} failed twice", flush=True)
                return f"| {label} | Failed | 1 |", False

        results = await asyncio.gather(*(run(n, m) for n in sites for m in (False, True)))
        await browser.close()
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf8") as out:
            print("| Check | Heading visible | Retries |\n| --- | ---: | ---: |", file=out)
            for row, _ in results:
                print(row, file=out)
    if not all(ok for _, ok in results):
        raise SystemExit(1)


if __name__ == "__main__":
    asyncio.run(main())

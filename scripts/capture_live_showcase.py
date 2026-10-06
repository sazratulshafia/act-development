import os
from playwright.sync_api import sync_playwright

output_dir = r"C:\Users\quazi\.gemini\antigravity-ide\brain\0a409607-689b-4251-90b5-e9a177267444"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    
    print("Navigating to http://localhost:3000 ...")
    page.goto("http://localhost:3000", wait_until="networkidle")
    page.wait_for_timeout(1500)
    
    # 1. Hero & Ticker
    hero_path = os.path.join(output_dir, "showcase_hero_ticker.png")
    page.screenshot(path=hero_path, clip={"x": 0, "y": 0, "width": 1440, "height": 780})
    print(f"Captured: {hero_path}")
    
    # 2. Interactive Spec Inspector
    inspector_el = page.locator("#architectural-inspector")
    if inspector_el.count() > 0:
        inspector_path = os.path.join(output_dir, "showcase_spec_inspector.png")
        inspector_el.first.screenshot(path=inspector_path)
        print(f"Captured: {inspector_path}")
    
    # 3. Obsidian Granite Engineering Section
    engineering_el = page.locator(".dark-section")
    if engineering_el.count() > 0:
        eng_path = os.path.join(output_dir, "showcase_obsidian_engineering.png")
        engineering_el.first.screenshot(path=eng_path)
        print(f"Captured: {eng_path}")
        
    # 4. Signature Residences Portfolio
    residences_heading = page.locator("text='Signature Residences'")
    if residences_heading.count() > 0:
        section = residences_heading.locator("xpath=ancestor::section[1]")
        portfolio_path = os.path.join(output_dir, "showcase_curated_residences.png")
        section.screenshot(path=portfolio_path)
        print(f"Captured: {portfolio_path}")

    browser.close()
    print("All captures completed successfully!")

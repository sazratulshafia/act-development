import os
from PIL import Image
from playwright.sync_api import sync_playwright

def main():
    src_svg_path = os.path.abspath('Asset/assets/logos/ACT Development Logo.svg')
    with open(src_svg_path, 'r', encoding='utf-8') as f:
        svg_content = f.read()

    os.makedirs('public/images/brand', exist_ok=True)

    # 1. Save standard SVG logo
    main_svg_path = os.path.abspath('public/images/brand/act-logo.svg')
    with open(main_svg_path, 'w', encoding='utf-8') as f:
        f.write(svg_content)

    # 2. Save White/Light text version (for dark surfaces)
    white_svg_content = svg_content.replace('fill="#515151"', 'fill="#FFFFFF"')
    white_svg_path = os.path.abspath('public/images/brand/act-logo-white.svg')
    with open(white_svg_path, 'w', encoding='utf-8') as f:
        f.write(white_svg_content)

    # 3. Save Mark-Only SVG
    mark_svg_content = """<svg width="685" height="713" viewBox="0 0 685 713" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M426.113 610.932C356.809 637.886 273.38 703.345 202.792 709.761C259.263 721.311 357.854 698.386 503.121 649.44C621.2 609.652 681.525 669.973 681.525 669.973C681.525 669.973 668.613 627.81 610.933 604.519C581.479 592.619 555.529 587.223 529.762 587.227C497.15 587.227 464.833 595.873 426.112 610.931L426.113 610.932Z" fill="url(#paint0_linear_11_90)"/>
<path d="M0.00515747 690.507C182.255 718.745 333.705 616.07 449.213 567.295C564.73 518.524 654.571 603.233 654.571 603.233C613.5 535.854 503.121 420.337 441.517 285.575C379.913 150.813 367.075 0 367.075 0C254.433 297.138 145.45 503.758 0.00415039 690.508L0.00515747 690.507Z" fill="#F7143A"/>
<path d="M441.517 285.573C379.909 150.811 367.075 0.00195312 367.075 0.00195312C329.042 184.898 279.358 385.91 181.613 566.01C272.742 580.131 360.342 510.768 472.963 512.106C580.126 513.381 654.576 603.231 654.576 603.231C613.505 535.852 503.126 420.339 441.518 285.573" fill="#E10721"/>
<path d="M449.217 567.295C564.73 518.524 654.571 603.233 654.571 603.233C643.413 584.925 627.042 562.958 608.017 538.121C554.046 487.221 427.863 389.075 301.617 441.517C301.617 441.517 147.6 630.188 0 690.509C182.254 718.747 333.704 616.067 449.217 567.297" fill="black" fill-opacity="0.4"/>
<path d="M441.516 285.573C379.908 150.806 367.074 0.00195312 367.074 0.00195312C367.074 0.00195312 385.045 220.756 301.616 441.515C301.616 441.515 385.991 398.548 494.708 457.323C577.566 502.119 636.533 575.861 650.854 597.448C607.3 529.369 501.432 416.644 441.516 285.573Z" fill="#F7143A"/>
<path d="M383.759 659.065C258.771 711.911 214.205 711.153 204.813 710.086C261.592 720.728 359.513 697.828 503.121 649.44C604.608 615.244 663.384 654.965 677.917 666.815C639.813 632.361 600.209 615.511 551.367 615.507C505.7 615.503 451.955 630.232 383.759 659.065Z" fill="url(#paint1_linear_11_90)"/>
<defs>
<linearGradient id="paint0_linear_11_90" x1="-424.284" y1="1004.84" x2="965.72" y2="486.953" gradientUnits="userSpaceOnUse">
<stop stop-color="white"/>
<stop offset="0.23" stop-color="#515254"/>
<stop offset="0.38" stop-color="#2B2B2B"/>
<stop offset="0.57" stop-color="#B7B2B2"/>
<stop offset="0.7" stop-color="#FDFDFD"/>
<stop offset="0.92" stop-color="#424141"/>
<stop offset="1" stop-color="#424141"/>
</linearGradient>
<linearGradient id="paint1_linear_11_90" x1="-970.646" y1="1374.89" x2="1599.23" y2="125.561" gradientUnits="userSpaceOnUse">
<stop stop-color="white"/>
<stop offset="0.23" stop-color="#A8AAAD"/>
<stop offset="0.38" stop-color="#878787"/>
<stop offset="0.57" stop-color="#ADADAD"/>
<stop offset="0.7" stop-color="#FBF9FA"/>
<stop offset="0.92" stop-color="#441A1A"/>
<stop offset="1" stop-color="#441A1A"/>
</linearGradient>
</defs>
</svg>"""
    mark_svg_path = os.path.abspath('public/images/brand/act-logo-mark.svg')
    with open(mark_svg_path, 'w', encoding='utf-8') as f:
        f.write(mark_svg_content)

    print('SVGs successfully written.')

    # Now use Playwright Chromium to rasterize pixel-perfect PNGs!
    with sync_playwright() as p:
        browser = p.chromium.launch()
        
        # 1. Rasterize full logo (transparent background)
        page = browser.new_page(viewport={'width': 1950, 'height': 713}, device_scale_factor=2)
        page.set_content(f"""
        <!DOCTYPE html>
        <html>
        <head><style>body {{ margin: 0; padding: 0; background: transparent; overflow: hidden; }}</style></head>
        <body>
        {svg_content}
        </body>
        </html>
        """)
        svg_el = page.locator('svg')
        svg_el.screenshot(path='public/images/brand/act-official-logo.png', omit_background=True)
        svg_el.screenshot(path='public/images/brand/act-logo-master.png', omit_background=True)
        svg_el.screenshot(path='public/images/brand/act-logo-header.png', omit_background=True)

        # 2. Rasterize white text full logo (for dark surfaces)
        page.set_content(f"""
        <!DOCTYPE html>
        <html>
        <head><style>body {{ margin: 0; padding: 0; background: transparent; overflow: hidden; }}</style></head>
        <body>
        {white_svg_content}
        </body>
        </html>
        """)
        svg_white_el = page.locator('svg')
        svg_white_el.screenshot(path='public/images/brand/act-official-logo-white.png', omit_background=True)
        svg_white_el.screenshot(path='public/images/brand/act-logo-white.png', omit_background=True)

        # 3. Rasterize mark-only (square icon)
        page_mark = browser.new_page(viewport={'width': 685, 'height': 713}, device_scale_factor=2)
        page_mark.set_content(f"""
        <!DOCTYPE html>
        <html>
        <head><style>body {{ margin: 0; padding: 0; background: transparent; overflow: hidden; }}</style></head>
        <body>
        {mark_svg_content}
        </body>
        </html>
        """)
        mark_el = page_mark.locator('svg')
        mark_el.screenshot(path='public/images/brand/act-logo-solid.png', omit_background=True)
        mark_el.screenshot(path='public/images/brand/act-logo-dark.png', omit_background=True)

        # 4. Generate Favicon
        page_fav = browser.new_page(viewport={'width': 512, 'height': 512}, device_scale_factor=1)
        page_fav.set_content(f"""
        <!DOCTYPE html>
        <html>
        <head><style>body {{ margin: 0; padding: 0; display: flex; align-items: center; justify-content: center; background: transparent; width: 512px; height: 512px; }} svg {{ width: 460px; height: 460px; }}</style></head>
        <body>
        {mark_svg_content}
        </body>
        </html>
        """)
        fav_png_path = 'public/images/brand/act-favicon.png'
        page_fav.screenshot(path=fav_png_path, omit_background=True)

        browser.close()

    # Create .ico file with Pillow
    img = Image.open('public/images/brand/act-favicon.png')
    img.save('src/app/favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
    img.save('public/favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])

    print('All raster and vector brand assets successfully created and updated!')

if __name__ == '__main__':
    main()

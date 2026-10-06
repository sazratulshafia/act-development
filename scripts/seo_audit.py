import urllib.request
import re

routes = [
    '/',
    '/projects',
    '/projects/act-vertica-gulshan',
    '/projects/act-sovereign-baridhara',
    '/projects/act-heights-uttara',
    '/projects/act-luminance-bashundhara',
    '/landowners',
    '/nrb',
    '/contact',
    '/about',
    '/construction-tracker',
]

print("=== AUDITING SEO TAGS ACROSS ALL PAGES ===")
all_passed = True

for r in routes:
    url = 'http://localhost:3000' + r
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'})
    html = urllib.request.urlopen(req, timeout=10).read().decode('utf-8')
    
    title_match = re.search(r'<title>(.*?)</title>', html, re.IGNORECASE)
    desc_match = re.search(r'name="description"\s+content="([^"]*)"', html, re.IGNORECASE) or re.search(r'content="([^"]*)"\s+name="description"', html, re.IGNORECASE)
    og_img_match = re.search(r'property="og:image"\s+content="([^"]*)"', html, re.IGNORECASE) or re.search(r'content="([^"]*)"\s+property="og:image"', html, re.IGNORECASE)
    jsonld_match = re.search(r'type="application/ld\+json"', html, re.IGNORECASE)
    
    # Check all img tags for alt attributes
    img_tags = re.findall(r'<img[^>]*>', html, re.IGNORECASE)
    missing_alt = [img for img in img_tags if 'alt=' not in img.lower() or 'alt=""' in img.lower() or "alt=''" in img.lower()]
    
    title_str = (title_match.group(1)[:45] + '...') if title_match else 'MISSING'
    desc_str = 'FOUND' if desc_match else 'MISSING'
    og_str = og_img_match.group(1).split('/')[-1] if og_img_match else 'MISSING'
    schema_str = 'FOUND' if jsonld_match else 'NONE'
    alt_status = f"ALL VALID ({len(img_tags)} imgs)" if not missing_alt else f"MISSING IN {len(missing_alt)}"
    
    print(f"{r:35} | Title: {title_str:48} | Desc: {desc_str:7} | OG: {og_str:25} | Schema: {schema_str:5} | Alts: {alt_status}")
    if not title_match or not desc_match or not og_img_match or missing_alt:
        all_passed = False

print("\n=== SITEMAP & ROBOTS CHECK ===")
sitemap_xml = urllib.request.urlopen('http://localhost:3000/sitemap.xml').read().decode('utf-8')
url_count = len(re.findall(r'<loc>', sitemap_xml))
print(f"Sitemap XML: {url_count} URLs indexed successfully")

robots_txt = urllib.request.urlopen('http://localhost:3000/robots.txt').read().decode('utf-8')
print(f"Robots.txt Content:\n{robots_txt.strip()}")

print("\nALL AUDITS PASSED:", all_passed)

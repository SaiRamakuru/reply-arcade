#!/usr/bin/env python3
"""Tell Bing (and other IndexNow engines) which pages changed. Not run automatically.
Run by hand after a deploy, once the key file https://pickle-arcade.com/cd5757c10ce3fc49b1037440a2759dd6.txt is live:
  python3 tools/indexnow.py            # every URL in sitemap.xml
  python3 tools/indexnow.py URL ...    # only these URLs
IndexNow takes up to 10,000 URLs per call. Free, no account."""
import json, re, sys, urllib.request
KEY = "cd5757c10ce3fc49b1037440a2759dd6"
HOST = "pickle-arcade.com"
urls = sys.argv[1:] or re.findall(r"<loc>([^<]+)</loc>", open("sitemap.xml", encoding="utf-8").read())
body = json.dumps({"host": HOST, "key": KEY, "keyLocation": "https://%s/%s.txt" % (HOST, KEY), "urlList": urls[:10000]}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
with urllib.request.urlopen(req, timeout=30) as r:
    print(r.status, "sent", len(urls), "URLs")

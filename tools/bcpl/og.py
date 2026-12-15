#!/usr/bin/env python3
"""og/bcpl.png, built on og/pickle-dilemma.png like the other share cards. Usage: og.py REPO FONTDIR (PressStart2P.ttf, PixelifySans.ttf, Atkinson.ttf)"""
import sys
from PIL import Image, ImageDraw, ImageFont
REPO, FD = sys.argv[1], sys.argv[2]
PS, PX, AT = FD + "/PressStart2P.ttf", FD + "/PixelifySans.ttf", FD + "/Atkinson.ttf"
im = Image.open(REPO + "/og/pickle-dilemma.png").convert("RGB")
d = ImageDraw.Draw(im)
d.rectangle([80, 140, 640, 470], fill=(44, 22, 80))
lines = ["BOOK CRICKET", "PREMIER", "LEAGUE"]
size = 60; f = ImageFont.truetype(PS, size)
while max(d.textlength(l, font=f) for l in lines) > 540: size -= 2; f = ImageFont.truetype(PS, size)
y = 160
for l in lines:
    for off, col in ((7, (11, 4, 20)), (4, (79, 138, 18))): d.text((92 + off, y + off), l, font=f, fill=col)
    d.text((92, y), l, font=f, fill=(163, 230, 53)); y += size + 18
d.text((92, 372), "10 teams. One notebook. One trophy.", font=ImageFont.truetype(PX, 32), fill=(255, 200, 61))
d.text((92, 416), "Free to play in your browser", font=ImageFont.truetype(AT, 22), fill=(201, 188, 230))
im.save(REPO + "/og/bcpl.png", optimize=True); print("og bcpl", size)

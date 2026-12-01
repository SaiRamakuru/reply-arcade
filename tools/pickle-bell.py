# Draws icons/pickle-bell.gif (the home page drop-alert pickle). Run from the repo root: python3 tools/pickle-bell.py
from PIL import Image
D = """..........................
..........................
...a......................
..a.a...bbbbbb............
...a.ccbdeeeefb...........
.....cbdeegeeefb..........
.....cbdeeeeeefb..........
...ccbhhhhhhhhhhb.........
..aacbhihhhhihhhb.........
...e..bhhhbhhhhb..........
...e..bdeeeeeefb..........
....e.bdjjjjjjfb......a...
.....ebdejkkjefb..........
......bdeejjeefbe.........
......bdegeeeefb.e........
......bdeeeegefb..ea......
......bdeeeeeefb..........
.......bdeeeefb...........
........bbbbbb............
........b...b.............
........b...b.............
........b...b.............
..lllllbblllbbllllllllll..""".split("\n")
PAL = {'b':(28,58,11),'c':(217,255,168),'d':(180,235,90),'e':(123,198,58),'f':(85,154,34),'g':(62,122,22),
       'h':(18,16,22),'i':(255,255,255),'j':(58,13,26),'k':(255,112,150),
       'A':(255,200,61),'L':(255,233,168),'S':(201,138,18),'O':(150,98,14),'H':(120,72,20)}
W,H = 34,26
body = {}
for y,row in enumerate(D[:23]):
    for x,ch in enumerate(row):
        if ch in '.acl': continue
        if ch=='k' and y==22: continue
        if y in (7,8): keep = 5<=x<=16
        elif y==22: keep = ch=='b'
        else: keep = 6<=x<=15 or (ch=='b' and x==16) or (ch=='f' and x<=15)
        if ch=='e' and (x<6 or x>15): keep=False
        if keep: body[(x, y)] = ch
# left arm hanging
for p in [(5,12),(4,13),(4,14)]: body[p]='e'
BELL = ["....H....",
        "....H....",
        "...OAO...",
        "..OLAAO..",
        "..OLAAO..",
        ".OLAAAAO.",
        ".OLAAASO.",
        "OLAAAASSO",
        "OOOOOOOOO"]
def line(x0,y0,x1,y1):
    pts=[]; n=max(abs(x1-x0),abs(y1-y0))
    for i in range(n+1): pts.append((round(x0+(x1-x0)*i/n), round(y0+(y1-y0)*i/n)))
    return pts
def frame(sw, hop, marks):
    im = Image.new('RGBA',(W,H),(0,0,0,0)); px = im.load()
    def put(x,y,c):
        if 0<=x<W and 0<=y<H: px[x,y]=c
    for (x,y),ch in body.items(): put(x, y-2+hop, PAL[ch]+(255,))
    hx, hy = 22+sw, 2+hop
    for (x,y) in line(16,9+hop,hx-1,hy+1): put(x,y,PAL['e']+(255,))
    put(hx,hy,PAL['d']+(255,)); put(hx-1,hy,PAL['d']+(255,))
    for dy,row in enumerate(BELL):
        for dx,ch in enumerate(row):
            if ch!='.': put(hx-4+dx, hy+1+dy, PAL[ch]+(255,))
    cl = hx - sw  # clapper lags behind the swing
    put(cl, hy+1+len(BELL), PAL['S']+(255,)); put(cl, hy+2+len(BELL), PAL['A']+(255,))
    gold=(255,200,61,255); lime=(163,230,53,255)
    if marks:
        side = 1
        ex = hx + 5*side
        c = lime if marks==1 else gold
        arc = [(ex+side,hy+4),(ex+2*side,hy+6),(ex+side,hy+8)] if side>0 else [(ex+side,hy+4),(ex+2*side,hy+6),(ex+side,hy+8)]
        for (x,y) in arc:
            if 0<=x<W and 0<=y<H and px[x,y][3]==0: put(x,y,c)
        if marks==2:
            for (x,y) in [(ex+3*side,hy+3),(ex+4*side,hy+6),(ex+3*side,hy+9)]:
                if 0<=x<W and 0<=y<H and px[x,y][3]==0: put(x,y,gold)
    return im
frames, durs = [], []
seq = [(0,0,0,1500),(1,-1,1,120),(-1,0,2,120),(1,-1,2,120),(-1,0,1,120),(1,-1,2,120),(-1,0,2,120),(0,0,0,500)]
S = 4
for t,h,m,d in seq:
    frames.append(frame(t,h,m).resize((W*S,H*S),Image.NEAREST)); durs.append(d)
# palette GIF with 1-bit transparency
out=[]
for f in frames:
    p = f.convert('RGBA')
    alpha = p.split()[3]
    q = p.convert('RGB').quantize(colors=31, method=Image.Quantize.MEDIANCUT)
    mask = Image.eval(alpha, lambda a: 255 if a<128 else 0)
    q.paste(31, mask=mask)
    out.append(q)
out[0].save('icons/pickle-bell.gif', save_all=True, append_images=out[1:], duration=durs, loop=0, transparency=31, disposal=2, optimize=False)
# previews on page bg
bg=(27,11,46)
sheet = Image.new('RGB',(W*S*len(frames)+10*len(frames), H*S),bg)
for i,f in enumerate(frames):
    sheet.paste(f,(i*(W*S+10),0),f)
# sheet.save('sheet.png')
import os; print(os.path.getsize('pickle-bell.gif'),'bytes')

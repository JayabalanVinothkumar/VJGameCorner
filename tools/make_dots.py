"""Turns emoji pictures into join-the-dots outlines. python3 tools/make_dots.py <fluent-emoji-3d/assets>"""
import sys, os, json, numpy as np, cv2
SRC = sys.argv[1]; ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
# name, code point, number of dots: one per level, more and more dots
LIST = [('star','2b50',10),('heart','2764-fe0f',8),('house','1f3e0',10),('mushroom','1f344',10),('fish','1f41f',12),('rocket','1f680',14),
 ('ice cream','1f366',14),('moon','1f319',12),('apple','1f34e',14),('car','1f697',16),('boat','26f5',15),('cat','1f408',20),
 ('duck','1f986',18),('tree','1f384',20),('whale','1f433',18),('snowman','26c4',20),('umbrella','2602-fe0f',20),('elephant','1f418',24),
 ('aeroplane','2708-fe0f',22),('turtle','1f422',22),('butterfly','1f98b',24),('dinosaur','1f995',26),('unicorn','1f984',26),('guitar','1f3b8',24),
 ('penguin','1f427',22),('octopus','1f419',28),('horse','1f40e',30),('dragon','1f409',34),('castle','1f3f0',32),('train','1f682',30)]
def simplify(pts, n):
    """Visvalingam: drop the point that matters least until n are left, keeping dots from sitting on top of each other"""
    p=[tuple(map(float,q)) for q in pts]
    def area(a,b,c): return abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2
    while len(p)>n:
        m=len(p); w=[]
        for i in range(m):
            a,b,c=p[i-1],p[i],p[(i+1)%m]; d=min(np.hypot(b[0]-a[0],b[1]-a[1]),np.hypot(c[0]-b[0],c[1]-b[1]))
            w.append(area(a,b,c)*(0.15 if d<34 else 1))
        p.pop(int(np.argmin(w)))
    while len(p)>6:   # no two dots closer than a small finger can tell apart
        d,i,j=min((np.hypot(a[0]-b[0],a[1]-b[1]),i,j) for i,a in enumerate(p) for j,b in enumerate(p) if i<j)
        if d>=27: break
        m=len(p); p.pop(i if area(p[i-1],p[i],p[(i+1)%m])<area(p[j-1],p[j],p[(j+1)%m]) else j)
    return p
out=[]; sheet=[]
for name,code,n in LIST:
    f=os.path.join(SRC,code+'.webp')
    if not os.path.exists(f): f=os.path.join(SRC,code+'.png')
    if not os.path.exists(f): print('MISSING',name,code); continue
    im=cv2.imread(f,cv2.IMREAD_UNCHANGED); a=im[:,:,3]; ys,xs=np.where(a>40); im=im[ys.min():ys.max()+1,xs.min():xs.max()+1]
    h,w=im.shape[:2]; k=340/max(h,w); im=cv2.resize(im,(round(w*k),round(h*k)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); h,w=im.shape[:2]
    big=np.zeros((400,400,4),np.uint8); y0,x0=(400-h)//2,(400-w)//2; big[y0:y0+h,x0:x0+w]=im
    mask=(big[:,:,3]>90).astype(np.uint8)*255; mask=cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    cs,_=cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cs=sorted(cs,key=cv2.contourArea,reverse=True)
    ct=cs[0][:,0,:]; ct=ct[::4]; pts=simplify(ct,n)
    s=min(range(len(pts)),key=lambda i:(pts[i][1]*1+abs(pts[i][0]-200)*.3)); pts=pts[s:]+pts[:s]
    if sum((pts[(i+1)%len(pts)][0]-q[0])*(pts[(i+1)%len(pts)][1]+q[1]) for i,q in enumerate(pts))>0: pts=[pts[0]]+pts[1:][::-1]
    fn='d-'+name.replace(' ','')
    cv2.imwrite(os.path.join(ROOT,'art',fn+'.webp'),big,[cv2.IMWRITE_WEBP_QUALITY,82])
    out.append([name,fn,[[round(x),round(y)] for x,y in pts]])
    prev=np.full((400,400,3),255,np.uint8); al=big[:,:,3:]/255*.45; prev=(prev*(1-al)+big[:,:,:3]*al).astype(np.uint8)
    cv2.polylines(prev,[np.int32(pts)],True,(120,40,200),3)
    for i,q in enumerate(pts): cv2.circle(prev,(int(q[0]),int(q[1])),10,(200,60,90),-1); cv2.putText(prev,str(i+1),(int(q[0])-8,int(q[1])+5),0,.42,(255,255,255),1)
    cv2.putText(prev,f'{name} {len(pts)}',(6,392),0,.6,(0,0,0),1); sheet.append(prev)
out.sort(key=lambda x:len(x[2]))
open(os.path.join(ROOT,'js','dots-data.js'),'w').write('/* Join the Dots outlines [name, picture, dots on a 400×400 field]. Made by tools/make_dots.py */\nconst DOTS = '+json.dumps(out,separators=(',',':'))+';\n')
json.dump(sorted(f[:-5] for f in os.listdir(os.path.join(ROOT,'art')) if f.endswith('.webp')),open(os.path.join(ROOT,'art','index.json'),'w'))
if len(sys.argv)>2:   # contact sheet to look at
  while len(sheet)%6: sheet.append(np.full((400,400,3),255,np.uint8))
  cv2.imwrite(sys.argv[2],cv2.resize(np.vstack([np.hstack(sheet[i:i+6]) for i in range(0,len(sheet),6)]),None,fx=.6,fy=.6))

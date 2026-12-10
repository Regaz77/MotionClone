"""Clean plate v3: burned-in lower-third captions are removed by inpainting
only the caption pixels (OpenCV Telea), instead of blurring a whole box.

A pixel is treated as caption when it is (a) a thin bright stroke in this
frame, inside a text-line box, or (b) a thin bright stroke that stays put
across most of the neighbouring frames (captions hold still; footage moves).
Usage: python build_plate_v3.py ORIGINAL.mp4 OUT.mp4 [--test f1,f2,... SHEET.jpg]"""
import sys, subprocess, cv2, numpy as np
FPS = 30000/1001
LT = [(43.40,82.05),(84.60,95.04),(100.02,119.03)]   # caption runs, gaps merged
Y0,Y1,X0,X1 = 600,980,200,1870
CAPS = [(1313,1630),(1676,1908),(1931,2044),(2078,2132),(2134,2162),(2164,2223),(2242,2362),(2365,2395),
        (2397,2419),(2421,2456),(2546,2630),(2639,2839),(3005,3164),(3174,3263),(3266,3332),(3342,3404),
        (3410,3443),(3449,3558)]
PAD = 26
RAMP = 14
WIN, VOTE = 14, 0.35
CAP = 0.38
K = cv2.getStructuringElement(cv2.MORPH_RECT,(17,17))
inLT = lambda n: any(a*FPS-8 <= n <= b*FPS+8 for a,b in LT)

def strokes(c):
    hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV); g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY)
    th=cv2.morphologyEx(g,cv2.MORPH_TOPHAT,K)
    nearwhite=(hsv[...,2]>175)&(hsv[...,1]<70)
    faint=(th>48)&(hsv[...,2]>120)&(hsv[...,1]<60)     # captions mid-fade: dimmer, still crisp
    return ((th>35)&nearwhite)|faint, nearwhite, hsv

def frame_mask(c):
    st,nearwhite,hsv=strokes(c)
    m=st.astype(np.uint8)*255
    cl=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_RECT,(45,9)))
    n,_,stats,_=cv2.connectedComponentsWithStats(cl)
    for i in range(1,n):
        x,y,w,h,a=stats[i]
        if w>90 and 12<h<80 and x>60 and a>0.25*w*h:
            m[y:y+h,x:x+w][nearwhite[y:y+h,x:x+w]]=255
    yellow=(hsv[...,0]>10)&(hsv[...,0]<38)&(hsv[...,1]>55)&(hsv[...,2]>105)   # incl. the bar mid-fade
    yb=np.zeros_like(yellow); yb[20:375,30:160]=yellow[20:375,30:160]
    if yb.sum()>1500:
        ys,xs=np.where(yb); m[max(ys.min()-4,0):ys.max()+5,max(xs.min()-4,0):xs.max()+5]=255
    return m>0, st

def final_mask(cur, votes, nwin, foot=None):
    m=cur | (votes >= max(4, VOTE*nwin))
    m=cv2.morphologyEx(m.astype(np.uint8)*255,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8))>0
    if foot is not None: m=m|foot
    m=cv2.dilate(m.astype(np.uint8)*255,np.ones((5,5),np.uint8),iterations=3)
    if foot is not None: return m
    if (m>0).mean() > CAP:                       # implausible: fall back to this frame's strokes only
        m=cv2.dilate(cur.astype(np.uint8)*255,np.ones((5,5),np.uint8),iterations=2)
        if (m>0).mean() > CAP: m[:]=0
    return m

def footprints(full, up):
    """per caption: OR of its masks over the middle of its life, dilated"""
    fp=[]
    for a,b in CAPS:
        lo,hi=a+(b-a)//4, b-(b-a)//4
        cnt=None; k=0
        for n in range(lo,hi+1):
            if n in full:
                m=up(full[n]).astype(np.uint16); cnt=m if cnt is None else cnt+m; k+=1
        if cnt is None: fp.append(None); continue
        acc=cnt>=max(2,0.5*k)                       # present in most of the caption's stable life
        txt=acc.copy(); txt[:, :175]=False          # the bar column is handled by its own detector
        ys,xs=np.where(txt)
        if len(ys)==0: fp.append(None); continue
        band=acc.copy()
        band[max(ys.min()-10,0):ys.max()+11, 60:min(xs.max()+60,acc.shape[1])]=True
        fp.append(band if band.mean()<0.6 else None)
    return fp

shape_of=lambda m: m.shape
def fp_for(n, fp):
    """the caption's whole text band, only while it slides/fades in or out"""
    out=None
    for (a,b),m in zip(CAPS,fp):
        if m is not None and (a-PAD <= n <= a+RAMP or b-RAMP <= n <= b+PAD): out=m if out is None else (out|m)
    return out

def run(src, frames_wanted=None):
    cap=cv2.VideoCapture(src); N=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    shape=(Y1-Y0,X1-X0); ring={}; full={}
    pk=lambda b: np.packbits(b); up=lambda p: np.unpackbits(p)[:shape[0]*shape[1]].reshape(shape).astype(bool)
    need=set(range(N)) if frames_wanted is None else {k for f in frames_wanted for k in range(f-WIN,f+WIN+1)}
    if frames_wanted is not None:
        for a,b in CAPS:
            if any(a-PAD-WIN<=f<=b+PAD+WIN for f in frames_wanted): need|=set(range(a+(b-a)//4,b-(b-a)//4+1))
    for n in range(N):
        ok,f=cap.read()
        if not ok: break
        if inLT(n) and n in need:
            m,st=frame_mask(f[Y0:Y1,X0:X1]); full[n]=pk(m); ring[n]=pk(st)
        if frames_wanted is None and n%500==0: print('pass1',n,flush=True)
        if frames_wanted is not None and n>max(need): break
    return full, ring, shape, up

if __name__=='__main__':
    SRC=sys.argv[1]
    if sys.argv[2]=='--test':
        fw=[int(x) for x in sys.argv[3].split(',')]; full,ring,shape,up=run(SRC,fw); fp=footprints(full,up)
        cap=cv2.VideoCapture(SRC); rows=[]
        for n in fw:
            cap.set(cv2.CAP_PROP_POS_FRAMES,n); ok,f=cap.read(); o=f.copy()
            if n in full:
                ks=[k for k in range(n-WIN,n+WIN+1) if k in ring]
                votes=sum(up(ring[k]).astype(np.uint8) for k in ks)
                m=final_mask(up(full[n]),votes,len(ks)); o[Y0:Y1,X0:X1]=cv2.inpaint(f[Y0:Y1,X0:X1],m,7,cv2.INPAINT_TELEA)
            rows.append(np.hstack([cv2.resize(f[540:],(640,180)),cv2.resize(o[540:],(640,180))]))
        cv2.imwrite(sys.argv[4],np.vstack(rows),[cv2.IMWRITE_JPEG_QUALITY,85]); sys.exit()
    OUT=sys.argv[2]
    full,ring,shape,up=run(SRC); fp=footprints(full,up)
    DELOGO=("delogo=x=1596:y=2:w=318:h=58,"
     "delogo=x=236:y=632:w=122:h=322:enable='between(t,82.05,84.78)',"
     "delogo=x=432:y=700:w=586:h=172:enable='between(t,82.05,84.78)',"
     "delogo=x=354:y=452:w=1160:h=120:enable='lt(t,2.50)',"
     "delogo=x=470:y=560:w=560:h=80:enable='lt(t,2.50)',"
     "delogo=x=660:y=462:w=1160:h=132:enable='between(t,8.40,10.95)',"
     "delogo=x=840:y=604:w=800:h=60:enable='between(t,8.40,10.95)'")
    N=4298
    enc=subprocess.Popen(['ffmpeg','-hide_banner','-v','warning','-y','-thread_queue_size','64','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080',
      '-r','30000/1001','-i','-','-i',SRC,'-map','0:v','-map','1:a','-vf',DELOGO,'-c:v','libx264','-preset','fast','-crf','15',
      '-pix_fmt','yuv420p','-g','30','-c:a','aac','-b:a','256k','-frames:v',str(N),'-movflags','+faststart',OUT],stdin=subprocess.PIPE)
    cap=cv2.VideoCapture(SRC); votes=None
    for n in range(N):
        ok,f=cap.read()
        if not ok: break
        if n in full:
            ks=[k for k in range(n-WIN,n+WIN+1) if k in ring]
            votes=sum(up(ring[k]).astype(np.uint8) for k in ks)
            m=final_mask(up(full[n]),votes,len(ks))
            if m.any(): f[Y0:Y1,X0:X1]=cv2.inpaint(f[Y0:Y1,X0:X1],m,7,cv2.INPAINT_TELEA)
        enc.stdin.write(f.tobytes())
        if n%500==0: print('pass2',n,flush=True)
    enc.stdin.close(); enc.wait(); print('PLATE_V3_DONE', enc.returncode)

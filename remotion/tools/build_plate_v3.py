"""Clean plate v3: burned-in lower-third captions are removed by inpainting
only the caption pixels (OpenCV Telea), instead of blurring a whole box.
Usage: python build_plate_v3.py ORIGINAL.mp4 OUT.mp4"""
import sys, subprocess, cv2, numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]
FPS = 30000/1001
LT = [(43.56,54.64),(55.67,63.90),(64.18,68.45),(69.09,74.42),(74.56,82.05),(84.60,95.04),(100.02,119.03)]
Y0,Y1,X0,X1 = 600,980,200,1870
WIN = 10
K = cv2.getStructuringElement(cv2.MORPH_RECT,(17,17))
inLT = lambda n: any(a*FPS-6 <= n <= b*FPS+6 for a,b in LT)

def caption_mask(c):
    hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV); g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY)
    th=cv2.morphologyEx(g,cv2.MORPH_TOPHAT,K)
    nearwhite=(hsv[...,2]>150)&(hsv[...,1]<90)
    m=((th>30)&nearwhite).astype(np.uint8)*255
    cl=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_RECT,(45,9)))
    n,_,stats,_=cv2.connectedComponentsWithStats(cl)
    for i in range(1,n):
        x,y,w,h,a=stats[i]
        if w>90 and 10<h<120 and x>60:
            m[y:y+h,x:x+w][nearwhite[y:y+h,x:x+w]]=255
    yellow=(hsv[...,0]>10)&(hsv[...,0]<38)&(hsv[...,1]>110)&(hsv[...,2]>140)
    yb=np.zeros_like(yellow); yb[20:375,30:160]=yellow[20:375,30:160]
    if yb.sum()>1500:
        ys,xs=np.where(yb); m[max(ys.min()-4,0):ys.max()+5,max(xs.min()-4,0):xs.max()+5]=255
    return m>0

cap=cv2.VideoCapture(SRC); N=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
masks={}
for n in range(N):
    ok,f=cap.read()
    if not ok: break
    if inLT(n): masks[n]=np.packbits(caption_mask(f[Y0:Y1,X0:X1]))
    if n%500==0: print('pass1',n,flush=True)
shape=(Y1-Y0,X1-X0)
unp=lambda p: np.unpackbits(p)[:shape[0]*shape[1]].reshape(shape)

DELOGO=("delogo=x=1596:y=2:w=318:h=58,"
 "delogo=x=236:y=632:w=122:h=322:enable='between(t,82.05,84.78)',"
 "delogo=x=432:y=700:w=586:h=172:enable='between(t,82.05,84.78)',"
 "delogo=x=354:y=452:w=1160:h=120:enable='lt(t,2.50)',"
 "delogo=x=470:y=560:w=560:h=80:enable='lt(t,2.50)',"
 "delogo=x=660:y=462:w=1160:h=132:enable='between(t,8.40,10.95)',"
 "delogo=x=840:y=604:w=800:h=60:enable='between(t,8.40,10.95)'")
enc=subprocess.Popen(['ffmpeg','-hide_banner','-v','warning','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080',
  '-r','30000/1001','-i','-','-i',SRC,'-map','0:v','-map','1:a','-vf',DELOGO,'-c:v','libx264','-preset','fast','-crf','15',
  '-pix_fmt','yuv420p','-g','30','-c:a','aac','-b:a','256k','-frames:v',str(N),'-movflags','+faststart',OUT],stdin=subprocess.PIPE)
cap=cv2.VideoCapture(SRC); D=np.ones((5,5),np.uint8)
for n in range(N):
    ok,f=cap.read()
    if not ok: break
    if n in masks:
        u=np.zeros(shape,bool)
        for k in range(n-WIN,n+WIN+1):
            if k in masks: u|=unp(masks[k]).astype(bool)
        m=cv2.dilate(u.astype(np.uint8)*255,D,iterations=3)
        c=f[Y0:Y1,X0:X1]; f[Y0:Y1,X0:X1]=cv2.inpaint(c,m,7,cv2.INPAINT_TELEA)
    enc.stdin.write(f.tobytes())
    if n%500==0: print('pass2',n,flush=True)
enc.stdin.close(); enc.wait(); print('PLATE_V3_DONE', enc.returncode)

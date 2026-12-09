import subprocess, os
SRC="/tmp/claude-0/s/288308348316/scratchpad/src_video/original.mp4"
OUT="public/img"
os.makedirs(OUT, exist_ok=True)

# name, time, crop x,y,w,h, extra filters
JOBS = [
 ("ph_2002",      3.30, (585,155,870,790), "delogo=x=985:y=802:w=118:h=88"),
 ("ph_grace",    17.20, (725,100,795,870), ""),
 ("ph_power",    19.20, (630,230,1120,650), ""),
 ("con1",        11.01, (300,180,1320,740), ""),
 ("con2",        11.28, (300,110,1320,600), ""),
 ("con3",        11.41, (500,250,940,580), ""),
 ("con4",        11.61, (300,180,1320,740), ""),
 ("con5",        11.88, (300,300,1320,560), ""),
 ("con6",        12.01, (320,230,1300,700), ""),
 ("con7",        12.21, (580,140,760,740), ""),
 ("con8",        12.48, (120,180,1680,760), ""),
 ("ev1",         23.00, (893,240,497,200), ""),
 ("ev2",         23.00, (1393,240,239,400), ""),
 ("ev3",         23.00, (893,443,240,395), ""),
 ("ev4",         23.00, (1136,443,254,197), ""),
 ("ev5",         23.00, (1136,645,496,193), ""),
 ("mosaic40",    41.00, (210,222,1500,810), ""),
]

for name, t, (x,y,w,h), extra in JOBS:
    vf = f"crop={w}:{h}:{x}:{y}"
    if extra:
        vf = extra + "," + vf if extra.startswith("delogo") else vf + "," + extra
    cmd = ["ffmpeg","-hide_banner","-v","error","-ss",f"{t:.3f}","-i",SRC,"-frames:v","1",
           "-vf",vf,"-q:v","2",f"{OUT}/{name}.jpg","-y"]
    subprocess.run(cmd, check=True)
    print("ok", name, w, "x", h)

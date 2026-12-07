import subprocess,sys,array,math
f=sys.argv[1]
raw=subprocess.run(["nice","ffmpeg","-v","error","-i",f,"-ac","2","-ar","8000","-f","s16le","-"],capture_output=True).stdout
a=array.array('h',raw); n=len(a)//2
for s in range(0,n//8000):
    L=R=0.0
    for i in range(s*8000,(s+1)*8000):
        L+=a[2*i]**2; R+=a[2*i+1]**2
    db=lambda x: 10*math.log10(x/8000+1e-9)
    print(f"{s:3d}s L {db(L):6.1f} R {db(R):6.1f}  R-L {db(R)-db(L):+5.1f}")

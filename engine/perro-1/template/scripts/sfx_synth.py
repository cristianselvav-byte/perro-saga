import numpy as np, wave, json, sys, os
SR=48000; out=sys.argv[1]; rng=np.random.default_rng(7)
def t(d): return np.arange(int(d*SR))/SR
def env(n,a=0.005,r=0.2):
    x=np.arange(n)/SR; e=np.minimum(1,x/a)*np.exp(-x/r); return e
def sweep(f0,f1,d,shape="exp"):
    tt=t(d); f=f0*(f1/f0)**(tt/d) if shape=="exp" else f0+(f1-f0)*tt/d
    return np.sin(2*np.pi*np.cumsum(f)/SR)
def save(name,a,desc):
    a=a/ (np.max(np.abs(a))+1e-9)*0.89
    w=wave.open(os.path.join(out,name+".wav"),"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
    meta[name]={"title":desc,"creator":"made in code for Perro (synthesised)","licence":"original, no rights reserved (made by the engine, CC0)","source":"synth","seconds":round(len(a)/SR,2)}
meta={}
d=0.6; tt=t(d); f=220+180*np.sin(2*np.pi*11*tt)*np.exp(-tt*5); save("boing",np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(tt),0.003,0.25),"cartoon boing spring")
save("laser_zap",(sweep(2400,180,0.35)+0.3*np.sign(sweep(1200,90,0.35)))*env(int(0.35*SR),0.002,0.15),"retro laser blaster zap")
tt=t(0.9); a=sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*k) for f,k in ((1318.5,4),(1975.5,5),(2637,7)))*np.minimum(1,tt/0.003); a[int(0.08*SR):]+=0.8*np.sin(2*np.pi*1760*tt[:len(tt)-int(0.08*SR)])*np.exp(-tt[:len(tt)-int(0.08*SR)]*4); save("xp_ding",a,"small game reward ding (two notes)")
save("slide_whistle",sweep(500,1800,0.7,"lin")*np.hanning(int(0.7*SR))**0.5,"slide whistle going up")
save("slide_whistle_down",sweep(1800,450,0.7,"lin")*np.hanning(int(0.7*SR))**0.5,"slide whistle going down")
save("bubble_pop",sweep(400,1600,0.06)*env(int(0.06*SR),0.001,0.02),"bubble pop")
tt=t(1.2); a=np.zeros(len(tt))
for k in range(9):
    s=int(k*0.1*SR); f=2000+k*260; n=len(tt)-s; a[s:]+=np.sin(2*np.pi*f*tt[:n])*np.exp(-tt[:n]*9)*(0.9**k)
save("sparkle",a,"magic sparkle twinkle")
n=int(0.18*SR); nz=rng.standard_normal(n); b=np.convolve(nz,np.ones(30)/30,"same"); save("block_place",(b*0.8+0.5*np.sin(2*np.pi*180*t(0.18)))*env(n,0.001,0.03),"wooden block tap (block-game style, original)")
n=int(0.45*SR); nz=rng.standard_normal(n); grit=np.convolve(nz,np.ones(8)/8,"same"); clicks=np.zeros(n); 
for k in range(14): clicks[int(rng.uniform(0,0.3)*SR)]+=rng.uniform(0.5,1)
save("block_break",(grit*env(n,0.002,0.12)+np.convolve(clicks,np.hanning(200),"same")*0.6),"stone block crumble (block-game style, original)")
tt=t(0.35); save("bonk",(np.sin(2*np.pi*(320*np.exp(-tt*6)+140)*tt)+0.3*rng.standard_normal(len(tt))*np.exp(-tt*60))*env(len(tt),0.001,0.09),"cartoon bonk on the head")
tt=t(0.9); save("fail_buzzer",np.sign(np.sin(2*np.pi*110*tt))*0.6+np.sign(np.sin(2*np.pi*116*tt))*0.4,"wrong answer buzzer")
tt=t(0.25); f=1400+500*np.sin(2*np.pi*14*tt); save("cute_squeak",np.sin(2*np.pi*np.cumsum(f)/SR)*np.hanning(len(tt)),"cute squeaky toy")
n=int(1.4*SR); nz=rng.standard_normal(n); boom=np.convolve(nz,np.ones(400)/400,"same")*env(n,0.004,0.35)+np.sin(2*np.pi*48*t(1.4))*env(n,0.002,0.25); save("cannon_boom",boom,"cartoon cannon boom")
# rimshot: two toms + snare + cymbal
tt=t(1.3); a=np.zeros(len(tt))
def hit(at,f,dec,noise=0):
    s=int(at*SR); n=len(tt)-s; x=tt[:n]; a[s:]+=np.sin(2*np.pi*f*x*np.exp(-x*3))*np.exp(-x*dec)+noise*rng.standard_normal(n)*np.exp(-x*dec*1.5)
hit(0,180,18,0.3); hit(0.18,130,18,0.3); hit(0.42,200,25,0.9)
s=int(0.42*SR); n=len(tt)-s; a[s:]+=0.35*np.diff(np.concatenate([[0],rng.standard_normal(n)]))*np.exp(-tt[:n]*3)
save("rimshot",a,"ba-dum-tss drum joke")
json.dump(meta,open(os.path.join(out,"synth_credits.json"),"w"),indent=1); print(len(meta))
import numpy as np, wave, json, sys, os
SR=48000; out=sys.argv[1]; rng=np.random.default_rng(11); meta={}
def t(d): return np.arange(int(d*SR))/SR
def lp(x,k): return np.convolve(x,np.ones(k)/k,"same")
def save(name,a,desc):
    a=a/(np.max(np.abs(a))+1e-9)*0.89
    w=wave.open(os.path.join(out,name+".wav"),"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
    meta[name]={"title":desc,"creator":"made in code for Perro (synthesised)","licence":"original, no rights reserved (made by the engine, CC0)","source":"synth","seconds":round(len(a)/SR,2)}
d=10; tt=t(d); a=np.zeros(len(tt))
for k in range(60):
    s=int(rng.uniform(0,d-0.3)*SR); n=int(0.25*SR); x=tt[:n]; f=rng.uniform(4200,4800)
    a[s:s+n]+=np.sin(2*np.pi*f*x)*(0.5+0.5*np.sign(np.sin(2*np.pi*rng.uniform(28,34)*x)))*np.hanning(n)*rng.uniform(0.3,1)
save("crickets",a,"crickets at night (loop)")
a=np.zeros(len(tt))
for k in range(220):
    s=int(rng.uniform(0,d-0.1)*SR); dd=rng.uniform(0.02,0.07); n=int(dd*SR); x=tt[:n]; f0=rng.uniform(300,900)
    a[s:s+n]+=np.sin(2*np.pi*np.cumsum(f0*(1+2*x/dd))/SR)*np.hanning(n)*rng.uniform(0.2,1)
save("water_bubbles",a+0.05*lp(rng.standard_normal(len(tt)),40),"underwater bubbles (loop)")
a=0.25*lp(rng.standard_normal(len(tt)),300)
for k in range(45):
    s=int(rng.uniform(0,d-0.4)*SR); dd=rng.uniform(0.15,0.35); n=int(dd*SR); x=tt[:n]; f0=rng.uniform(60,140)
    a[s:s+n]+=np.sin(2*np.pi*np.cumsum(f0*(1+1.5*x/dd))/SR)*np.hanning(n)*rng.uniform(0.4,1)
save("lava_bubble",a,"thick lava bubbling (loop)")
n=int(1.2*SR); x=t(1.2); nz=rng.standard_normal(n)
save("fire_burst",(lp(nz,6)*0.6+lp(nz,60))*np.minimum(1,x/0.05)*np.exp(-x*2.2),"fire whoosh igniting")
n=int(6*SR); x=t(6); nz=lp(rng.standard_normal(n),900); m=lp(np.abs(lp(rng.standard_normal(n),3000)),6000)
save("thunder_rumble",nz*(0.3+m*8)*np.minimum(1,x/0.4)*np.exp(-x*0.35),"distant thunder rumble")
n=int(2.5*SR); x=t(2.5); nz=rng.standard_normal(n)
save("explosion",(lp(nz,120)*1.0+lp(nz,8)*0.4*np.exp(-x*12))*np.minimum(1,x/0.003)*np.exp(-x*1.6)+0.8*np.sin(2*np.pi*40*x)*np.exp(-x*4),"cartoon explosion")
for name,dd,k,desc in (("sword_swing",0.4,10,"sword swoosh"),("arrow_whoosh",0.3,4,"arrow whoosh")):
    n=int(dd*SR); x=t(dd); nz=rng.standard_normal(n); bp=lp(nz,k)-lp(nz,k*6)
    save(name,bp*np.sin(np.pi*x/dd)**2,desc)
x=t(1.2); f=[233,293,349]; saw=lambda fr: 2*((x*fr)%1)-1
save("air_horn",sum(saw(fr) for fr in f)*np.minimum(1,x/0.02)*np.where(x<1.0,1,np.exp(-(x-1)*25)),"air horn blast")
x=t(1.5); n=len(x); a=lp(rng.standard_normal(n),3)*np.exp(-x*18)
for k in range(25):
    s=int(rng.uniform(0.02,0.9)*SR); m=n-s; y=x[:m]; a[s:]+=0.4*np.sin(2*np.pi*rng.uniform(3000,7000)*y)*np.exp(-y*rng.uniform(15,40))
save("break_glass",a,"glass shatter with tinkles (synthesised)")
json.dump(meta,open(os.path.join(out,"synth2_credits.json"),"w"),indent=1); print(len(meta))

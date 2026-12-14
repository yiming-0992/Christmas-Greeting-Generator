"""Winter Nocturne | 120 bpm | all oscillators, no samples"""
import numpy as np, soundfile as sf
from numpy import sin,cos,exp,pi,clip
S=48000; N=S*15; tau=2*pi
rng=np.random.default_rng(1225)
mix=np.zeros((N,2)); aux=mix.copy()
freq=lambda m:440*2**((m-69)/12)
def tvec(d):return np.arange(round(d*S))/S
def smooth(x):
 x=clip(x,0,1)
 return x*x*(3-2*x)
def put(time,y,gain,pan=0,room=.3):
 i=round(time*S); l=min(len(y),N-i)
 if l<=0:return
 stereo=y[:l,None]*np.array([np.sqrt(1-pan),np.sqrt(1+pan)])[None,:]*gain
 mix[i:i+l]+=stereo; aux[i:i+l]+=stereo*room
def noise(t,lo,hi):
 f=np.fft.rfftfreq(len(t),1/S)
 env=exp(-.5*(f/hi)**2)*(1-exp(-.5*(f/lo)**2))
 q=np.fft.irfft(env*np.fft.rfft(rng.normal(size=len(t))),n=len(t))
 return q/q.std()
def bell(a,n,v=1,p=0,harp=False):
 t=tvec(2.8);w=tau*freq(n)
 if harp: parts=[(1,1,.43),(2,.32,.26),(3.002,.11,.16),(4,.045,.11),(5,.022,.09)]
 else: parts=[(1,1,.65),(2.004,.28,.36),(3.013,.044,.21),(4.13,.055,.094),(5.36,.086,.086),(6.71,.043,.04)]
 y=sum(g*sin(w*f*t+.2)*exp(-t/d) for f,g,d in parts)
 y+=.11*sin(w*1.0028*t)*exp(-1.8*t)
 y+=.021*noise(t,1800,5400)*exp(-t*105)
 y*=smooth(t/.005)*smooth((2.8-t)/.2)
 put(a,y,v*(.13 if harp else (.191 if a>=8 else .15)),p,.46 if harp else .58)
 if not harp:put(a+.262,y,.014*v,-p*.8,.64)
def bass(a,m,d,v):
 t=tvec(d+.19);w=t*tau*freq(m)
 y=(sin(w)+.45*sin(2*w)+.23*sin(3*w)+.10*sin(4*w))*smooth(t/.019)*smooth((d+.19-t)/.23)*(.64+.36*exp(-5*t))
 put(a,y,.217*v,0,.1)
def bow(a,m,d,v,p,att=.15):
 t=tvec(d+.42)
 for k in [-1,0,1]:
  f=freq(m)*2**((k*5.8+rng.uniform(-2.2,2.2))/1200)
  w=tau*f*t+.0027*f/5.2*sin(tau*(5.2+rng.uniform(-.46,.46))*t+rng.random()*6)+rng.random()*6
  y=0
  for j in range(1,16):
   f0=f*j
   body=.56+.55*exp(-((f0-560)/250)**2)+.57*exp(-((f0-1250)/560)**2)
   y+=body*j**(-1.17)*exp(-(f0/4100)**2)*sin(j*w+.13*j)
  gate=smooth(t/att)*smooth((d+.42-t)/.5)*(.86+.14*sin(6*t+rng.random()*6))
  put(a+.012*(1+k),y*gate,v*.038,p+.26*k,.49)
def boom(a,v=1,large=False):
 t=tvec(1.54)
 m=49 if large else 55
 w=tau*(m*t+2.65*(1-exp(-t*32)))
 y=(sin(w)+.35*sin(2*w)*exp(-t*5)+.23*sin(w*1.5))*exp(-t*(4.2 if large else 8.6))
 y+=.16*noise(t,70,330)*exp(-t*14)+.07*noise(t,450,3500)*exp(-t*71)
 put(a,np.tanh(1.6*y)*smooth(t/.002),v*.48,0,.27 if large else .12)
def jingle(a,v,p):
 t=tvec(.3);y=0
 for j in range(12):
  ft=rng.uniform(4200,10800)
  y+=sin(ft*tau*t+rng.random()*6)*exp(-t*rng.uniform(19,48))*.16
 y+=noise(t,4800,11000)*.34*exp(-39*t)
 put(a,y*smooth(t/.003),.056*v,p,.38)
def swish(a,d,v,up=True):
 t=tvec(d)
 for p in [-.74,.74]:
  y=.45*noise(t,390,2450)+.4*noise(t,120,730)+.16*noise(t,2900,7000)
  env=(t/d)**2*smooth((d-t)/.055) if up else exp(-t*4.2/d)*smooth(t/.018)
  put(a,y*env,v*.061,p,.32)
# First statement and answer
for a,n,v in [(0.025,78,.78),(.5,81,.7),(.75,76,.42),(1,74,1),(1.5,69,.53),(2,71,.71),(2.25,73,.45),
 (2.5,74,.92),(3,78,.94),(3.375,76,.55),(3.5,74,.65),(3.75,71,.56),(4,69,.95),(4.5,74,.84),(4.75,76,.65),
 (5,78,1),(5.25,79,.62),(5.5,81,1.04),(5.75,83,.64),(6,86,.9),(6.5,81,.73),(7.25,85,.65),
 (8,86,1.06),(8.5,81,.78),(8.75,78,.57),(9,76,.96),(9.5,81,.81),(9.75,76,.56),(10,78,1.03),
 (10.5,74,.79),(10.75,71,.58),(11,73,.79),(11.25,74,.59),(11.5,76,.96),(11.75,78,.69),(12,79,1.07),
 (12.5,83,.76),(12.75,81,.58),(13,76,.85),(13.5,73,.72),(13.75,76,.49),(14,74,1.04),(14.025,86,.61)]:
 bell(a,n,v,.26*sin(a*4))
 if a>=8:bell(a+.008,n-12,v*.9,-.24,True)
# Harmonic rhythm, section entries and harp figures
sections=[
(0,38,[54,57,62,64],.37),(1,31,[50,55,59,66],.61),(2.5,35,[54,59,62,69],.66),
(4,30,[50,57,62,66],.75),(5,31,[50,55,59,66],.84),(6,33,[52,57,62,64],.81),
(6.5,33,[52,57,61,64],.56),(8,38,[54,57,62,66,69],1.2),(9,37,[52,57,61,64,69],.93),
(10,35,[54,59,62,66,69],1.12),(11,30,[49,54,57,61],.92),(11.5,31,[50,55,59,64],1.04),
(12,31,[50,55,59,66,71],1.2),(13,33,[52,57,61,64,69],1.04),(14,38,[50,57,62,66,69],1.04)]
for j,(a,root,ch,v) in enumerate(sections):
 d=(sections[j+1][0] if j+1<len(sections) else 15)-a
 if a==6.5:d=.54
 bass(a,root,d,v*.83)
 for i,m in enumerate(ch):
  bow(max(0,a-(.08 if a!=8 else 0)),m,d+.07,v,(i%3-1)*.43,.12 if a>=8 else .28)
 if a>=8:bow(a,ch[-1]+12,d,v*.41,.21,.21)
 if a==6.5:continue
 for k in range(round(d*8)):
  ix=[0,1,2,3,1,2,3,2][k%8]
  n=ch[ix]+(12 if k%8==6 else 0)
  if a<2.5 and k%2: continue
  if a>=14 and k>3: continue
  bell(a+.125*k,n,(.66 if k%2==0 else .34)*min(1,v+.2),.46*sin(k*1.3),True)
# Air, accents and the crown's fan of high chimes
for a,d,v,up in [(0,.99,.82,1),(1,1.25,.59,0),(1.81,.7,.42,1),(4.46,1.62,.47,1),(7.54,.46,.56,1),(8,2.75,1.17,0),(11.4,.6,.52,1),(12,1.7,.52,0),(14,.9,.24,0)]:swish(a,d,v,up)
for a,v in [(1,.97),(2.5,.66),(3.5,.39),(4,.52),(5,.66),(5.75,.37),(6,.6),(8,1.23),(8.75,.43),(9,.75),(10,.92),(10.75,.38),(11,.65),(11.5,.68),(12,.92),(13,.73),(14,.88)]:boom(a,v,a in (1,8,12,14))
for a in np.arange(2.5,14,.25):
 if 6.25<a<8:continue
 jingle(a,(.45 if a%1==.25 else .86)*(.58 if a<8 else 1),.48*cos(a*6))
 if a%1==.5:
  t=tvec(.4); put(a,noise(t,600,4100)*exp(-t*18)*smooth(t/.004),.029 if a<8 else .053,.14,.68)
for start,ns,dt in [(.68,[74,78,81,86],.08),(2.28,[62,66,69,71],.055),(6.9,[69,73,76,81],.083),(8,[74,78,81,86,90,93,98],.041),(12,[67,71,74,78,83,86],.06),(13.64,[69,73,76,81],.082)]:
 for j,m in enumerate(ns):bell(start+j*dt,m,.28,-.71+j*.21)
# Echoes of the four fireworks in the stereo field
for a,notes,p in [(9,[88,93,97],-.69),(10,[90,93,95],.69),(11.5,[88,91,95],-.7),(12,[91,95,98],.7)]:
 for k,n in enumerate(notes):
  bell(a+k*.059,n,.26-k*.055,p*.76)
 t=tvec(.63)
 put(a,noise(t,220,1650)*smooth(t/.006)*exp(-t*11),.042,p,.48)
 for k in range(13):
  t=tvec(.084)
  put(a+rng.uniform(.14,.61),noise(t,5500,12100)*exp(-t*96)*smooth(t/.001),rng.uniform(.009,.023),p*.86,.72)
# Long stereo hall and early reflections
L=2**20
t=tvec(2.4)
for c in (0,1):
 ir=(noise(t,260,4200)+.35*noise(t,110,1450))*exp(-3.46*t)*smooth((t-.016)/.057)
 ir/=np.linalg.norm(ir)
 for a,g in [(.032,.28),(.049,.18),(.083,.22),(.133,.1)]:ir[int((a+rng.random()*.009)*S)]+=g
 wet=np.fft.irfft(np.fft.rfft(aux[:,c]*.72+aux[:,1-c]*.28,L)*np.fft.rfft(ir,L),n=L)[:N]
 mix[:,c]+=wet*.68
t=tvec(15)
gate=1-.71*smooth((t-6.63)/1.05)*(1-smooth((t-7.88)/.12))
mix*= (gate*smooth((15-t)/.63)*smooth(t/.014))[:,None]
mix=.71*np.tanh(mix*1.26)
from pathlib import Path
out = Path(__file__).resolve().parents[1] / 'build'
out.mkdir(exist_ok=True)
sf.write(out / 'nocturne.wav',mix,S,subtype='PCM_24')




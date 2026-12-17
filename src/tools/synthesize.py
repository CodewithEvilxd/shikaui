"""Synthesize the ShikaUI audio library from oscillators and seeded noise."""
import base64,json,sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
root=Path(__file__).resolve().parents[1]/"sounds"
R=48000
rng=np.random.default_rng(1042)
def filt(x,c,kind='lowpass'):
 return sosfilt(butter(2,c,fs=R,btype=kind,output='sos'),x,axis=0)
def time(d):return np.arange(round(d*R))/R
def env(t,a=.002,r=.04):return np.clip(t/a,0,1)*np.clip((t[-1]-t)/r,0,1)
def norm(x):return x/(max(abs(x))+.00001)
def add(buf,at,s,g=1,pan=0):
 i=round(at*R)
 if i<0:s=s[-i:];i=0
 s=s[:len(buf)-i]
 if buf.ndim==2 and s.ndim==1:s=s[:,None]*np.sqrt([1-pan,1+pan])
 buf[i:i+len(s)]+=s*g
def scratch(length,reverse=False,base=152):
 t=time(length)
 p=t/length
 v=np.sin(p*np.pi)**.68*(.84+.28*np.sin(5*p))
 phase=2*np.pi*np.cumsum(v*base*2.45)/R
 buzz=np.sin(phase+1.7*np.sin(2*phase))+.26*np.sin(phase*3.02)+.16*np.sin(phase*5.01)
 grit=filt(rng.normal(size=len(t)),3400)
 mix=filt((buzz+.45*grit)*v,5700)
 out=norm(mix*env(t,.004,.02))
 return out[::-1] if reverse else out

def paper(length,rate,decay):
 t=time(length)
 n=filt(filt(rng.normal(size=len(t)),700,'highpass'),6700)
 pulses=(.16+.84*(.5+.5*np.cos(2*np.pi*rate*t+np.sin(t*25)))**4)
 return norm(n*pulses*np.exp(-t*decay)*env(t,.001,.025))

def tone(f,t):return np.sin(2*np.pi*f*t)
def kick():
 t=time(.41)
 a=np.sin(2*np.pi*(50*t+2.55*(1-np.exp(-45*t))+.5*(1-np.exp(-280*t))))*np.exp(-10*t)
 a+=.17*rng.normal(size=len(t))*np.exp(-280*t)
 return np.tanh(a*1.65)*env(t,.0006)
def snare():
 t=time(.29)
 n=filt(filt(rng.normal(size=len(t)),880,'highpass'),8800)
 a=(.73*tone(183,t)+.34*tone(322,t))*np.exp(-28*t)+n*np.exp(-21*t)
 return np.tanh(1.36*a)*env(t,.0007)
def hat(rate=62):
 t=time(.33)
 return norm(filt(rng.normal(size=len(t)),7500,'highpass')*np.exp(-rate*t)*env(t,.0004))
def rhodes(notes,dur,decay=4):
 t=time(dur);out=np.zeros(len(t))
 for i,n in enumerate(notes):
  f=440*2**((n-69)/12)
  phase=2*np.pi*f*(t+.00032*np.sin(t*19))+i*.42
  out+=(np.sin(phase+.79*np.sin(phase*2)*np.exp(-12*t))+.12*np.sin(phase*3.01))*np.exp(-decay*t)
 return norm(filt(out,3300)*env(t,.008,.055))
def make(recordings=None,render=None):
 k,s,h=kick(),snare(),hat()
 if recordings:
  a,b,c,d,rip,slap,grind=recordings
 else:
  a,b=scratch(.36),scratch(.27,True,195)
  c,d=scratch(.5,True,105),scratch(.46,False,124)
  rip,slap=paper(.32,49,4),paper(.18,14,34)
  grind=paper(.68,30,1)
 def cue(name,*events):
  mix=np.zeros(round(R*1.6))
  for event in events:add(mix,*event)
  n=np.flatnonzero(abs(mix)>.0005)[-1]+200
  mix=norm(np.tanh(mix[:n]*1.46))
  pcm=resample_poly(mix*.87,2,3)
  if render:render(name,pcm)
  else:sf.write(root/(name+'.wav'),pcm,32000)
 cue('open',(0,slap,.46),(0,a,.52),(.035,k,.58))
 cue('flip',(0,b[:5400]*env(time(.1125)),.57),(0,h,.36))
 cue('lock',(0,k,.65),(0,s,.47),(0,slap,.5),(.01,rhodes([50,57,60,65,69],.46,7),.41))
 cue('peek',(0,rip,.46),(.016,c,.64),(.1,rhodes([69,76],.34,8),.19))
 cue('hide',(0,d[::-1],.57),(.16,slap,.4),(.17,k,.55))
 cue('pull',(0,rip[::-1],.56),(0,b[::-1],.62),(.194,s,.38))
 cue('stamp',(0,slap,.54),(0,k,.59),(.032,rhodes([57,60,65,72],.5),.38))
 cue('back',(0,a,.82),(0,hat(),.16))
 cue('forth',(0,b,.72),(.015,h,.22))
 cue('ring',(0,slap,.35),(0,rhodes([74,81],.58,6),.54),(.16,rhodes([77,84],.46,8),.36),(.01,c[:6500]*env(np.arange(6500)/R),.31))
 cue('mute',(0,b[::-1],.48),(0,k,.52),(.02,slap,.57))
 cue('shred',(0,k,.69),(0,s,.29),(.05,rip,.36),(.12,grind,.38),(.075,c,.65),(.53,b,.45))
 cue('wind',(0,d[::-1],.47),(.035,grind[::-1],.3),(.19,a,.43),(.46,b[::-1],.48))
 cue('tick',(0,slap[:2400]*env(time(.05),.0005,.014),.65),(0,h[:2400]*env(time(.05)),.5))
 if render:
  # Side B. Match the transients to the physical part that moves.
  def cut(x,seconds):
   t=time(seconds)
   return x[:len(t)]*env(t,.001,.021)
  cue('carbon',(0,rip,.56),(.04,cut(b[::-1],.17),.47),(.18,slap,.68),(.197,s,.38))
  cue('saveVoice',(0,slap,.53),(.022,cut(a,.13),.26),(.05,rhodes([62,69,72],.32,10),.51))
  cue('lift',(0,slap,.48),(.025,cut(a[::-1],.19),.51),(.012,cut(k,.19),.38))
  cue('slot',(0,cut(b,.086),.46),(0,cut(h,.08),.54))
  cue('drop',(0,slap,.57),(0,k,.63),(.016,cut(s,.19),.28))
  cue('swipe',(0,cut(d,.19),.52),(.101,cut(slap,.085),.53))
  cue('shutter',(0,cut(slap,.085),.59),(.074,cut(rip,.097),.48),(.085,k,.38),(.11,rhodes([57,64,72],.33,8),.38))
  cue('star',(0,cut(slap,.061),.35),(0,cut(b,.075),.25),(.015,rhodes([74,81],.37,9),.72))
  cue('dim',(0,slap,.56),(.042,d[::-1],.41),(.08,k,.44),(.19,rhodes([45,53,60],.58,6),.49))
  cue('wake',(0,slap,.52),(.03,a,.45),(.06,rhodes([57,65,72],.42,8),.56),(.17,rhodes([76,81],.32,9),.4))
  # Extended 13-17 pure-MIT UI cues (synthesized cleanly after 01-12 so existing cue hashes stay identical)
  t_ping=time(.28)
  ping=norm(tone(1560,t_ping)*np.exp(-13*t_ping)+.38*tone(3120,t_ping)*np.exp(-22*t_ping))*env(t_ping,.002,.03)
  cue('radarPing',(0,cut(slap,.05),.36),(.01,ping,.58))
  cue('radarClear',(0,cut(b[::-1],.14),.52),(.05,cut(rip[::-1],.16),.45),(.09,s,.3))
  cue('beanUp',(0,cut(slap,.055),.42),(.008,rhodes([64,71],.22,12),.62))
  cue('beanDown',(0,cut(k,.14),.45),(.012,rhodes([57,62],.22,12),.54))
  t_poof=time(.32)
  poof=norm(filt(rng.normal(size=len(t_poof)),2400)*np.exp(-9*t_poof))*env(t_poof,.004,.04)
  cue('capsuleDrop',(0,cut(a,.16),.42),(.06,poof,.64),(.08,k,.55),(.11,rhodes([60,64,67,72],.38,8),.45))
  cue('capsuleEject',(0,cut(b[::-1],.18),.48),(.05,cut(slap,.07),.56),(.08,cut(h,.1),.35))
  cue('formShift',(0,cut(slap,.06),.45),(.018,cut(d,.13),.42),(.03,rhodes([57,64,69],.26,10),.5))
  cue('wishTick',(0,cut(slap,.045),.35),(.006,rhodes([67,74],.24,11),.66))
  t_roar=time(.55)
  roar=norm(np.tanh(1.8*(tone(92,t_roar)+.55*tone(138,t_roar)+.3*tone(184,t_roar)))*np.exp(-3.6*t_roar))*env(t_roar,.015,.08)
  cue('wishGrant',(0,k,.72),(.02,roar,.58),(.04,rhodes([50,57,62,69,74],.62,4.5),.52),(.09,s,.38))
  cue('wishCancel',(0,cut(d[::-1],.16),.46),(.03,cut(slap,.07),.42))
  # Extended 18-25 pure-MIT UI cues
  t_sc=time(.12)
  sc=norm(tone(1820+440*t_sc/t_sc[-1],t_sc)*np.exp(-16*t_sc))*env(t_sc,.001,.02)
  cue('scouterBeep',(0,sc,.52),(.01,cut(slap,.035),.28))
  t_ov=time(.44)
  ov=norm((tone(660,t_ov)+.5*tone(990,t_ov)+.35*tone(1320,t_ov))*np.exp(-5*t_ov))*env(t_ov,.004,.05)
  cue('overNine',(0,k,.66),(.015,ov,.62),(.05,rhodes([62,69,74,81],.46,5.5),.48),(.08,s,.34))
  t_sw=time(.24)
  sw_tone=norm(tone(2400-1400*t_sw/t_sw[-1],t_sw)*np.exp(-12*t_sw)+.45*filt(rng.normal(size=len(t_sw)),4200)*np.exp(-15*t_sw))*env(t_sw,.001,.025)
  cue('swordSlash',(0,sw_tone,.68),(.02,cut(rip,.14),.48),(.04,cut(h,.1),.35))
  cue('swordSheathe',(0,cut(slap,.065),.54),(.025,cut(b[::-1],.11),.44),(.06,rhodes([64,71],.18,12),.32))
  t_km=time(.38)
  km=norm(filt(rng.normal(size=len(t_km)),3600)*np.exp(-6.5*t_km)+.4*tone(520+680*t_km/t_km[-1],t_km)*np.exp(-7*t_km))*env(t_km,.006,.05)
  cue('kameFire',(0,k,.65),(.02,km,.62),(.07,rhodes([60,67,72],.38,7),.45))
  cue('kameDismiss',(0,cut(b[::-1],.12),.48),(.03,cut(slap,.05),.44))
  cue('staffTap',(0,cut(slap,.035),.3),(.004,rhodes([76,83],.2,14),.62))
  cue('vaultOpen',(0,cut(slap,.05),.38),(.01,rhodes([64,71,76,83],.52,5.5),.64),(.14,h,.26))
  cue('vaultReject',(0,cut(k,.11),.55),(.09,cut(k,.11),.5),(.01,rhodes([48,49],.18,12),.46))
  t_wp=time(.16)
  wp=norm(tone(1180+920*np.sin(np.pi*t_wp/t_wp[-1]),t_wp)*np.exp(-13*t_wp))*env(t_wp,.001,.02)
  cue('warpBlip',(0,wp,.56),(.015,cut(h,.06),.35))
  cue('warpDone',(0,wp,.42),(.03,rhodes([62,69,74,81],.45,6.5),.62),(.04,k,.52))
  cue('fusionBoom',(0,cut(slap,.07),.6),(.01,k,.75),(.025,s,.48),(.05,rhodes([57,64,69,76],.5,5),.55))
  cue('clockTick',(0,cut(slap,.028),.44),(.002,cut(h,.035),.52))
  t_gn=time(.65)
  gn=norm((tone(330,t_gn)+.55*tone(495,t_gn)+.35*tone(880,t_gn))*np.exp(-3.4*t_gn))*env(t_gn,.002,.08)
  cue('ringGong',(0,k,.52),(.01,gn,.76))
  cue('auraCharge',(0,cut(a,.15),.38),(.03,rhodes([60,67,74,79],.44,6),.58))
  # Extended 26-35 pure-MIT UI cues
  cue('planFlip',(0,cut(a,.16),.45),(.04,rhodes([64,71,76],.3,10),.55))
  cue('planSelect',(0,k,.62),(.01,rhodes([60,67,72,79],.46,5.5),.62),(.08,s,.32))
  t_ts=time(.24)
  ts=norm((tone(2200,t_ts)*np.exp(-15*t_ts)+.6*tone(3320,t_ts)*np.exp(-19*t_ts)+.4*filt(rng.normal(size=len(t_ts)),5000)*np.exp(-12*t_ts)))*env(t_ts,.001,.025)
  cue('timeSkip',(0,ts,.66),(.03,cut(h,.08),.4))
  cue('beamHum',(0,cut(slap,.04),.34),(.006,tone(840,time(.09))*np.exp(-16*time(.09)),.46))
  cue('beamClash',(0,k,.64),(.02,rhodes([55,62,67,74],.34,8),.56))
  t_ht=time(.34)
  ht_hiss=norm(filt(filt(rng.normal(size=len(t_ht)),1200,'highpass'),5200)*np.exp(-7*t_ht))*env(t_ht,.008,.06)
  cue('hatchOpen',(0,ht_hiss,.58),(.03,k,.68),(.12,rhodes([57,64,71],.35,8),.42))
  cue('hatchShut',(0,cut(slap,.06),.5),(.02,k,.72),(.04,cut(d[::-1],.14),.45))
  cue('kaiBlip',(0,cut(slap,.03),.32),(.005,rhodes([79,86],.16,15),.58))
  cue('kaiRun',(0,cut(slap,.05),.4),(.01,rhodes([62,69,74,81],.45,6),.6),(.06,k,.48))
  t_nm=time(.28)
  nm=norm(filt(rng.normal(size=len(t_nm)),1900)*np.sin(np.pi*t_nm/t_nm[-1]))*env(t_nm,.01,.04)
  cue('nimbusWhoosh',(0,nm,.54),(.05,rhodes([69,76],.24,11),.38))
  cue('roseCharge',(0,cut(a,.15),.45),(.02,rhodes([59,66,73],.28,9),.58))
  cue('roseFull',(0,k,.74),(.02,rhodes([52,59,64,71,76],.58,4.8),.62),(.07,s,.38))
  cue('healBloom',(0,cut(slap,.04),.3),(.01,rhodes([67,74,79,86],.46,6.5),.64))
  cue('healSend',(0,rhodes([72,79,84],.38,8),.6),(.02,cut(h,.06),.35))
  cue('chronoDial',(0,cut(slap,.035),.52),(.005,cut(h,.045),.42))
  cue('warpBook',(0,k,.55),(.02,nm,.42),(.05,rhodes([60,67,71,76],.48,6),.6))
  cue('beltTrumpet',(0,k,.6),(.02,rhodes([60,64,67,72],.48,6),.68),(.08,s,.36))
  cue('beltDismiss',(0,cut(b[::-1],.11),.46),(.02,cut(slap,.05),.42))
  # Extended 36-45 physical zine & hardware UI cues
  cue('dialTick',(0,cut(slap,.032),.42),(.004,cut(h,.04),.48))
  cue('dialMax',(0,k,.68),(.01,rhodes([62,69,74,81,86],.55,5),.64),(.06,s,.35))
  cue('riftWipe',(0,cut(a,.16),.46),(.03,rhodes([64,71,76],.26,10),.52))
  cue('drawerSlide',(0,cut(rip,.18),.52),(.04,cut(d,.16),.44),(.1,rhodes([57,64],.2,11),.4))
  cue('drawerShut',(0,cut(rip[::-1],.15),.48),(.04,k,.55),(.06,cut(slap,.06),.5))
  cue('needleSweep',(0,cut(slap,.04),.34),(.008,tone(680,time(.12))*np.exp(-14*time(.12)),.42))
  cue('cardexFlip',(0,cut(slap,.055),.56),(.015,rhodes([67,74],.2,12),.48))
  cue('scratchGrind',(0,cut(grind,.14),.45),(.02,cut(c,.12),.42))
  cue('scratchPop',(0,k,.62),(.015,cut(slap,.06),.52),(.03,rhodes([60,67,72,79],.48,6),.6))
  cue('popoverIn',(0,cut(slap,.05),.48),(.01,rhodes([72,79],.22,12),.56))
  cue('cardFlip',(0,cut(a[::-1],.15),.48),(.03,cut(slap,.07),.56),(.05,rhodes([59,66,71],.34,7.5),.54))
  cue('tapeClick',(0,cut(slap,.045),.58),(.01,cut(k,.1),.52))
  cue('moodUp',(0,cut(slap,.045),.4),(.008,rhodes([64,71,76],.25,11),.58))
  cue('legendBlast',(0,k,.74),(.02,roar,.52),(.04,rhodes([55,62,67,74,79],.6,4.6),.66),(.09,s,.4))
  # Extended 46-55 ultra interactive website component cues
  cue('tableSort',(0,cut(slap,.036),.52),(.008,cut(h,.045),.42),(.016,rhodes([67,74],.18,12),.45))
  cue('rowPick',(0,cut(slap,.04),.45),(.01,rhodes([62,69,74],.24,11),.55))
  cue('skelShimmer',(0,cut(a,.12),.34),(.02,rhodes([72,79],.18,14),.38))
  cue('skelHydrate',(0,k,.66),(.02,cut(slap,.06),.52),(.03,rhodes([60,64,67,72,79],.46,5.8),.66))
  cue('keyThock',(0,cut(slap,.03),.65),(.006,cut(k,.075),.48),(.012,cut(h,.035),.42))
  cue('comboBoom',(0,k,.76),(.025,s,.46),(.04,rhodes([55,62,67,74,83],.58,4.8),.68))
  cue('shuttleMove',(0,cut(rip,.14),.48),(.03,cut(slap,.055),.54),(.04,rhodes([64,71],.22,11),.46))
  cue('menuPop',(0,cut(slap,.042),.52),(.01,rhodes([74,81],.18,13),.52))
  cue('paneSlide',(0,cut(slap,.03),.36),(.005,cut(h,.038),.38))
  cue('treeToggle',(0,cut(slap,.035),.48),(.01,cut(b,.07),.4))
  cue('spotlightHop',(0,wp,.46),(.02,rhodes([71,78,83],.28,10),.56))
  cue('tourFinish',(0,k,.72),(.02,rhodes([60,67,72,79,84],.64,4.4),.68),(.07,s,.38))
  cue('pollStamp',(0,k,.66),(.012,cut(slap,.06),.64),(.03,rhodes([57,64,69],.32,8),.52))
  cue('mentionPing',(0,sc,.44),(.015,rhodes([69,76,81],.24,11),.58))
  # Extended 56-65 ultra transformation UI cues
  cue('promptSend',(0,cut(slap,.045),.48),(.015,rhodes([62,69,74,81],.42,6),.6),(.04,cut(h,.08),.35))
  cue('modeSwitch',(0,cut(slap,.032),.44),(.006,rhodes([67,74],.18,12),.48))
  cue('beamScrub',(0,cut(a,.12),.38),(.01,tone(760,time(.09))*np.exp(-15*time(.09)),.46))
  cue('beamExplosion',(0,k,.78),(.02,roar,.56),(.04,rhodes([57,64,69,76,81],.62,4.4),.68),(.08,s,.42))
  cue('payChime',(0,cut(slap,.04),.36),(.01,rhodes([69,76,81,88],.44,6.5),.64))
  cue('promoApply',(0,cut(slap,.05),.44),(.012,rhodes([64,71,76],.26,10),.56))
  cue('inboxRead',(0,cut(slap,.035),.42),(.008,cut(h,.05),.42))
  cue('inboxZero',(0,k,.58),(.02,rhodes([60,64,67,72,79],.54,5.2),.68))
  cue('crumbStep',(0,wp,.42),(.01,cut(slap,.04),.46),(.02,rhodes([69,76],.22,12),.5))
  cue('patchApply',(0,k,.64),(.015,cut(rip,.14),.48),(.04,rhodes([59,66,71,78],.46,5.8),.62))
  cue('checkTick',(0,cut(slap,.038),.48),(.006,rhodes([71,78],.18,13),.52))
  cue('allClear',(0,k,.72),(.02,s,.38),(.04,rhodes([55,62,67,74,83],.58,4.6),.68))
  cue('nodeZap',(0,sc,.5),(.01,cut(slap,.03),.38))
  cue('eqSlide',(0,cut(slap,.028),.36),(.004,cut(h,.035),.4))
  cue('capsuleCrack',(0,cut(rip,.18),.58),(.02,k,.66),(.05,cut(c,.14),.46))
  cue('capsuleBurst',(0,k,.76),(.015,poof,.64),(.04,rhodes([62,69,74,81,86],.64,4.4),.7),(.09,s,.4))
  # Extended 66-80 file CRUD & site chrome UI cues
  cue('fileForge',(0,cut(slap,.045),.48),(.01,rhodes([60,67,72,79],.42,6.2),.62))
  cue('hakaiBlast',(0,k,.76),(.015,roar,.56),(.035,rhodes([48,55,60],.48,5),.58),(.08,s,.4))
  cue('trashRestore',(0,cut(a[::-1],.14),.46),(.02,rhodes([67,74,79],.38,7),.58))
  cue('renameSave',(0,cut(slap,.04),.44),(.01,rhodes([64,71,76],.26,10),.56))
  cue('cloneSnap',(0,cut(rip,.14),.5),(.02,cut(slap,.05),.54),(.04,rhodes([69,76],.24,11),.52))
  cue('lockTurn',(0,cut(slap,.036),.52),(.01,rhodes([72,79,84],.3,9),.56))
  cue('navSnap',(0,cut(slap,.035),.46),(.01,cut(h,.045),.42))
  cue('footerSub',(0,wp,.44),(.02,rhodes([64,71,76,83],.52,5.6),.64))
  cue('heroShift',(0,cut(a,.15),.45),(.02,rhodes([60,67,74],.34,8.5),.54))
  cue('megaDrop',(0,cut(rip,.15),.48),(.025,rhodes([62,69,74],.28,9.5),.5))
  cue('railSlide',(0,cut(d,.16),.46),(.02,cut(slap,.045),.48))
  cue('batchDone',(0,k,.68),(.02,rhodes([60,64,67,72,79],.54,5.2),.66))
  cue('jsonSave',(0,cut(slap,.04),.44),(.01,rhodes([67,74,79,86],.38,7),.58))
  cue('stackPop',(0,cut(slap,.045),.52),(.008,rhodes([71,78],.22,12),.5))
  cue('statusSync',(0,sc,.42),(.015,rhodes([69,76],.22,12),.5))
  cue('portalWarp',(0,k,.7),(.015,wp,.56),(.04,rhodes([60,67,72,79,84],.62,4.5),.68))
  # Extended 81-100 next-gen website UI cues
  cue('kanbanMove',(0,cut(slap,.042),.52),(.01,rhodes([67,74],.24,11),.58))
  cue('chartHover',(0,cut(slap,.024),.3),(.004,tone(1320,time(.07))*np.exp(-20*time(.07)),.44))
  cue('qrPulse',(0,sc,.48),(.015,rhodes([72,79,84],.34,9),.6))
  cue('facetTick',(0,cut(slap,.03),.46),(.006,cut(h,.045),.42))
  cue('cardSpin',(0,cut(d,.14),.46),(.025,rhodes([64,71,79],.32,8),.58))
  cue('apiFire',(0,sc,.45),(.012,k,.52),(.03,rhodes([69,76,81,88],.44,6.5),.62))
  cue('bentoSnap',(0,cut(slap,.038),.48),(.01,k,.52),(.02,rhodes([62,69,74],.28,9),.54))
  cue('streakLit',(0,cut(slap,.036),.42),(.01,rhodes([64,71,76,83],.36,7),.6))
  t_cr=time(.06)
  cue('lapClick',(0,cut(slap,.026),.5),(.003,norm(tone(2640,t_cr)*np.exp(-26*t_cr)),.46))
  cue('localeFlip',(0,cut(a,.12),.38),(.02,rhodes([67,71,74,79],.36,7.5),.58))
  cue('termExec',(0,k,.62),(.02,s,.38),(.04,rhodes([60,67,72,79],.42,6),.6))
  cue('wavePlay',(0,k,.58),(.015,rhodes([55,62,67,74],.46,6),.62))
  cue('privacySeal',(0,k,.64),(.02,cut(slap,.05),.54),(.035,rhodes([50,57,62,69],.44,6),.58))
  cue('padKick',(0,k,.82),(.01,cut(slap,.035),.42))
  cue('padSynth',(0,cut(slap,.03),.36),(.008,rhodes([62,69,74,77,81],.38,7),.66))
  cue('zenkaiMax',(0,k,.78),(.02,roar,.58),(.04,rhodes([50,57,62,69,74,81,86],.72,3.8),.72),(.09,s,.42))
  return
 # 90 BPM, a staggered snare and alternating off-beat hats.
 beat=60/90
 song=np.zeros((round(16*beat*R),2))
 def put(bt,sig,g,pan=0):
  i=round(bt*beat*R)
  s=sig[:,None]*g*np.sqrt([1-pan,1+pan])
  n=min(len(song)-i,len(s));song[i:i+n]+=s[:n]
  if n<len(s):song[:len(s)-n]+=s[n:]
 for bar,(rootnote,chord) in enumerate([(38,[53,57,60,64,69]),(43,[53,57,59,64,67]),(36,[52,55,59,62,67]),(33,[52,55,58,61,65])]):
  base=bar*4
  for at,vol in [(0,.86),(.82,.35),(1.55,.75),(2.04,.57),(2.79,.69),(3.58,.40)]:
   if at==.82 and bar%2==0:continue
   put(base+at,k,vol)
  for at in (1.018,3.014):
   put(base+at,s,.53);put(base+at+.008,slap,.35,.07)
  put(base+2.34,s,.12,-.13)
  for j in range(16):
   if j%2 and j%5!=0:continue
   put(base+j/4+(.045 if j%2 else 0)+rng.uniform(.001,.01),hat(22 if j==14 else 75),[.16,.059,.22,.08][j%4],(.14 if j%4 else -.21))
  for at,dur,amp in [(0,.48,.48),(.83,.23,.24),(1.55,.42,.39),(2.77,.34,.4),(3.56,.22,.22)]:
   sample=rhodes(chord,dur,3.8)
   put(base+at,sample,amp,-.1);put(base+at+.019,sample,.15,.55)
   put(base+at+.074,sample,.07,.4)
  for at,offset,dur in [(0,0,.45),(1.55,0,.29),(2.05,7,.26),(2.79,12,.28),(3.57,7,.23)]:
   t=time(dur);f=440*2**((rootnote+offset-69)/12)
   bass=np.tanh(1.28*(tone(f,t)+.32*tone(2*f,t)+.11*tone(3*f,t)))*env(t,.012,.09)*np.exp(-1.7*t)
   put(base+at,bass,.38)
  if bar in (1,3):
   for j,n in enumerate([76,74,69,65] if bar==1 else [69,67,64,61]):
    put(base+[.52,1.32,2.55,3.29][j],rhodes([n,n-12],.26,5.2),.16,.19)
 song=np.tanh(1.35*song)*.84
 sf.write(root/'beat.wav',song,R)
if __name__=='__main__':
 if '--json' in sys.argv:
  cues={}
  def render(name,pcm):
   data=np.clip(np.floor(pcm*32768),-32768,32767).astype('<i2')
   cues[name]=base64.b64encode(data).decode('ascii')
  make(render=render)
  print(json.dumps(cues))
 else:
  make()

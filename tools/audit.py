import sys,subprocess,json,hashlib,struct
from build import base,out,unpack
from pathlib import Path
def probe(path):
 d=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_packets','-show_entries','stream=codec_name,width,height,nb_frames,duration,avg_frame_rate,sample_rate:packet=stream_index,pts,dts,size,pos,duration','-of','json',str(path)]))
 v,a=d['streams']
 assert (v['width'],v['height'],v['avg_frame_rate'],v['nb_frames'])==(1920,1080,'60/1','900')
 assert v['codec_name']=='h264' and a['codec_name']=='aac'
 assert v['duration']==a['duration']=='15.000000'
 packets=[s for s in d['packets'] if s['stream_index']==0]
 assert sorted(s['pts'] for s in packets)==list(range(0,900*256,256))
 h=hashlib.sha256()
 with open(path,'rb') as f:
  for s in d['packets']:
   if s['stream_index']==1:
    f.seek(int(s['pos']));h.update(struct.pack('>ii',s['pts'],s['duration']));h.update(f.read(int(s['size'])))
 return h.hexdigest()
if __name__=='__main__':
 if len(sys.argv)<2: raise SystemExit('Usage: python tools/audit.py exported.mp4 [more.mp4 ...]')
 src=out/'audit-source.mp4'
 unpack(base/'index.html',src)
 a=probe(src)
 print('source AAC data and timing',a)
 for name in sys.argv[1:]:
  assert probe(name)==a
  subprocess.run(['ffmpeg','-v','error','-xerror','-i',name,'-f','null','-'],check=True)
  print(name,'decode and timestamps OK, AAC identical')


import base64,json,subprocess,struct
from pathlib import Path
import argparse
import re

base = Path(__file__).resolve().parents[1]
root = base / 'src'
out = base / 'build'
src = out / 'film.mp4'
target = out / 'index.html'

def unpack(page, dest):
 """Recover the embedded video without downloading additional assets."""
 pattern = re.compile(rb'<script type="application/octet-stream">([A-Za-z0-9+/=]+)</script>')
 dest.parent.mkdir(exist_ok=True,parents=True)
 with page.open('rb') as handle, dest.open('wb') as stream:
  for line in handle:
   for chunk in pattern.finditer(line):
    stream.write(base64.b64decode(chunk[1],validate=True))
  if not stream.tell():
   raise ValueError('Missing video chunks in index.html')

def master():
 subprocess.run(['ffmpeg','-v','error','-y','-i',str(out/'silent.mp4'),'-i',str(out/'nocturne.wav'),
  '-map','0:v:0','-map','1:a:0','-map_metadata','-1','-c:v','copy','-c:a','aac','-b:a','320k','-ar','48000',
  '-video_track_timescale','15360','-movie_timescale','384000','-movflags','+faststart',str(src)],check=True)

def compact():
 video=out/'compact.mp4'
 subprocess.run(['ffmpeg','-v','error','-y','-i',str(src),'-map','0:v:0','-map','0:a:0','-map_metadata','-1',
  '-c:v','libx264','-pix_fmt','yuv420p','-threads','5','-preset','slow','-crf','20','-maxrate','8900k',
  '-bufsize','14000k','-g','120','-profile:v','high','-level:v','4.2','-c:a','copy',
  '-video_track_timescale','15360','-movie_timescale','384000','-movflags','+faststart',str(video)],check=True)
 return video

def packets():
 p=subprocess.check_output(['ffprobe','-v','error','-show_entries','packet=stream_index,pts,dts,duration,pos,size,flags','-of','json',str(src)])
 return json.loads(p)['packets']
def box(b,typ,offset=0,ix=0):
 while offset+8<=len(b):
  n,t=struct.unpack_from('>I4s',b,offset)
  assert n>=8
  if t.decode('ascii')==typ:
   if ix==0:return b[offset:offset+n]
   ix-=1
  offset+=n
 raise ValueError(typ)
def at(b,*path):
 for tag in path:b=box(b,tag,8)
 return b
def b64(b):return base64.b64encode(b).decode('ascii')
def index():
 with src.open('rb') as fp:
  data=fp.read(1048576)
 moov=box(data,'moov'); V=box(moov,'trak',8); A=box(moov,'trak',8,1)
 vt=at(V,'mdia','minf','stbl'); au=at(A,'mdia','minf','stbl')
 avc=box(at(vt,'stsd'),'avc1',16)
 trackparts=dict(ftyp=box(data,'ftyp'),mvhd=at(moov,'mvhd'),hdlr=at(V,'mdia','hdlr'),vmhd=at(V,'mdia','minf','vmhd'),dinf=at(V,'mdia','minf','dinf'),tkhd=at(V,'tkhd'),mdhd=at(V,'mdia','mdhd'),avc1=avc[8:86],avcC=box(avc,'avcC',86)[8:],atkhd=at(A,'tkhd'),aedit=at(A,'edts'),amdhd=at(A,'mdia','mdhd'),ahdlr=at(A,'mdia','hdlr'),smhd=at(A,'mdia','minf','smhd'),astsd=at(au,'stsd'),astts=at(au,'stts'),astsz=at(au,'stsz'))
 assert struct.unpack_from('>I',trackparts['mdhd'],20)[0]==15360
 assert struct.unpack_from('>I',trackparts['mvhd'],20)[0]==384000
 p=packets()
 video=[[int(s['pos']),int(s['size']),int(s['pts'])//256,int('K' in s['flags'])] for s in p if s['stream_index']==0]
 audio=[[int(s['pos']),int(s['size'])] for s in p if s['stream_index']==1]
 assert sorted(s[2] for s in video)==list(range(900))
 return dict(video=video,audio=audio,atoms={k:b64(v) for k,v in trackparts.items()})
def build():
 html=(root/'studio.html').read_text(encoding='utf-8-sig')
 for f in ['style.css','app.js','movie.js','letter.js']:
  html=html.replace('@@'+f+'@@',(root/f).read_text(encoding='utf-8-sig'))
 html=html.replace('@@META@@',json.dumps(index(),separators=(',',':')))
 poster=subprocess.check_output(['ffmpeg','-v','error','-ss','13.35','-i',str(src),'-frames:v','1','-q:v','2','-f','image2pipe','-vcodec','mjpeg','-'])
 html=html.replace('@@POSTER@@',b64(poster))
 copyright_text=(base/'LICENSE').read_text(encoding='utf-8-sig')
 html=html.replace('<!doctype html>', '<!doctype html>\n<!-- Winter Nocturne v1.0.0 | 灵犀\n'+copyright_text+'\n-->')
 head,tail=html.split('@@MOVIE@@')
 with target.open('wb') as fout, src.open('rb') as stream:
  fout.write(head.encode())
  # Free base64 as the HTML parser progresses. No network or external directories.
  while chunk:=stream.read(768*1024):
   fout.write(b'<script type="application/octet-stream">'+base64.b64encode(chunk)+b'</script><script>ingest(document.currentScript)</script>\n')
  fout.write(tail.encode())
 print(target,target.stat().st_size)
if __name__=='__main__':
 parser=argparse.ArgumentParser(description='Build Winter Nocturne as an offline HTML page')
 source=parser.add_mutually_exclusive_group()
 source.add_argument('--master',action='store_true',help='Mux build/silent.mp4 and build/nocturne.wav')
 source.add_argument('--video',type=Path,help='Use an existing master created by this project')
 parser.add_argument('--compact',action='store_true',help='Encode a smaller copy for repository previews')
 args=parser.parse_args()
 out.mkdir(parents=True,exist_ok=True)
 if args.master:
  master()
 elif args.video:
  src=args.video.resolve()
 else:
  src=out/'embedded.mp4'
  unpack(base/'index.html',src)
 if args.compact:
  if src.resolve()==(out/'compact.mp4').resolve():
   raise ValueError('Cannot overwrite input with compact output')
  src=compact()
 if src.resolve()==target.resolve():raise ValueError('Cannot overwrite video with HTML')
 build()

import subprocess as s, json, os
lib=os.path.abspath('usr/lib/x86_64-linux-gnu')
for i,(who,words) in enumerate(json.load(open('../src/lines.json'))):
 v='id+f3' if who=='Ibu Suri' else 'id+m3' if who=='Nara' else 'id+whisperf'
 s.run(['usr/bin/espeak-ng','--path='+lib,'-v',v,'-s','142','-w','line.wav',words],env=dict(os.environ,LD_LIBRARY_PATH=lib),check=True)
 s.run(['ffmpeg','-loglevel','error','-y','-i','line.wav','-af','lowpass=f=5200,volume=0.81','-b:a','48k',str(i)+'.mp3'],check=True)

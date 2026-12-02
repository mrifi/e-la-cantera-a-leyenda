cd /home/claude/fut2 && python3 - <<'PY'
import re,base64,os,json
s=open('index.src.html').read().replace('/*__CSS__*/',open('/home/claude/fut/base.css').read())
logic=open('logic.js').read()
full=s.replace('/*__LOGIC__*/',logic)
open('site/index.html','w').write(full)
imgs={f[:-5]:'data:image/webp;base64,'+base64.b64encode(open('site/img/'+f,'rb').read()).decode() for f in sorted(os.listdir('site/img'))}
st=re.sub(r'src="img/(\w+)\.webp"',r'data-i="\1"',full)
st=st.replace('</head>','<script>window.__IMG='+json.dumps(imgs)+'</script>\n</head>',1)
st=st.replace('<script>\n/* ===== De la Cantera','<script>document.querySelectorAll("[data-i]").forEach(e=>e.src=window.__IMG[e.dataset.i])</script>\n<script>\n/* ===== De la Cantera',1)
open('site/de-la-cantera-a-leyenda.html','w').write(st)
for i,m in enumerate(re.findall(r'<script>(.*?)</script>',full,re.S)):open(f'/tmp/g{i}.js','w').write(m)
print('standalone KB',len(st)//1024,'| img refs left:',sorted(set(re.findall(r'"img/\w+',st))))
PY
node --check /tmp/g0.js && node --check /tmp/g1.js && echo BUILD_OK

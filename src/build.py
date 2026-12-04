import re
d=open('/home/claude/skypiedia/src/data.js').read()
css=open('/home/claude/skypiedia/src/style.css').read()
js=''.join(open('/home/claude/skypiedia/src/app%s.js'%i).read()+'\n' for i in ('1','2','3','3b','4'))
import time
STAMP=time.strftime('%b %d %H:%M UTC',time.gmtime())
html='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#ffffff"><meta name="referrer" content="no-referrer"><meta http-equiv="Cache-Control" content="no-cache">
<title>Skypiedia</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>%s</style></head><body><div id="app"></div>
<script>window.BUILD='%s';</script>
<script>%s</script>
<script>%s</script></body></html>'''%(css,STAMP,d,js)

open('/home/claude/skypiedia/index.html','w').write(html);print(len(html)//1024,'KB')

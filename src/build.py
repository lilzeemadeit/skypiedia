import re
d=open('/home/claude/app/data.js').read()
css=open('/home/claude/app/style.css').read()
js=''.join(open('/home/claude/app/app%d.js'%i).read()+'\n' for i in (1,2,3,4))
html='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#ffffff"><meta name="referrer" content="no-referrer">
<title>Skypiedia</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>%s</style></head><body><div id="app"></div>
<script>%s</script>
<script>%s</script></body></html>'''%(css,d,js)
import os;os.makedirs('/home/claude/app/dist',exist_ok=True)
open('/home/claude/app/dist/index.html','w').write(html);print(len(html)//1024,'KB')

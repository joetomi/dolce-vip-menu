"""بعد أي تعديل على أصناف dist/v3/ramadan أو أسعارها شغّل هذا الملف:
يُنشئ api/_ramadan-menu.js، الأسماء والأسعار التي يعتمدها الخادم في رسالة الحجز"""
import html,json,os,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
h=open(R+'/dist/v3/ramadan/index.html',encoding='utf-8').read()
rows=re.findall(r'data-item="([^"]+)" data-name="([^"]+)"[^>]*?data-price="([\d.]+)"',h)
assert len(rows)==len(re.findall(r'data-item="',h))==len({r[0] for r in rows})
num=lambda p:int(p) if float(p).is_integer() else float(p)
open(R+'/api/_ramadan-menu.js','w',encoding='utf-8',newline='\n').write('// ملف مُنشأ من tools/build_ramadan.py، لا تعدّله بيدك\nexport const MENU = {\n'+''.join(f'  {json.dumps(k)}: [{json.dumps(html.unescape(n),ensure_ascii=False)}, {num(p)}],\n' for k,n,p in rows)+'};\n')
print(len(rows),'items')

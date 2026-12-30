"""رمضان: المصدر الوحيد هو dist/v3/ramadan-booking (بالحجز). بعد أي تعديل فيه شغّل هذا الملف، فيُنشئ:
1) dist/v3/ramadan-menu : نفس المنيو للعرض فقط (كيو آر داخل المطعم)
2) api/_ramadan-menu.js : أسماء الأصناف وأسعارها لرسالة الحجز"""
import html,json,os,re,shutil
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');A=R+'/dist/v3/ramadan-booking/';B=R+'/dist/v3/ramadan-menu/'
SKIP={'booking.js','booking.css','times.js','cart.js'}
os.makedirs(B,exist_ok=True)
for f in os.listdir(A):
    if f in SKIP:continue
    if f.endswith(('.css','.js')):open(B+f,'w',encoding='utf-8',newline='\n').write(open(A+f,encoding='utf-8').read().replace('/v3/ramadan-booking','/v3/ramadan-menu'))
    elif f!='index.html':shutil.copyfile(A+f,B+f)
h=open(A+'index.html',encoding='utf-8').read()
rows=re.findall(r'data-item="([^"]+)" data-name="([^"]+)"[^>]*?data-price="([\d.]+)"',h)
assert len(rows)==len(re.findall(r'data-item="',h))==len({r[0] for r in rows})
num=lambda p:int(p) if float(p).is_integer() else float(p)
open(R+'/api/_ramadan-menu.js','w',encoding='utf-8',newline='\n').write('// ملف مُنشأ من tools/build_ramadan.py، لا تعدّله بيدك\nexport const MENU = {\n'+''.join(f'  {json.dumps(k)}: [{json.dumps(html.unescape(n),ensure_ascii=False)}, {num(p)}],\n' for k,n,p in rows)+'};\n')
def cut(a,b):
    global h
    assert h.count(a)==1,a
    i=h.index(a);h=h[:i]+h[h.index(b,i)+len(b):]
cut('  <p class="book-how">','</p>\n')
cut('<button type="button" class="basket"','</button>');cut('<button type="button" class="nudge"','</button>')
cut('<dialog class="cart" aria-labelledby="cart-title"','</dialog>');cut('<dialog class="cart choose"','</dialog>');cut('<dialog class="cart book"','</dialog>')
cut('<!-- حجز طاولة','-->');cut('<p class="sr" role="status" id="cart-status">','</p>')
cut('<link rel="stylesheet" href="/v3/ramadan-booking/booking.css">','')
cut('<script src="/v3/ramadan-booking/cart.js" defer></script>','');cut('<script type="module" src="/v3/ramadan-booking/booking.js">','</script>')
h=re.sub(r'<button type="button" class="add".*?</button>','',h,flags=re.S)
assert not re.search('السلة|احجز|الحجز|data-book|class="add',h),re.findall('.{40}(?:السلة|الحجز).{20}',h)
h=h.replace('</head>','<style>.plate, .glasses figure, #g-additions .plate { cursor: default; } .plate:active .plate__photo img { transform: none; } .plate__buy { min-height: 44px; }</style></head>',1) if '</head>' in h else h.replace('<main class="page">','<style>.plate, .glasses figure, #g-additions .plate { cursor: default; } .plate:active .plate__photo img { transform: none; } .plate__buy { min-height: 44px; }</style><main class="page">',1)
open(B+'index.html','w',encoding='utf-8',newline='\n').write(h.replace('/v3/ramadan-booking','/v3/ramadan-menu'))
print(len(rows),'items')

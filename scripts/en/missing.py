"""Lista los textos sin traducir de las páginas dadas → scripts/en/todo.json (lista)."""
import re,sys,json
T=json.load(open('scripts/en/tr.json'))
ATTR=re.compile(r'\b(alt|title|aria-label|placeholder|content|data-text)="([^"]*)"');TEXT=re.compile(r'>([^<]+)<')
out=[]
for p in sys.argv[1:]:
    h=open(p).read();parts=re.split(r'(<script\b.*?</script>|<style\b.*?</style>)',h,flags=re.S)
    for i in range(0,len(parts),2):
        for m in TEXT.finditer(parts[i]):
            s=m.group(1).strip()
            if s and any(c.isalpha() for c in s) and s not in T and s not in out: out.append(s)
        for m in ATTR.finditer(parts[i]):
            k,v=m.groups()
            if k=='content' and len(v)<25: continue
            if any(c.isalpha() for c in v) and v not in T and v not in out: out.append(v)
    for sc in parts[1::2]:
        for v in re.findall(r'"(?:name|text|description)"\s*:\s*"([^"]{20,})"',sc):
            if v not in T and v not in out: out.append(v)
json.dump(out,open('scripts/en/todo.json','w'),ensure_ascii=False,indent=0)
print(len(out),sum(map(len,out)))

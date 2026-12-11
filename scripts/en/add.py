"""Añade traducciones: python3 scripts/en/add.py archivo.py (define D = {es: en})."""
import json,sys,runpy
T=json.load(open('scripts/en/tr.json'))
D=runpy.run_path(sys.argv[1])['D']
T.update(D);json.dump(T,open('scripts/en/tr.json','w'),ensure_ascii=False,indent=0)
print(len(D),'añadidas; total',len(T))

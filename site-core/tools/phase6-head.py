# Phase 6 YC-only HEAD dry run; reuse the previously tested exact-span transformer.
from pathlib import Path
from runpy import run_path

base=run_path(str(Path(__file__).with_name('phase5-head.py')),run_name='phase5_head_lib')
RUNTIME=base['RUNTIME']
CONFIGS={'YC':('www.ycgroup.co.kr','manifest.phase5.json',['yc-smartfactory','smart-factory-gyeongnam','smart-factory-jeonnam','yc-smartfactory-2027'])}
TARGET='manifest.phase6.json'
digest=base['digest']
def migrate(source,brand):
 return base['migrate'](source,brand,CONFIGS,TARGET)
if __name__=='__main__':
 base['main'](CONFIGS,TARGET)

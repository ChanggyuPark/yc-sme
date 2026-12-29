"""Offline synthetic cases only; never include actual Sixshop HEAD data."""
from pathlib import Path
import importlib.util, json, subprocess, sys, tempfile, unittest

TOOL=Path(__file__).resolve().parents[1]/'tools'/'phase5-head.py'
spec=importlib.util.spec_from_file_location('phase5_head',TOOL)
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
routes=json.loads((mod.RUNTIME/'manifest.phase5.json').read_text())
byid={r['id']:r for r in routes}
extra='<!-- 담당자가 작성한 코드 보존 -->\r\n<script>window.dataLayer=[];window.ENCY_AGENT_PARTNER_WEBHOOK="https://qa.invalid";</script>\r\n<style>.native{color:#135}</style>\r\n<script src="https://other.invalid/independent.js"></script>\r\n'
def pair(r):
 return '<link rel="stylesheet" href="'+r['styleUrl']+'?v=original">\r\n<script defer src="https://changgyupark.github.io/'+r['id']+'/'+r['js']+'?v=original"></script>'
def boot(m):
 return '<script defer src="https://changgyupark.github.io/yc-sme/site-core/runtime/bootstrap.js?v=original" data-yc-enable="pilot" data-yc-manifest="'+m+'" data-keep="yes"></script>'
def fixture(brand):
 _,previous,ids=mod.CONFIGS[brand]
 return extra+'\r\n'.join(pair(byid[i]) for i in ids)+'\r\n'+boot(previous)+'\r\n<!-- end -->'

class Migration(unittest.TestCase):
 def test_exact_changes(self):
  for brand,(_,previous,ids) in mod.CONFIGS.items():
   with self.subTest(brand=brand):
    source=fixture(brand);expected=source.replace(boot(previous),boot('manifest.phase5.json'))
    for id in ids:
     for tag in pair(byid[id]).split('\r\n'):expected=expected.replace(tag,'')
    output,changed,edits=mod.migrate(source,brand)
    self.assertEqual(output,expected);self.assertEqual(changed,ids);self.assertEqual(len(edits),2*len(ids)+1)
 def test_missing_duplicate_and_inline_script(self):
  for brand,(_,previous,ids) in mod.CONFIGS.items():
   src=fixture(brand);first=pair(byid[ids[0]]);css,js=first.split('\r\n')
   for bad in [src.replace(first,''),src+first,src.replace(css,''),src.replace(js,js.replace('</script>','unexpected()</script>'))]:
    with self.subTest(brand=brand):
     with self.assertRaises(ValueError):mod.migrate(bad,brand)
 def test_wrong_duplicate_and_missing_bootstrap(self):
  for brand,(_,previous,ids) in mod.CONFIGS.items():
   src=fixture(brand);b=boot(previous)
   for bad in [src.replace(b,''),src+b,src.replace(previous,'manifest.phase5.json'),src.replace('data-yc-enable="pilot"','data-yc-enable="off"'),src.replace('data-yc-enable="pilot"','data-yc-enable="off" data-yc-enable="pilot"')]:
    with self.assertRaises(ValueError):mod.migrate(bad,brand)
 def test_reject_stale_prior_pair_and_full_html(self):
  for brand,(host,previous,ids) in mod.CONFIGS.items():
   prev=json.loads((mod.RUNTIME/previous).read_text())
   old=next(r for r in prev if host in r['hosts'] and r['pilotEnabled'])
   for bad in [fixture(brand)+pair(old),'<html><head>'+fixture(brand)+'</head></html>']:
    with self.assertRaises(ValueError):mod.migrate(bad,brand)
 def test_cli_exact_backup_and_no_overwrite(self):
  for brand in mod.CONFIGS:
   with tempfile.TemporaryDirectory() as d:
    source,candidate,backup=(Path(d)/f for f in ('source.txt','candidate.txt','backup.txt'))
    src=fixture(brand).encode('utf-8');source.write_bytes(src)
    argv=[sys.executable,str(TOOL),brand,str(source),str(candidate),str(backup)]
    result=subprocess.run(argv,capture_output=True,text=True)
    self.assertEqual(result.returncode,0,result.stderr)
    self.assertEqual(source.read_bytes(),src);self.assertEqual(backup.read_bytes(),src)
    self.assertEqual(candidate.read_bytes(),mod.migrate(src.decode(),brand)[0].encode())
    self.assertNotEqual(subprocess.run(argv,capture_output=True).returncode,0)
    self.assertEqual(json.loads(result.stdout)['before_sha256'],mod.digest(src))
if __name__=='__main__':unittest.main(verbosity=2)

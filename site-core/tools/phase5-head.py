# Phase 5 HEAD candidate generator (offline, no network or production changes).
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import argparse, json, hashlib, re

RUNTIME=Path(__file__).resolve().parents[1]/'runtime'
CONFIGS={
 'YC':('www.ycgroup.co.kr','manifest.phase3.json',['yc-fusion']),
 'ENCY':('www.encycadcam.co.kr','manifest.phase4.json',['ency-Defense-Industry','fusion-claude-ency-edu']),
}
def require(condition,message):
 if not condition: raise ValueError(message)

boot_path='/yc-sme/site-core/runtime/bootstrap.js'
def gh_path(url):
 try:
  u=urlsplit(url or '')
  return u.path if u.scheme=='https' and u.netloc=='changgyupark.github.io' else None
 except ValueError:
  return None
def digest(b): return hashlib.sha256(b).hexdigest()
class Scanner(HTMLParser):
 def __init__(self,s):
  super().__init__(convert_charrefs=False)
  self.s=s;self.lines=[0]+[m.end() for m in re.finditer('\n',s)]
  self.items=[];self.pending=None
  self.feed(s);self.close()
  if self.pending is not None: raise ValueError('Incomplete external script')
 def source_pos(self):
  l,c=self.getpos();return self.lines[l-1]+c
 def handle_starttag(self,tag,attrs):
  a=dict(attrs); start=self.source_pos(); raw=self.get_starttag_text();end=start+len(raw)
  if (tag=='script' and a.get('src')) or (tag=='link' and a.get('href')):
   require(len(attrs)==len(a),'Duplicate external-tag attributes; inspect HEAD')
  if tag=='script' and a.get('src'):
   if self.pending:raise ValueError('Nested external script')
   self.pending=(start,end,a)
  elif tag=='link' and 'stylesheet' in (a.get('rel') or '').lower().split() and a.get('href'):
   self.items.append(('css',start,end,a))
 def handle_endtag(self,tag):
  if tag=='script' and self.pending:
   start,body,a=self.pending;endstart=self.source_pos()
   m=re.match(r'</script\s*>',self.s[endstart:],re.I)
   if not m:raise ValueError('Malformed external script closing tag')
   end=endstart+m.end()
   self.items.append(('js',start,end,a))
   self.pending=None
 def handle_startendtag(self,tag,attrs):
  if tag=='script' and dict(attrs).get('src'):raise ValueError('Self-closing external script')
  self.handle_starttag(tag,attrs)

def assetpath(item):
 kind,start,end,a=item
 return gh_path(a.get('src' if kind=='js' else 'href'))
def migrate(s,brand,configs=CONFIGS,target='manifest.phase5.json'):
 if brand not in configs: raise ValueError('Unsupported brand')
 host,previous,expected_new=configs[brand]
 if not s.strip() or re.search(r'<(?:html|head|body)(?:\s|>)',s,re.I):raise ValueError('Design-page HEAD field only')
 prior=json.loads((RUNTIME/previous).read_text())
 candidate=json.loads((RUNTIME/target).read_text())
 require(candidate[:len(prior)]==prior,'Prior manifest changed')
 active=[r for r in candidate if host in r['hosts'] and r['pilotEnabled']]
 oldids={r['id'] for r in prior if host in r['hosts'] and r['pilotEnabled']}
 scanner=Scanner(s)
 loaders=[item for item in scanner.items if item[0]=='js' and assetpath(item)==boot_path]
 require(len(loaders)==1,'Expected one boot loader')
 loader=loaders[0];_,start,end,a=loader
 require(a.get('data-yc-enable')=='pilot' and a.get('data-yc-manifest')==previous,'Unexpected loader')
 changes=[];records=[]
 for route in active:
  js='/'+route['id']+'/'+route['js']
  css=gh_path(route['styleUrl'])
  expected=0 if route['id'] in oldids else 1
  match={kind:[item for item in scanner.items if item[0]==kind and assetpath(item)==p] for kind,p in [('js',js),('css',css)]}
  require(all(len(m)==expected for m in match.values()),'Unexpected original pair '+route['id'])
  for kind in ('js','css'):
   for _,st,en,attrs in match[kind]:
    if kind=='js': require(not re.sub(r'^<script\b[^>]*>|</script\s*>$','',s[st:en],flags=re.I|re.S).strip(),'Inline content in managed external script')
    changes.append((st,en,'',route['id']+' '+kind))
  if expected:records.append(route['id'])
 require(records==expected_new,'Unexpected migration routes')
 boot=s[start:end]
 attr='data-yc-manifest="'+previous+'"'
 require(boot.count(attr)==1,'Validation failed: boot.count(attr)==1')
 offset=start+boot.index(attr)+len('data-yc-manifest="')
 changes.append((offset,offset+len(previous),target,'loader manifest'))
 # Remove only the exact managed tag spans; replace just the selector value.
 changes.sort()
 require(all(changes[i][1]<=changes[i+1][0] for i in range(len(changes)-1)),'Validation failed: all(changes[i][1]<=changes[i+1][0] for i in range(len(changes)-1))')
 pieces=[];cursor=0;post=0;undo=[]
 for st,en,repl,label in changes:
  unchanged=s[cursor:st]
  pieces.extend([unchanged,repl]);post+=len(unchanged)
  undo.append((post,post+len(repl),s[st:en]))
  post+=len(repl);cursor=en
 pieces.append(s[cursor:]);out=''.join(pieces)
 restored=out
 for st,en,original in reversed(undo):restored=restored[:st]+original+restored[en:]
 require(restored==s,'Rollback byte preservation')
 # Independent reparse: exact list and exact original source text for every non-managed external tag.
 o=Scanner(out)
 newload=[i for i in o.items if i[0]=='js' and assetpath(i)==boot_path]
 require(len(newload)==1 and newload[0][3].get('data-yc-manifest')==target,"Validation failed: len(newload)==1 and newload[0][3].get('data-yc-manifest')==target")
 remove_ranges={(st,en) for st,en,repl,label in changes if not repl}
 expected_tags=[s[i[1]:i[2]] for i in scanner.items if (i[1],i[2]) not in remove_ranges and i!=loader]
 actual_tags=[out[i[1]:i[2]] for i in o.items if i!=newload[0]]
 require(expected_tags==actual_tags,'Unrelated external tag changed')
 for route in active:
  require(not any(assetpath(i)==('/'+route['id']+'/'+route['js'] if i[0]=='js' else gh_path(route['styleUrl'])) for i in o.items),'Stale migrated asset')
 require(s.count('ENCY_AGENT_PARTNER_WEBHOOK')==out.count('ENCY_AGENT_PARTNER_WEBHOOK'),"Validation failed: s.count('ENCY_AGENT_PARTNER_WEBHOOK')==out.count('ENCY_AGENT_PARTNER_WEBHOOK')")
 return out,records,changes


def main(configs=CONFIGS,target='manifest.phase5.json'):
 parser=argparse.ArgumentParser(description='Prepare HEAD dry-run candidate and exact private rollback copy')
 parser.add_argument('brand',choices=configs)
 parser.add_argument('input',type=Path)
 parser.add_argument('output',type=Path)
 parser.add_argument('backup',type=Path)
 args=parser.parse_args()
 paths=[args.input.resolve(),args.output.resolve(),args.backup.resolve()]
 require(len(set(paths))==3 and not args.output.exists() and not args.backup.exists(),'Use distinct fresh paths')
 original=args.input.read_bytes()
 head,routes,changes=migrate(original.decode('utf-8'),args.brand,configs,target)
 candidate=head.encode('utf-8')
 with args.backup.open('xb') as f:f.write(original)
 with args.output.open('xb') as f:f.write(candidate)
 require(args.backup.read_bytes()==original and args.output.read_bytes()==candidate,'Write verification failed')
 print(json.dumps({'brand':args.brand,'source_manifest':configs[args.brand][1],'target_manifest':target,'routes':routes,'removed_js':len(routes),'removed_css':len(routes),'before_sha256':digest(original),'after_sha256':digest(candidate),'other_bytes_unchanged':True},ensure_ascii=False,indent=2))
if __name__=='__main__':main()

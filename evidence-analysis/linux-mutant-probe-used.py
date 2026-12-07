import pathlib,json,subprocess
root=pathlib.Path('/workspace/scratch/8807b9b3fcf3/analysis_project');out=root.parent/'deliverable_followup/evidence-analysis';d=json.loads(next((root/'evidence').glob('mutation-enhanced-*/mutation.json')).read_text())
results=[]
for target in ['61','211','254','257','226','233']:
 f,v,m=next((f,v,m) for f,v in d['files'].items() for m in v['mutants'] if m['id']==target)
 p=root/f;original=p.read_bytes();s=v['source'];lines=s.splitlines(keepends=True)
 def offset(loc):return sum(len(t) for t in lines[:loc['line']-1])+loc['column']-1
 mutant=s[:offset(m['location']['start'])]+m['replacement']+s[offset(m['location']['end']):]
 try:
  p.write_bytes(mutant.encode())
  r=subprocess.run(['node','node_modules/jest/bin/jest.js','--runInBand','--runTestsByPath','mutation-followup.test.js','--no-color'],cwd=root,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,timeout=40)
  (out/f'linux-mutant-{target}-followup.log').write_text(r.stdout)
  results.append({'id':target,'file':f,'exitCode':r.returncode,'caughtByFollowup':r.returncode==1})
 finally:p.write_bytes(original)
print(json.dumps(results,indent=2));(out/'linux-targeted-mutant-results.json').write_text(json.dumps(results,indent=2))

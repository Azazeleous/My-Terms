#!/usr/bin/env python3
# [SS][tdoc-10154] Deterministic source inventory with SHA-256 receipts.
import hashlib,json,pathlib,subprocess,datetime
root=pathlib.Path(__file__).resolve().parents[1]; vendor=root/"vendor"; rows=[]
for repo in sorted((p for p in vendor.iterdir() if p.is_dir()),key=lambda p:p.name.lower()) if vendor.exists() else []:
 if not (repo/".git").exists(): continue
 sha=subprocess.run(["git","-C",str(repo),"rev-parse","HEAD"],capture_output=True,text=True).stdout.strip()
 files=[]
 for p in repo.rglob("*"):
  if p.is_file() and ".git" not in p.parts and p.suffix.lower() in {".md",".json",".sh",".py",".js",".mjs",".ts",".tsx",".html",".yaml",".yml"}:
   try: files.append({"path":p.relative_to(repo).as_posix(),"sha256":hashlib.sha256(p.read_bytes()).hexdigest(),"bytes":p.stat().st_size})
   except OSError: pass
 rows.append({"repository":repo.name,"revision":sha,"file_count":len(files),"files":files})
(root/"library/source-index.json").write_text(json.dumps({"schema":"AZAZEL-LIBRARY-SNAPSHOT/1.0","generated_at":datetime.datetime.now(datetime.timezone.utc).isoformat(),"sources":rows},indent=2)+"\\n")
print("[INDEX]",len(rows),"repositories")

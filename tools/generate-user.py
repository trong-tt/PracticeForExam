import argparse, hashlib, json, re, secrets
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('id');p.add_argument('phone');p.add_argument('--disable',action='store_true');a=p.parse_args()
if not re.fullmatch(r'[A-Za-z0-9_-]{1,50}',a.id) or a.id=='__login__':p.error('Invalid ID')
phone=re.sub(r'[\s().-]','',a.phone);phone=re.sub(r'^(\+84|84)','0',phone)
if not re.fullmatch(r'0\d{9}',phone):p.error('Invalid phone')
f=Path(__file__).resolve().parents[1]/'config/users.json';users=json.loads(f.read_text());code=secrets.token_urlsafe(18);users=[u for u in users if u['id']!=a.id];users.append({'id':a.id,'active':not a.disable,'hash':hashlib.sha256(f'{phone}|{code}'.encode()).hexdigest()});f.write_text(json.dumps(users,indent=2)+'\n');print('ID:',a.id,'\nPhone:',phone,'\nAccess code:',code,'\nSend privately; do not commit these credentials.')

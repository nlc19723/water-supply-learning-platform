#!/usr/bin/env bash
# ============================================================================
# 供水学习平台 · GitHub 同步（白名单制）
#
# 纪律：只同步「站点代码 + 运行必需资源 + 构建源」，绝不上传报告/过程资料/截图。
# 机制：用 Git Data API 一次 commit 完成「删除仓库中不在白名单的文件 + 上传本地白名单文件」。
#       本地不是 git 仓库，github.com:443 在本沙箱不可达，故走 api.github.com（可达）。
#
# Token：优先用 /tmp/.gh_token（classic，有写权限）；可用 GITHUB_TOKEN 环境变量覆盖。
#        注意：connector 网关发的 ghu_ token 对 REST 写操作被拒，不要用。
# 用法：
#   ./sync_github.sh --dry-run   # 只预览将删/传的文件，不提交
#   ./sync_github.sh             # 执行同步
#   MSG="自定义提交信息" ./sync_github.sh
# ============================================================================
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"

# 选定有写权限的 token
if [ -z "${GITHUB_TOKEN:-}" ] && [ -s /tmp/.gh_token ]; then
  export GITHUB_TOKEN="$(cat /tmp/.gh_token)"
fi
if [ -z "${GITHUB_TOKEN:-}" ]; then
  echo "❌ 缺少有写权限的 GitHub token（需 classic token，gateway 的 ghu_ token 无 REST 写权限）" >&2
  exit 1
fi

python3.11 - "$DIR" "${MSG:-chore: 同步平台代码与必要资源（白名单制）}" "$@" <<'PY'
import os, sys, json, base64, urllib.request, urllib.error

DIR = sys.argv[1]
MSG = sys.argv[2]
DRY = '--dry-run' in sys.argv[3:]
REPO = 'nlc19723/water-supply-learning-platform'
API = f'https://api.github.com/repos/{REPO}'
T = os.environ['GITHUB_TOKEN']

def api(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method, headers={
        'Authorization': f'Bearer {T}', 'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json', 'User-Agent': 'water-platform-sync'})
    for i in range(3):
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            raise RuntimeError(f'{method} {path} HTTP {e.code}: {e.read().decode()[:300]}')
        except Exception:
            if i == 2: raise
    raise RuntimeError('unreachable')

# ---- 白名单：站点运行必需 + 构建源 ----
KEEP_TOP = {
    'index.html','sw.js','version.json','manifest.json','favicon.png',
    'calc.html','flange.html','slang.html','term.html',
    'curriculum_data.py','build_config.json','alias_map.json','release.sh','sync_github.sh',
    'data/课程采集包.xlsx',
}
def allowed(rel):
    if rel in KEEP_TOP: return True
    if rel.startswith(('static/','images/','icons/')): return True
    return False

# ---- 本地白名单文件 ----
local = {}
for root, dirs, files in os.walk(DIR):
    dirs[:] = [d for d in dirs if d not in ('.git','__pycache__','术语调研','课程体系走查截图')]
    for f in files:
        full = os.path.join(root, f)
        rel = os.path.relpath(full, DIR).replace(os.sep, '/')
        if allowed(rel): local[rel] = full

# ---- 仓库当前状态 ----
base = api('GET', '/branches/master')['commit']['sha']
# M3：base_tree 必须是 tree SHA（不是 commit SHA）；从 commit 详情取 tree.sha
base_tree = api('GET', f'/git/commits/{base}')['tree']['sha']
tree = api('GET', f'/git/trees/{base_tree}?recursive=1')
assert not tree.get('truncated'), 'tree 超长，需分页处理'
cur = {x['path']: x for x in tree['tree'] if x['type'] == 'blob'}

to_delete = sorted(p for p in cur if p not in local)
print(f'本地白名单文件: {len(local)}；仓库现有: {len(cur)}；将删除: {len(to_delete)}')
for p in to_delete: print('  DEL', p)
if DRY:
    print('[dry-run] 未提交'); sys.exit(0)
if not local and not to_delete:
    print('无变更'); sys.exit(0)

changes = [{'path': p, 'mode': '100644', 'type': 'blob', 'sha': None} for p in to_delete]
for rel, full in sorted(local.items()):
    with open(full, 'rb') as fh:
        content = fh.read()
    blob = api('POST', '/git/blobs', {'content': base64.b64encode(content).decode(), 'encoding': 'base64'})
    # 内容未变则跳过（sha 相同）
    if rel in cur and cur[rel]['sha'] == blob['sha']:
        continue
    changes.append({'path': rel, 'mode': '100644', 'type': 'blob', 'sha': blob['sha']})

if not changes:
    print('内容无变化，无需提交'); sys.exit(0)

new_tree = api('POST', '/git/trees', {'base_tree': base_tree, 'tree': changes})
commit = api('POST', '/git/commits', {'message': MSG, 'tree': new_tree['sha'], 'parents': [base]})
api('PATCH', '/git/refs/heads/master', {'sha': commit['sha']})
print(f'✅ 已同步 {len(changes)} 项变更，commit {commit["sha"][:10]}')
PY

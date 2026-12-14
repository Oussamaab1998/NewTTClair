#!/bin/zsh
# Check the other AI's replies for one exercise of batch1, in a scratch copy of the repo
# (never in the main folder: other sessions work there).
#   docs/content/other-ai-test/check_reply.sh <batch1 folder, e.g. 1_2s-t1-ch01-2> [--fast]
# Builds batch1/<folder>/replies/*.txt into the copy, marks the paper questions not sent yet
# «soon», trims the overview to the questions sent, then runs check:exercise --stage 3.
set -e
R=${0:A:h:h:h:h}
FOLDER=$1; shift
ID=${FOLDER#*_}
S=${SCRATCH:-/private/tmp/claude-501/s/923309026513/scratchpad}/wt
mkdir -p $S
# refresh the copy from the repo (fast after the first run); never the key file or .env
rsync -a --delete --exclude node_modules --exclude .git --exclude ios/Pods --exclude ios/build \
  --exclude android/build --exclude android/app/build --exclude .claude --exclude docs/bac \
  --exclude '*.pdf' --exclude '*.apk' --exclude 'src/config/llmLocal.generated.ts' --exclude '.env*' \
  $R/ $S/
[ -e $S/node_modules ] || ln -s $R/node_modules $S/node_modules
python3 -I $R/docs/content/other-ai-test/assemble.py build $R/docs/content/other-ai-test/batch1/$FOLDER/replies --root $S --id $ID | grep -v MISSING || true
cd $S && ID=$ID python3 -I - <<'PY'
import json, os
i = os.environ['ID']
p = f'src/content/exercises/{i}.json'
if os.path.exists(p):
    e = json.load(open(p)); done = {x['id'] for x in e.get('parts', [])}
    for part in e['paper']['parts']:
        for q in part['questions']:
            if q['id'] not in done: q['status'] = 'soon'
    json.dump(e, open(p, 'w'), ensure_ascii=False, indent=2)
    p = f'src/content/trips.{i}.json'
    if os.path.exists(p):
        t = json.load(open(p))
        t['overview']['questions'] = [x for x in t['overview']['questions'] if (x.get('id') if isinstance(x, dict) else x) in done]
        json.dump(t, open(p, 'w'), ensure_ascii=False, indent=2)
PY
cd $S && npm run -s check:exercise -- $ID --stage 3 "$@" 2>&1 | grep -v FakeAssoc

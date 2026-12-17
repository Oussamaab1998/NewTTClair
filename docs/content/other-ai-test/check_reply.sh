#!/bin/zsh
# Check the other AI's replies for one exercise, in a scratch copy of the repo
# (never in the main folder: other sessions work there).
#   docs/content/other-ai-test/check_reply.sh batch2/1_3s-suites-reservoir [--fast]
# A bare folder name still works. Builds <folder>/replies/*.txt into the copy, marks the paper questions not sent yet
# «soon», trims the overview to the questions sent, then runs check:exercise --stage 3.
set -e -o pipefail
R=${0:A:h:h:h:h}
HERE=${0:A:h}
FOLDER=${1:t}
if [[ ! "$FOLDER" =~ '^[0-9]+_[a-z0-9-]+$' ]]; then
  echo "Expected a numbered exercise folder" >&2
  exit 1
fi
case $1 in
  batch[1234]/$FOLDER) DIR=$HERE/$1 ;;
  $FOLDER) DIR=$HERE/batch1/$FOLDER
    [[ -d $DIR ]] || DIR=$HERE/batch2/$FOLDER
    [[ -d $DIR ]] || DIR=$HERE/batch3/$FOLDER
    [[ -d $DIR ]] || DIR=$HERE/batch4/$FOLDER ;;
  *) echo "Use batch1/<folder>, batch2/<folder>, batch3/<folder> or batch4/<folder>" >&2; exit 1 ;;
esac
shift
if [[ ! -f $DIR/0_PROMPT.txt || ! -d $DIR/replies ]]; then
  echo "No replies yet in $DIR/replies" >&2
  exit 1
fi
ID=${FOLDER#*_}
S=${SCRATCH:-${TMPDIR:-/private/tmp}/mathclair-replies}/$FOLDER/wt
mkdir -p $S
# refresh the copy from the repo (fast after the first run); never the key file or .env
rsync -a --delete --exclude node_modules --exclude .git --exclude ios/Pods --exclude ios/build \
  --exclude android/build --exclude android/app/build --exclude .claude --exclude docs/bac \
  --exclude '*.pdf' --exclude '*.apk' --exclude 'src/config/llmLocal.generated.ts' --exclude '.env*' \
  $R/ $S/
[ -e $S/node_modules ] || ln -s $R/node_modules $S/node_modules
# Status 2 means a valid partial exercise. Stop on malformed blocks.
python3 -I "$HERE/assemble.py" build "$DIR/replies" --root "$S" --id "$ID" || [[ $? == 2 ]]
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
cd $S && node --import tsx tools/exercise/check.ts "$ID" --stage 3 "$@" 2>&1 | grep -v FakeAssoc

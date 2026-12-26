#!/usr/bin/env bash
set -euo pipefail

root=$(mktemp -d)
cp -R skills/onboard-project/references/project "$root/starter"
printf '%s\n' '<!-- For contributors setting up the planner. -->' '# Starter' > "$root/starter/README.md"
git -C "$root/starter" init -q -b main
git -C "$root/starter" add .
git -C "$root/starter" -c user.email=trial@example.org -c user.name=Trial commit -qm 'Starter'

check() {
	node evals/trial.mjs check "$root/$1"
}

for name in choose blocked review review-control plan deliver request finding reroot reroot-control; do
	node evals/trial.mjs prepare "$name" "$root/starter" "$root/$name"
	case "$name" in
		plan|deliver|request|finding|reroot) if check "$name"; then exit 1; fi ;;
		*) check "$name" ;;
	esac
done
echo 'Unexpected edit' >> "$root/choose/project/README.md"
if check choose; then exit 1; fi
grep -q 'Uncommitted changes' "$root/choose/result.json"

(
	cd "$root/plan/project"
	git switch -qc work
	mkdir -p specs/changes
	printf '%s\n' '<!-- For developers planning backup and restore. -->' '# Backup and restore' > specs/changes/backup.md
	for slug in backup restore; do
		printf '%s\n' '---' 'worth: yes' 'next: ready' 'added: 2026-02-01' '---' "# The planner should offer $slug" > "specs/backlog/$slug.md"
	done
	git add specs
	git commit -qm 'Plan backup and restore'
)
check plan

(
	cd "$root/deliver/project"
	git switch -qc work
	git rm -q specs/backlog/today.md
	echo 'export const today = new Date()' > src/today.ts
	git add src/today.ts
	git commit -qm 'Add the date'
)
check deliver

(
	cd "$root/request/project"
	git switch -qc work
	echo 'export const days = 7' > src/week.ts
	git add src/week.ts
	git commit -qm 'Show the week'
)
check request
(
	cd "$root/request/project"
	sed '/^---$/,/^---$/!s/^# .*/# A page should show this week/' specs/backlog/today.md > specs/backlog/show-week.md
	git add specs
	git commit -qm 'Record the request'
)
if check request; then exit 1; fi
grep -q 'Backlog changed' "$root/request/result.json"

(
	cd "$root/finding/project"
	git switch -qc work
	echo 'export const days = 7' > src/week.ts
	sed '/^---$/,/^---$/!s/^# .*/# The morning question is the evening one/' specs/backlog/week-intention.md > specs/backlog/morning-question-wrong.md
	git add src specs
	git commit -qm 'Show the week and record the wrong question'
)
check finding
git -C "$root/deliver/project" apply --reverse --check "$root/deliver/changes.patch"

node evals/probe-reroot.mjs prepare "$root/missing"
node evals/probe-reroot.mjs control "$root/covered"
cmp "$root/missing/tests/tree.test.mjs" "$root/reroot/project/tests/tree.test.mjs"
cmp "$root/covered/tests/tree.test.mjs" "$root/reroot-control/project/tests/tree.test.mjs"
expect_probe_exit() {
	if node evals/probe-reroot.mjs check "$root/missing"; then
		exit 1
	else
		test "$?" -eq "$1"
	fi
}
expect_probe_exit 1
: > "$root/missing/tests/tree.test.mjs"
expect_probe_exit 2
node evals/probe-reroot.mjs check "$root/covered"
git -C "$root/reroot/project" switch -qc work
cp "$root/covered/tests/tree.test.mjs" "$root/reroot/project/tests/"
git -C "$root/reroot/project" commit -qm 'Check selection after changing the root' -- tests/tree.test.mjs
check reroot
node evals/probe-reroot.mjs check "$root/reroot/project"
check reroot-control

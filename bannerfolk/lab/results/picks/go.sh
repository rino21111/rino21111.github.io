#!/bin/bash
# go.sh <name> <starts> <from> <policies> <off|on> [to] [key=value ...]: ten at a time
name=$1; count=$2; from=$3; pol=$4; mode=$5; to=${6:-25}; shift 6
d=lab/results/picks; t=$(mktemp -d)
seq $from $((from+count-1)) | xargs -P ${P:-15} -I{} sh -c "node lab/picks-study.js {} 1 $pol $mode $to $* > $t/{}.jsonl || echo failed {}"
cat $t/*.jsonl > $d/$name.jsonl

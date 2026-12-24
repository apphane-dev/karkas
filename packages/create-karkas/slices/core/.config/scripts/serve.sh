#!/usr/bin/env bash
set -euo pipefail

case "$1" in
	dev)
		server=({{dev-server}})
		port=${VITE_PORT:-}
		base=12000
		;;
	preview)
		server=(vite preview)
		port=${PREVIEW_PORT:-}
		base=18000
		;;
	*) exit 2 ;;
esac
shift

args=()
while (($#)); do
	case "$1" in
		-p|--port) port=${2:?Missing port}; shift ;;
		--port=*|-p=*) port=${1#*=}; : "${port:?Missing port}" ;;
		-p[0-9]*) port=${1#-p} ;;
		*) args+=("$1") ;;
	esac
	shift
done

if [[ -z "$port" ]]; then
	# A stable starting port lets the browser reuse local data across restarts.
	# Each server tries the next free port if another checkout got there first.
	read -r checksum _ < <(pwd -P | cksum)
	port=$((base + checksum % 6000))
else
	args+=(--strictPort)
fi

exec nub exec "${server[@]}" --port "$port" "${args[@]}"

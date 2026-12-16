#!/bin/bash
# render.sh <svgfile> <png> <w> <h>
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
"$CH" --headless=new --disable-gpu --hide-scrollbars --window-size=$3,$4 --screenshot="$(cygpath -aw "$2")" "file:///$(cygpath -am "$1")" >/dev/null 2>&1

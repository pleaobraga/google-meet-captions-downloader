#!/bin/bash
cd "$(dirname "$0")"; W=$(wslpath -w "$PWD"); P=/mnt/c/Windows/System32/WindowsPowerShell/v1.0/powershell.exe
fala(){ timeout 50 $P -NoProfile -ExecutionPolicy Bypass -File "$W\\multi.ps1" -dir "$W" -name $1 -voice "$2" -rate $3 2>&1 | tr -d '\r' | head -3; }
fala b1 'Microsoft Zira Desktop' -1 & fala b2 'Microsoft Zira Desktop' -1 & fala c1 'Microsoft Zira Desktop' 1 & fala a1 'Microsoft David Desktop' -1 & fala a2 'Microsoft David Desktop' -1 & wait
for f in b1 b2 c1 a1 a2; do echo $f $(( ($(stat -c%s $f.wav)-44)/32000 )) s; done

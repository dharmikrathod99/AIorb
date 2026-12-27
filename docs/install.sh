#!/usr/bin/env bash
# The ai-orb installer moved to https://ai-orb.co/install.sh
# This shim keeps old `curl ... github.io ... | bash` one-liners working.
set -euo pipefail
exec bash -c "$(curl -fsSL https://ai-orb.co/install.sh)"

#!/bin/bash
read -rp "enter a URL: " RESPONSE
SCRIPT_DIR="$(dirname "$(readlink -f "$0")")"
GRANDPARENT_DIR="$(cd "$SCRIPT_DIR/../../.." && pwd)"
electron "$GRANDPARENT_DIR" --url "$RESPONSE"
# electron . --url "$RESPONSE"
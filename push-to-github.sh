#!/usr/bin/env bash
set -euo pipefail
# Run this script from the extracted Santhusha-Notes project directory.
# First create an empty repository named santhusha-notes under santhusha1786.
git init
git branch -M main
git add .
git commit -m "Release Santhusha Notes V4"
git remote add origin https://github.com/santhusha1786/santhusha-notes.git
git push -u origin main

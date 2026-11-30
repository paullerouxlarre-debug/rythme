#!/usr/bin/env python3
"""Construit Rythme. Depuis la phase 2 de la refonte, la construction passe par Vite (app/).
Usage : python3 src/build.py   (depuis la racine du dépôt) ; équivaut à « npm run build ».
- dist/rythme.html : page autonome (à publier comme Artifact Claude)
- index.html       : version installable (PWA) servie par GitHub Pages
"""
import os, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if not os.path.isdir(os.path.join(R, 'node_modules')):
    subprocess.run(['npm', 'ci'], cwd=R, check=True)
sys.exit(subprocess.run(['npm', 'run', '--silent', 'build'], cwd=R).returncode)

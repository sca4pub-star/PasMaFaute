#!/usr/bin/env python3
"""Régénère js/assets-manifest.js à partir des dossiers IMAGES/, COINS/ et trombines/.
À lancer depuis n'importe où : python3 outils/maj_manifest.py"""
import json, pathlib, unicodedata
root = pathlib.Path(__file__).resolve().parent.parent
ext = {'.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'}
def scan(d): return sorted(f.name for f in (root / d).iterdir() if f.suffix.lower() in ext)
m = {'cartes': scan('IMAGES'), 'jetons': scan('COINS'), 'trombines': scan('trombines'), 'musique': (root / 'assets/music/ambiance.mp3').exists()}
(root / 'js/assets-manifest.js').write_text(
    '/* Généré par outils/maj_manifest.py ou outils/ajouter-mes-cartes.html */\nwindow.CPPC = window.CPPC || {};\nCPPC.MANIFEST = '
    + json.dumps(m, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
print(len(m['cartes']), 'cartes,', len(m['jetons']), 'jetons,', len(m['trombines']), 'trombines')

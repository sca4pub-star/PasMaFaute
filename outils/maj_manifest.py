#!/usr/bin/env python3
"""Régénère js/assets-manifest.js à partir des dossiers IMAGES/, COINS/, SONS/ et trombines/.
Lancé automatiquement par GitHub Actions ; en local : python3 outils/maj_manifest.py"""
import json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
images = {'.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'}
sounds = {'.mp3', '.wav', '.ogg', '.m4a'}

def scan(d, ext):
    p = root / d
    if not p.is_dir():
        return []
    return sorted((f.name for f in p.iterdir() if f.is_file() and not f.name.startswith('.') and f.suffix.lower() in ext), key=str.lower)

m = {'cartes': scan('IMAGES', images), 'jetons': scan('COINS', images), 'trombines': scan('trombines', images),
     'sons': scan('SONS', sounds), 'musique': (root / 'assets/music/ambiance.mp3').exists()}
vides = [d for d, k in (('IMAGES', 'cartes'), ('COINS', 'jetons'), ('trombines', 'trombines')) if not m[k]]
if vides:
    sys.exit('ERREUR : aucune image dans ' + ', '.join(vides) + ' (attention aux majuscules des noms de dossiers).')
(root / 'js/assets-manifest.js').write_text(
    '/* Généré automatiquement (outils/maj_manifest.py) : ne pas modifier à la main. */\nwindow.CPPC = window.CPPC || {};\nCPPC.MANIFEST = '
    + json.dumps(m, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
print(len(m['cartes']), 'cartes,', len(m['jetons']), 'jetons,', len(m['trombines']), 'trombines,', len(m['sons']), 'sons')

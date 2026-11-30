"""Enveloppe propositions/rythme-3d.html (prototype, valeurs inventées) en page GitHub Pages."""
import pathlib
R = pathlib.Path(__file__).resolve().parent
src = (R.parent / 'propositions' / 'rythme-3d.html').read_text(encoding='utf8')
cut = src.index('</style>') + len('</style>')
head = '''<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Rythme 3D">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="theme-color" media="(prefers-color-scheme:light)" content="#DDD2C0"><meta name="theme-color" media="(prefers-color-scheme:dark)" content="#17110C">
<link rel="apple-touch-icon" href="../icon-180.png"><link rel="manifest" href="manifest.webmanifest">
<style>:root{box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}[hidden]{display:none!important}</style>
'''
(R / 'index.html').write_text(head + src[:cut] + '</head><body>' + src[cut:] + '</body></html>\n', encoding='utf8')
print('3d/index.html')

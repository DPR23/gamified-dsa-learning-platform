"""Turns Pyodide's python_stdlib.zip into py/stdlib.json: plain source text, one [path, text] record per line.
The game zips it again in memory, because an artifact can't serve archives.  python3 -I tools/stdlib.py <python_stdlib.zip>"""
import json, pathlib, sys, zipfile
OUT = pathlib.Path(__file__).resolve().parent.parent / 'py' / 'stdlib.json'
SKIP_DIRS = ('multiprocessing', 'xmlrpc', 'wsgiref', '_pyrepl', 'xml', 'ctypes', 'unittest', '__phello__', 'site-packages')
SKIP = {'antigravity', 'this', 'ftplib', 'imaplib', 'mailbox', 'poplib', 'smtplib', 'pdb', 'pydoc', 'doctest', 'tarfile', 'webbrowser', 'cProfile', 'profile', 'pstats', 'pty', 'tty', 'wave', 'colorsys', 'zipapp', 'pickletools', '_android_support', '_apple_support', '_ios_support', '__hello__', 'cmd', 'bdb', 'plistlib', 'netrc', 'nturl2path', 'sre_constants', 'modulefinder', 'socketserver', 'trace', 'tabnanny', 'pyclbr', 'optparse', 'fileinput', 'filecmp', 'compileall', 'rlcompleter', 'timeit', 'shelve', 'configparser', 'uuid', 'ipaddress', 'argparse', 'difflib'}
SKIP -= {'argparse', 'difflib', 'timeit'}
CODECS = {'__init__', 'aliases', 'utf_8', 'utf_8_sig', 'ascii', 'latin_1', 'cp437', 'cp1252', 'utf_16', 'utf_16_le', 'utf_16_be', 'utf_32', 'raw_unicode_escape', 'unicode_escape', 'idna', 'punycode', 'charmap', 'hex_codec', 'base64_codec'}
z = zipfile.ZipFile(sys.argv[1]); rows = []
for n in sorted(z.namelist()):
    if not n.endswith('.py'): continue
    top = n.split('/')[0]; stem = n.rsplit('/', 1)[-1][:-3]
    if '/' in n and top in SKIP_DIRS: continue
    if '/' not in n and stem in SKIP: continue
    if top == 'encodings' and stem not in CODECS: continue
    rows.append([n, z.read(n).decode('utf-8')])
with open(OUT, 'w', encoding='utf-8') as f: f.write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n]\n')
print(len(rows), 'files', sum(len(r[1]) for r in rows) // 1024, 'KB')

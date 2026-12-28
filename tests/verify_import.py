"""Run with the original Claude ZIP as the first argument. Requires Pillow."""
from pathlib import Path
from sys import argv
from zipfile import ZipFile

from PIL import Image

root = Path(__file__).resolve().parents[1]
original = root / 'prototype-import'
with ZipFile(argv[1]) as archive:
    names = set(archive.namelist())
    art = {name for name in names if name.startswith('art/') and name.endswith('.webp')}
    assert len(art) == 61 and len(archive.infolist()) == 67
    assert names == art | {'index.html', 'cars.js', 'data.js', 'engine.js', 'faces.js', 'game.js'}
    for name in sorted(names):
        path = original / name
        data = archive.read(name)
        assert path.read_bytes() == data, name
        if name in art:
            assert (root / 'development' / name).read_bytes() == data, name
            with Image.open(path) as image:
                assert image.format == 'WEBP'
                image.load()
print('Verified 67 original files and 61 matching development images')

# Average colour of every texture in a .glb, as linear RGB, for slim-model.cjs.
# Usage: python3 texture-colors.py model.glb > colors.json
import io, json, struct, sys
from PIL import Image
data = open(sys.argv[1], 'rb').read()
assert data[:4] == b'glTF'
o, js, bin_ = 12, None, None
while o + 8 <= len(data):
    n, t = struct.unpack_from('<II', data, o); body = data[o+8:o+8+n]
    if t == 0x4E4F534A: js = json.loads(body)
    elif t == 0x004E4942: bin_ = body
    o += 8 + n + (-n % 4)
out = {}
for i, tx in enumerate(js.get('textures', [])):
    im = js['images'][tx['source']]
    if 'bufferView' not in im: continue
    bv = js['bufferViews'][im['bufferView']]; raw = bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    img = Image.open(io.BytesIO(raw)).convert('RGBA').resize((32, 32), Image.BILINEAR)
    b = img.tobytes(); px = [tuple(b[j:j+4]) for j in range(0, len(b), 4) if b[j+3] > 40]
    if px: out[i] = [round((sum(p[k] for p in px) / len(px) / 255) ** 2.2, 4) for k in range(3)]
print(json.dumps(out))

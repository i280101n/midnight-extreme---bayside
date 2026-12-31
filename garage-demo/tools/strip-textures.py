# Drop all textures and UVs from a .glb (parts are cel-shaded with plain colours), repack buffers.
import json, struct, sys
src, dst = sys.argv[1], sys.argv[2]
d = open(src, 'rb').read(); o = 12; js = None; bins = b''
while o + 8 <= len(d):
    n, t = struct.unpack_from('<II', d, o); body = d[o+8:o+8+n]
    if t == 0x4E4F534A: js = json.loads(body)
    elif t == 0x004E4942: bins = body
    o += 8 + n + (-n % 4)
for m in js.get('materials', []):
    p = m.get('pbrMetallicRoughness', {})
    for k in ('baseColorTexture', 'metallicRoughnessTexture'): p.pop(k, None)
    for k in ('normalTexture', 'occlusionTexture', 'emissiveTexture'): m.pop(k, None)
    m.pop('extensions', None)
js.pop('textures', None); js.pop('images', None); js.pop('samplers', None)
used = set()
for me in js.get('meshes', []):
    for pr in me['primitives']:
        for k in [k for k in pr['attributes'] if k.startswith('TEXCOORD') or k.startswith('TANGENT') or k.startswith('COLOR')]: del pr['attributes'][k]
        pr.pop('targets', None)
        used |= set(pr['attributes'].values());
        if 'indices' in pr: used.add(pr['indices'])
js['extensionsUsed'] = [e for e in js.get('extensionsUsed', []) if e not in ('KHR_texture_transform','KHR_materials_pbrSpecularGlossiness','KHR_texture_basisu','EXT_texture_webp','KHR_materials_clearcoat','KHR_materials_transmission','KHR_materials_volume','KHR_materials_ior','KHR_materials_specular','KHR_materials_sheen','KHR_materials_emissive_strength')]
js['extensionsRequired'] = [e for e in js.get('extensionsRequired', []) if e in js['extensionsUsed']]
if not js['extensionsUsed']: js.pop('extensionsUsed'); js.pop('extensionsRequired', None)
# skins/animations keep their accessors
for s in js.get('skins', []):
    if 'inverseBindMatrices' in s: used.add(s['inverseBindMatrices'])
for a in js.get('animations', []):
    for sm in a['samplers']: used |= {sm['input'], sm['output']}
acc = js['accessors']; keepv = sorted({acc[i]['bufferView'] for i in used if 'bufferView' in acc[i]})
remap = {v: k for k, v in enumerate(keepv)}; views = js['bufferViews']; out = bytearray(); nv = []
for v in keepv:
    bv = views[v]; data = bins[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    while len(out) % 4: out.append(0)
    nb = dict(bv); nb['byteOffset'] = len(out); nb['buffer'] = 0; out += data; nv.append(nb)
for i, a in enumerate(acc):
    if 'bufferView' in a:
        if a['bufferView'] in remap: a['bufferView'] = remap[a['bufferView']]
        else: a.pop('bufferView')
js['bufferViews'] = nv; js['buffers'] = [{'byteLength': len(out)}]
j = json.dumps(js, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
while len(out) % 4: out.append(0)
open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(out)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(out), 0x004E4942) + bytes(out))

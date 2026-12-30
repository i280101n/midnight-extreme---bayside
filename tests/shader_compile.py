"""Compile all production shader pairs in headless GLES2 (Mesa on Linux).
This checks GLSL compilation and linking, not browser rendering or device visuals.
"""
import ctypes as c, os, re
from pathlib import Path
os.environ.setdefault('EGL_PLATFORM', 'surfaceless')
egl = c.CDLL('libEGL.so.1')
try:
    gl = c.CDLL('libGLESv2.so.2')
except OSError:
    gl = c.CDLL('libGL.so.1')  # GLVND dispatch for the same EGL ES context
P,I,U,S,B = c.c_void_p,c.c_int,c.c_uint,c.c_char_p,c.c_ubyte
def fn(lib, name, restype, *args):
    f=getattr(lib,name); f.restype=restype; f.argtypes=args; return f
display=fn(egl,'eglGetDisplay',P,P)(None)
assert display and fn(egl,'eglInitialize',U,P,P,P)(display,None,None), 'EGL initialization'
assert fn(egl,'eglBindAPI',U,U)(0x30A0)
attrs=(I*9)(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3038)
conf=P(); n=I()
assert fn(egl,'eglChooseConfig',U,P,P,P,I,P)(display,attrs,c.byref(conf),1,c.byref(n)) and n.value
surface=fn(egl,'eglCreatePbufferSurface',P,P,P,P)(display,conf,(I*5)(0x3057,1,0x3056,1,0x3038))
context=fn(egl,'eglCreateContext',P,P,P,P,P)(display,conf,None,(I*3)(0x3098,2,0x3038))
assert context and surface and fn(egl,'eglMakeCurrent',U,P,P,P,P)(display,surface,surface,context)
create=fn(gl,'glCreateShader',U,U)
source=fn(gl,'glShaderSource',None,U,I,c.POINTER(S),P)
compile_=fn(gl,'glCompileShader',None,U)
get=fn(gl,'glGetShaderiv',None,U,U,P)
log=fn(gl,'glGetShaderInfoLog',None,U,I,P,P)
shader_file=Path(__file__).resolve().parent.parent/'development'/'engine.js'
shaders=dict(re.findall(r'const (vs|fs|ps|pf|ss|sf)=`(.*?)`;',shader_file.read_text(),re.S))
def shader(name, stage):
    sh=create(stage); src=S(shaders[name].encode()); source(sh,1,c.byref(src),None); compile_(sh)
    ok=I(); get(sh,0x8B81,c.byref(ok)); buf=c.create_string_buffer(4096); log(sh,4096,None,buf)
    assert ok.value, f'{name}: {buf.value.decode()}'
    return sh
for vert,frag in [('vs','fs'),('ps','pf'),('ss','sf')]:
    program=fn(gl,'glCreateProgram',U)()
    for name,stage in [(vert,0x8B31),(frag,0x8B30)]:
        fn(gl,'glAttachShader',None,U,U)(program,shader(name,stage))
    fn(gl,'glLinkProgram',None,U)(program); ok=I()
    fn(gl,'glGetProgramiv',None,U,U,P)(program,0x8B82,c.byref(ok))
    buf=c.create_string_buffer(4096); fn(gl,'glGetProgramInfoLog',None,U,I,P,P)(program,4096,None,buf)
    assert ok.value, f'{vert}/{frag}: {buf.value.decode()}'
    print(f'{vert}/{frag}: compile and link pass')

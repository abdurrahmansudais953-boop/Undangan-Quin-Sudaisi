"""Ubah gambar mentah (raw/*.png) menjadi aset web. Tanpa raw/, pakai thumbnail sebagai pengganti sementara."""
import glob, os, sys
from PIL import Image, ImageDraw, ImageChops
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY=dict(bg='z4lknw',pendopo='y3n4p2',bunga='bu9n3e',melati='mqeosk',sprite='qg27jj',kamboja='6frake',lebar='fw6atr')
def load(n):
    p=f'{R}/raw/{n}.png'
    if not os.path.exists(p): p=glob.glob(f'{sys.argv[1]}/*{KEY[n]}.jpg')[0]
    return Image.open(p)
def cut(im):
    im=im.convert('RGBA')
    if im.getchannel('A').getextrema()[0]<20: return im
    g=im.convert('RGB'); w,h=g.size; m=(255,0,255)
    for x in range(0,w,4):
        for y in (0,h-1):
            if min(g.getpixel((x,y)))>238 : ImageDraw.floodfill(g,(x,y),m,thresh=28)
    for y in range(0,h,4):
        for x in (0,w-1):
            if g.getpixel((x,y))!=m and min(g.getpixel((x,y)))>238: ImageDraw.floodfill(g,(x,y),m,thresh=28)
    a=Image.new('L',(w,h)); a.putdata([0 if p==m else 255 for p in g.getdata()]); im.putalpha(a); return im
def trim(im): return im.crop(im.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox())
def save(im,n,mx,q=84):
    if max(im.size)>mx: im.thumbnail((mx,mx),Image.LANCZOS)
    im.save(f'{R}/site/img/{n}.webp',quality=q,method=6); print(n,im.size,round(im.height/im.width,4),os.path.getsize(f'{R}/site/img/{n}.webp')//1024,'KB')
save(load('bg').convert('RGB'),'latar',1536,82); save(load('lebar').convert('RGB'),'latar-lebar',1920,82)
save(trim(cut(load('pendopo'))),'pendopo',1024); save(trim(cut(load('bunga'))),'bunga',900)
save(trim(cut(load('melati'))),'melati',1200); save(trim(cut(load('kamboja'))),'kamboja',900)
s=cut(load('sprite')); w,h=s.size; x=int(w*.616); y=int(h*.49)
for n,b in dict(perahu=(0,0,x,y),bangau=(x,0,w,y),teratai=(0,y,int(w*.58),h)).items(): save(trim(s.crop(b)),n,640)
save(trim(s.crop((int(w*.6),y,w,h))),'helai',64)
k=trim(load('kelopak').convert('RGBA')); save(k.copy(),'kelopak-depan',1100)
# kelopak belakang makin gelap agar terbaca berlapis
for n,t in dict(kelopak=(250,232,232),kelopak2=(236,208,213),kelopak3=(206,174,188)).items():
    d=ImageChops.multiply(k.convert('RGB'),Image.new('RGB',k.size,t)).convert('RGBA'); d.putalpha(k.getchannel('A')); save(d,n,640)
# ikon konfirmasi: teratai mekar dan kuncup, dipotong dari gambar teratai
def potong(b,poli,n):
    c=s.crop(b); m=Image.new('L',(c.width*4,c.height*4)); ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in poli],fill=255)
    c.putalpha(ImageChops.multiply(c.getchannel('A'),m.resize(c.size,Image.LANCZOS))); save(trim(c),n,300)
potong((140,500,440,710),[(x/3,y/3) for x,y in [(36,355),(95,200),(180,90),(350,30),(440,140),(535,30),(685,75),(685,165),(780,150),(850,280),(700,445),(600,455),(655,562),(590,578),(455,468),(415,468),(380,535),(222,584),(212,568),(320,438),(200,458)]],'mekar')
potong((80,510,180,640),[(0,0),(82,0),(82,92),(64,107),(30,107),(0,92)],'kuncup')
i=load('lebar').convert('RGB'); w,h=i.size; a=i.crop((0,int(h*.6),w,h)) # dicerminkan agar bisa diulang ke bawah tanpa sambungan
t=Image.new('RGB',(w,a.height*2)); t.paste(a,(0,0)); t.paste(a.transpose(Image.FLIP_TOP_BOTTOM),(0,a.height)); save(t,'air',1536,72)

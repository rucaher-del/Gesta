# Genera los iconos y las portadas nativas a partir del escudo de Kalura. Uso: python3 scripts/iconos.py
import math
import os

from PIL import Image, ImageDraw

MOVIL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = f'{MOVIL}/android/app/src/main/res'
XCA = f'{MOVIL}/ios/App/App/Assets.xcassets'
CREMA, MARRON, ROSA = (255, 250, 245), (31, 16, 12), (233, 163, 185)
DENSIDADES = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}


def escudo(n, alto, fondo=None, mono=False):
    """Lienzo n x n con el escudo centrado; alto = fracción del lienzo que ocupa la rejilla de 40 unidades."""
    s = n * 4 if n < 1500 else n
    im = Image.new('RGBA', (s, s), (*fondo, 255) if fondo else (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    lado = alto * s
    m = (s - lado) / 2

    def p(x, y):
        return (m + x / 40 * lado, m + y / 40 * lado)

    borde = [p(20, 2), p(34, 9), p(34, 21)]
    borde += [p(34 - 14 * t / 20, 21 + 17 * math.sin(t / 20 * math.pi / 2)) for t in range(1, 21)]
    borde += [p(20 - 14 * t / 20, 38 - 17 * (1 - math.cos(t / 20 * math.pi / 2))) for t in range(1, 21)]
    borde.append(p(6, 9))
    hueco = (0, 0, 0, 0) if mono else (*CREMA, 255)
    d.polygon(borde, fill=(255, 255, 255, 255) if mono else (*MARRON, 255))
    d.polygon([p(20, 9), p(22, 22), p(20, 30), p(18, 22)], fill=hueco)
    d.rounded_rectangle([*p(13, 20), *p(27, 23)], radius=lado / 60, fill=hueco if mono else (*ROSA, 255))
    return im.resize((n, n), Image.LANCZOS) if s != n else im


def guardar(im, ruta, alfa=True):
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    (im if alfa else im.convert('RGB')).save(ruta, optimize=True)


# iOS: sin transparencia, Apple rechaza los iconos con canal alfa
guardar(escudo(1024, .72, CREMA), f'{XCA}/AppIcon.appiconset/AppIcon-512@2x.png', alfa=False)
portada = escudo(2732, .14, CREMA)
for sufijo in ('', '-1', '-2'):
    guardar(portada, f'{XCA}/Splash.imageset/splash-2732x2732{sufijo}.png', alfa=False)

# Android: icono adaptable (108 dp, zona segura de 66 dp), clásico, monocromo y de aviso
for d, k in DENSIDADES.items():
    n = round(108 * k)
    guardar(escudo(n, .5), f'{RES}/mipmap-{d}/ic_launcher_foreground.png')
    guardar(escudo(n, .5, mono=True), f'{RES}/mipmap-{d}/ic_launcher_monochrome.png')
    n = round(48 * k)
    for nombre in ('ic_launcher', 'ic_launcher_round'):
        im = escudo(n, .62, CREMA)
        mascara = Image.new('L', (n * 4, n * 4), 0)
        dm = ImageDraw.Draw(mascara)
        if nombre.endswith('round'):
            dm.ellipse([0, 0, n * 4 - 1, n * 4 - 1], fill=255)
        else:
            dm.rounded_rectangle([0, 0, n * 4 - 1, n * 4 - 1], radius=n * .8, fill=255)
        im.putalpha(mascara.resize((n, n), Image.LANCZOS))
        guardar(im, f'{RES}/mipmap-{d}/{nombre}.png')
    guardar(escudo(round(24 * k), .95, mono=True), f'{RES}/drawable-{d}/ic_stat_kalura.png')

# Google Play
guardar(escudo(512, .72, CREMA), f'{MOVIL}/tienda/icono-play-512.png', alfa=False)

"""Baixa do PokeAPI/sprites as imagens que vão dentro do APK. Uso: python3 baixar_sprites.py PASTA
Precisa do Pillow. As imagens grandes (home) são reduzidas e convertidas para WebP."""
import io, sys, time, pathlib, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'
DESTINO = pathlib.Path(sys.argv[1])
NUMS = list(range(1, 1026))

def baixar(caminho):
    grande = caminho.startswith('other/home/')
    arq = DESTINO / (caminho.replace('.png', '.webp') if grande else caminho)
    if arq.exists():
        return None
    for tentativa in range(4):
        try:
            dados = urllib.request.urlopen(BASE + caminho, timeout=60).read()
            break
        except Exception as e:
            if getattr(e, 'code', None) == 404 or tentativa == 3:
                return caminho
            time.sleep(2 ** tentativa)
    arq.parent.mkdir(parents=True, exist_ok=True)
    if grande:
        img = Image.open(io.BytesIO(dados)).convert('RGBA')
        img.thumbnail((256, 256), Image.LANCZOS)
        img.save(arq, 'WEBP', quality=80)
    else:
        arq.write_bytes(dados)

lista = [f'{p}{n}.png' for p in ('', 'shiny/', 'other/home/', 'other/home/shiny/') for n in NUMS]
lista += ['10077.png', '10078.png', 'shiny/10077.png', 'shiny/10078.png']  # Kyogre e Groudon Primal
with ThreadPoolExecutor(16) as ex:
    faltando = [c for c in ex.map(baixar, lista) if c]
print(f'{len(lista) - len(faltando)} imagens prontas, {len(faltando)} indisponíveis: {faltando[:20]}')

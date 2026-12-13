"""Prépare une image pour le site : la réduit à une largeur donnée et l'enregistre en WebP.

Usage :  python3 scripts/convert_image.py <image d'origine> <fichier .webp à créer> <largeur en pixels> [qualité]

Exemples :
    python3 scripts/convert_image.py photo.jpg images/photos/concert-2026.webp 1600
    python3 scripts/convert_image.py pochette.png images/photos/pochette.webp 700 82

Règles : 1600 px de large au maximum (700 px pour une pochette), moins de 300 Ko, nom en minuscules
sans espace ni accent. Qualité 80 par défaut (de 1 à 100). Les fichiers d'origine en haute définition
vont dans images/hd/. Nécessite Pillow : pip install pillow
"""
import io
import sys
from pathlib import Path

from PIL import Image, ImageCms


def convert(source, destination, width, quality=80):
    image = Image.open(source)
    # Photos prises avec un profil de couleur (Display P3 par exemple) : on convertit en sRGB, comme le web
    profile = image.info.get('icc_profile')
    has_alpha = 'A' in image.getbands()
    if profile:
        alpha = image.getchannel('A') if has_alpha else None
        image = ImageCms.profileToProfile(image.convert('RGB'), ImageCms.ImageCmsProfile(io.BytesIO(profile)),
                                          ImageCms.createProfile('sRGB'), outputMode='RGB')
        if alpha:
            image.putalpha(alpha)
    # Les logos et images avec transparence gardent leur canal alpha, les photos passent en RVB
    image = image.convert('RGBA' if has_alpha else 'RGB')
    if image.width > width:
        height = round(image.height * width / image.width)
        image = image.resize((width, height), Image.LANCZOS)
    Path(destination).parent.mkdir(parents=True, exist_ok=True)
    image.save(destination, 'WEBP', quality=quality, method=6)
    size_kb = Path(destination).stat().st_size / 1024
    print(f'{destination}: {image.width}x{image.height}, {size_kb:.0f} Ko')


if __name__ == '__main__':
    if len(sys.argv) not in (4, 5):
        sys.exit(__doc__)
    convert(sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]) if len(sys.argv) == 5 else 80)

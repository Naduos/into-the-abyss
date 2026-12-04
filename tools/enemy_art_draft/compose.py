import sys
from PIL import Image, ImageDraw, ImageFont
biome, sheet, bold, bnew, out = sys.argv[1:6]
S = Image.open(sheet).convert('RGB'); bo = Image.open(bold).convert('RGB').crop((0,175,1280,515)); bn = Image.open(bnew).convert('RGB').crop((0,175,1280,515))
W = max(S.width, 1280); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
H = 40 + S.height + 2*(bn.height+36) + 10
im = Image.new('RGB', (W, H), (26,22,32)); d = ImageDraw.Draw(im)
d.text((12,10), f'{biome}: je Feld links ALT, rechts NEU (Entwurf)', fill=(240,230,200), font=F); im.paste(S, (0,40))
y = 40 + S.height + 6; d.text((12,y), 'Kampfszene NEU (Spielgröße)', fill=(140,230,140), font=F); im.paste(bn, ((W-1280)//2, y+30)); y += bn.height + 36
d.text((12,y), 'Kampfszene ALT', fill=(230,150,140), font=F); im.paste(bo, ((W-1280)//2, y+30))
im.save(out); print(out, im.size)

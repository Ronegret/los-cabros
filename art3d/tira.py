import sys, glob; from PIL import Image
d, out, cols, *cl = sys.argv[1:]; fs = [f for c in cl for f in sorted(glob.glob(f'{d}/{c}_[0-9][0-9].png'))]; cols = int(cols); n = Image.open(fs[0]).width; a, b, c2, d2 = int(n * .12), int(n * .1), int(n * .88), int(n * .93); W, H = c2 - a, d2 - b; M = Image.new('RGB', (W * cols, H * -(-len(fs) // cols)), (58, 40, 36))
for i, f in enumerate(fs): im = Image.open(f).convert('RGBA').crop((a, b, c2, d2)); M.paste(im, (i % cols * W, i // cols * H), im)
M.save(out)

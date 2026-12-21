#!/usr/bin/env python3
"""QA parity diff: compare two capture dirs (baseline vs React port) entry by
entry. Writes highlighted diff images for every failing entry into <out>/diff/.

usage: python3 scripts/qa-diff.py <dirA> <dirB> [diffDir]
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops

A, B = Path(sys.argv[1]), Path(sys.argv[2])
DIFF = Path(sys.argv[3]) if len(sys.argv) > 3 else B.parent / 'diff'
DIFF.mkdir(parents=True, exist_ok=True)

THRESH = 16  # per-channel absolute difference considered a real pixel diff
MAX_PCT = 0.02  # % of pixels allowed to differ (sub-pixel noise)


def main():
    names = sorted(p.stem for p in A.glob('*.png'))
    fails, sizes, identical = [], [], 0
    for name in names:
        pa, pb = A / f'{name}.png', B / f'{name}.png'
        if not pb.exists():
            fails.append((name, 'missing in B'))
            continue
        ia, ib = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
        if ia.size != ib.size:
            fails.append((name, f'size {ia.size} vs {ib.size}'))
            continue
        sizes.append(ia.size)
        diff = ImageChops.difference(ia, ib)
        hist = diff.convert('L').histogram()
        total = ia.size[0] * ia.size[1]
        # pixels whose max channel delta exceeds THRESH: approximate via
        # channel-wise masks (exact and cheap enough at these sizes)
        r1, g1, b1 = ia.split()
        r2, g2, b2 = ib.split()
        mask = ImageChops.lighter(
            ImageChops.lighter(
                ImageChops.difference(r1, r2).point(lambda v: 255 if v > THRESH else 0),
                ImageChops.difference(g1, g2).point(lambda v: 255 if v > THRESH else 0),
            ),
            ImageChops.difference(b1, b2).point(lambda v: 255 if v > THRESH else 0),
        )
        ndiff = sum(1 for px in mask.getdata() if px)
        pct = 100.0 * ndiff / total
        if pct == 0:
            identical += 1
        elif pct > MAX_PCT:
            fails.append((name, f'{pct:.3f}% pixels differ ({ndiff}px)'))
            box = mask.getbbox()
            vis = Image.merge('RGB', (mask, Image.new('L', mask.size, 0), Image.new('L', mask.size, 0)))
            vis.save(DIFF / f'{name}.png')
            if box:
                print(f'  {name}: diff bbox {box}')
    print(f'compared {len(names)} entries: {identical} identical, {len(fails)} failing')
    for name, why in fails:
        print(f'FAIL {name}: {why}')
    sys.exit(1 if fails else 0)


main()
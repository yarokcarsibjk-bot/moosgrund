#!/bin/bash
# usage: sheet.sh out.jpg in1 in2 ... (3 per row, each scaled to 360 wide)
out=$1; shift
python3 - "$out" "$@" <<'PY'
import sys
from PIL import Image, ImageDraw
out, ins = sys.argv[1], sys.argv[2:]
ims=[Image.open(p).convert('RGB').resize((360,640)) for p in ins]
cols=min(3,len(ims)); rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(cols*364,rows*664),'white'); d=ImageDraw.Draw(S)
for i,(im,p) in enumerate(zip(ims,ins)):
    x,y=(i%cols)*364,(i//cols)*664; S.paste(im,(x,y)); d.text((x+4,y+644),p.split('/')[-1],fill='black')
S.save(out,quality=85)
PY

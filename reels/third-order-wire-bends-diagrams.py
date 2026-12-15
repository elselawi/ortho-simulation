"""Fit the user's detailed SVG artwork into dedicated and compact reel layouts.
The SVG geometry is preserved; the anatomical direction is supplied by the text,
not inferred from the generic rotation arrow in the artwork.
"""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
out=Path('recordings/third-order-wire-bends/diagrams')
out.mkdir(parents=True,exist_ok=True)
art=Image.open(out/'supplied-tweed.png').convert('RGB')
fontpath='/System/Library/Fonts/Supplemental/Arial.ttf'
navy='#0c1828'
def text(draw,xy,s,size=30,color='white'):
    draw.text(xy,s,font=ImageFont.truetype(fontpath,size),fill=color)
def contain(im,box):
    copy=im.copy();copy.thumbnail(box,Image.Resampling.LANCZOS);return copy
# Large diagram-only view: complete 4:3 canvas, no added cropping or stretching.
for name,title,lines in [
 ('wire','RECTANGULAR WORKING WIRE',['TMA or stainless steel','0.017 x 0.025 in  |  0.019 x 0.025 in','Match the wire section to the bracket slot.']),
 ('grip','ISOLATE THE WORKING SPAN',['Hold the main arch steady.','Keep adjacent wire segments flat and passive.','Apply the twist only within the controlled span.'])]:
    im=Image.new('RGB',(1080,1270),navy);d=ImageDraw.Draw(im)
    text(d,(48,35),'THIRD-ORDER WIRE BENDS',25,'#72b9d9')
    text(d,(48,84),title,39)
    fitted=contain(art,(984,738));im.paste(fitted,((1080-fitted.width)//2,190))
    d=ImageDraw.Draw(im)
    for i,line in enumerate(lines):text(d,(48,980+i*62),line,32,'#dbe8f3')
    im.save(out/(name+'.png'))
# Small reference above the root-movement view; never cover the roots or captions.
for name,direction in [('lingual','LINGUAL'),('labial','LABIAL')]:
    im=Image.new('RGB',(1000,440),navy);thumb=contain(art,(520,390));im.paste(thumb,(14,(440-thumb.height)//2));d=ImageDraw.Draw(im)
    text(d,(560,45),'LOCAL SPAN TWIST',24,'#72b9d9')
    text(d,(560,105),'INCISAL EDGE',27)
    text(d,(560,150),direction,41,'#78e2b5')
    text(d,(560,235),'ROOT MOVEMENT',27)
    text(d,(560,280),direction,41,'#78e2b5')
    text(d,(560,365),'Technique reference',22,'#b8c8da')
    im.save(out/(name+'.png'))
# Separate terminal-retention concept; the supplied illustration depicts local torsion.
im=Image.new('RGB',(1000,440),navy);d=ImageDraw.Draw(im)
text(d,(30,20),'DISTAL RETENTION',24,'#72b9d9')
text(d,(30,65),'CINCH DISTAL WIRE ENDS',36)
text(d,(30,120),'Help limit forward wire migration and crown flare.',28)
d.line([(150,230),(150,310),(300,360),(700,360),(850,310),(850,230)],fill='#c6d5e0',width=12)
d.line([(150,230),(150,190),(195,190),(195,235)],fill='#6de4b2',width=12)
d.line([(850,230),(850,190),(805,190),(805,235)],fill='#6de4b2',width=12)
text(d,(320,230),'DISTAL END CINCHES',28,'#6de4b2')
im.save(out/'cinch.png')

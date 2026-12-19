# SPDX-License-Identifier: GPL-3.0-or-later
# Copyright (C) 2026 Robert Nisipeanu
# UkrApps: new cluster dial and navigation cursor, transparent BMW tile.
import math
import sys
from PIL import Image, ImageDraw

S = 6
img = Image.new("RGBA", (140*S, 140*S))
draw = ImageDraw.Draw(img)

def point(angle, radius):
    a = math.radians(angle)
    return (round((70+radius*math.cos(a))*S), round((78+radius*math.sin(a))*S))

def arc(start, end, radius, width, color):
    draw.line([point(i, radius) for i in range(start, end+1)], fill=color, width=width*S)
    r = width*S//2
    for angle in (start, end):
        x, y = point(angle, radius)
        draw.ellipse((x-r, y-r, x+r, y+r), fill=color)

def shape(points, color):
    draw.polygon([(x*S,y*S) for x,y in points], fill=color)

arc(154, 326, 48, 7, '#52dfff')
arc(338, 386, 48, 7, '#328aff')
for angle in range(162, 380, 18):
    draw.line([point(angle, 39), point(angle, 32 if angle%54==0 else 35)],
              fill='#d6f8ff', width=3*S)
shape([(70,50),(97,107),(70,94),(43,107)], '#f8fcff')
shape([(70,50),(97,107),(70,94)], '#9cecff')
img.resize((140,140), Image.Resampling.LANCZOS).save(sys.argv[1])

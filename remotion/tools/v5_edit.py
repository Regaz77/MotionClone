#!/usr/bin/env python3
"""The V5 edit (composition ShanKikonV5): the film cut to the third soundtrack
(public/v5/voiceover.mp3, 4:17, the script read slower over music), with a new opening
built in the manner of the church's reference opening (FHC_Cinematic_Opening_V4.mp4):
the words of the first lines appear one by one as they are read, over a dawn sky, the
Dzukou valley, the pastor, the laying on of hands, a globe, two prints of 2002 and Kohima.

Every boundary is a frame of the soundtrack at 30000/1001 fps, set on a word of the reading.
Writes src/v5/edit.json (read by src/v5/FilmV5.tsx and by tools/build_sfx_t7.py, CUT=v5)
and checks that no footage plays twice and no photograph appears twice.

    python3 tools/v5_edit.py

Shots: as V4 (tools/v4_edit.py), plus
  img    may carry `crop` [x, y, w, h] as fractions of the photograph: the part to show
  sky    the dawn sky of the first line
  globe  the earth, arcs going out from Kohima to the nations
  archive  two prints of 2002 on a dark ground (then the abandoned building)
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LEN = 7708  # 257.19 s of soundtrack

F = lambda n: f'sk_folder/img/u{n}.jpg'
V = lambda n: f'sk_folder/vid/{n}.mp4'
P26 = 'plate26.mp4'
DZ = 'v4/dzukou.mp4'
P26_BAR = [310, 90, 1610, 906]
AERIAL = [0, 72, 1776, 999]


def pr(src, w, h, x, y, rot, dx, depth=1.0):
    """a print: its box (w, h) at (x, y), turned `rot` degrees, drifting `dx` px over the scene"""
    return dict(src=src, w=w, h=h, x=x, y=y, rot=rot, dx=dx, depth=depth)


# fuller layouts than V4's: large prints that fill the frame, drifting only a little
PRINTS = {
    'build': [
        pr('img/con1.jpg', 980, 550, 90, 70, -2.5, 30, 0.8),
        pr('img/con7.jpg', 600, 584, 1190, 90, 3, -24, 0.85),
        pr('img/con4.jpg', 940, 527, 640, 470, 1.8, -36, 1),
    ],
    'grace': [
        pr(F(62), 1060, 707, 120, 200, -2, 28, 0.85),
        pr('img/ph_grace.jpg', 640, 701, 1120, 150, 2.5, -30, 1),
    ],
    'power': [pr('img/ph_power.jpg', 1400, 813, 260, 130, 1.2, -40, 1)],
    'evang': [
        pr('img/ev2.jpg', 470, 790, 110, 150, -3, 26, 0.85),
        pr(F(24), 1000, 667, 520, 330, 1.5, -24, 1),
        pr('img/ev1.jpg', 900, 363, 900, 70, 2.5, -34, 0.9),
    ],
    'campus': [
        dict(file='plate.mp4', crop=[64, 199, 654, 370], start=1002, w=900, h=510, x=90, y=80, rot=-2.5, dx=30, depth=0.85),
        dict(file='plate.mp4', crop=[1491, 404, 392, 458], start=1002, w=520, h=607, x=1290, y=120, rot=3, dx=-26, depth=0.9),
        dict(file='plate.mp4', crop=[772, 204, 664, 362], start=1002, w=960, h=523, x=500, y=500, rot=1.8, dx=-34, depth=1),
    ],
    'branch': [
        pr('img/mosaic40.jpg', 1240, 670, 340, 150, -1.5, -30, 0.9),
        pr(F(74), 600, 450, 1240, 560, 3, -22, 1),
        pr('img/ev5.jpg', 820, 317, 80, 690, -2, 30, 1),
    ],
    'super': [
        pr('img/sup_left.jpg', 1060, 666, 90, 120, -2, 30, 0.9),
        pr('img/sup_right.jpg', 760, 727, 1080, 260, 2.5, -30, 1),
    ],
    'pastor': [
        pr(F(33), 1080, 720, 90, 110, -1.5, 30, 0.9),
        pr(F(51), 820, 547, 1000, 440, 2.5, -30, 1),
    ],
    'asia': [
        pr('img/ev3.jpg', 520, 854, 200, 110, -3, 26, 0.9),
        pr('img/ev4.jpg', 1000, 772, 760, 160, 2, -30, 1),
    ],
    'leaders': [
        pr(F(63), 900, 600, 80, 80, 2, 30, 0.85),
        pr(F(64), 860, 573, 1000, 60, -2.5, -24, 0.85),
        pr(F(60), 1060, 574, 430, 470, -1.5, -20, 1),
    ],
}


def vid(a, b, src, start=0, crop=None):
    return dict(a=a, b=b, k='vid', src=src, start=start, **({'crop': crop} if crop else {}))


def img(a, b, src, crop=None):
    return dict(a=a, b=b, k='img', src=src, **({'crop': crop} if crop else {}))


def old(a, b, start):
    return dict(a=a, b=b, k='old', start=start)


def prints(a, b, name):
    return dict(a=a, b=b, k='prints', set=name)


def scene(a, b, k):
    return dict(a=a, b=b, k=k)


# the photographs marked to be reframed: the part of each to show (fractions, 16:9 in pixels)
CROP = {
    'con8': [0.18, 0.30, 0.563, 0.70],   # the empty wall above
    39: [0.07, 0.27, 0.853, 0.72],       # the stage lights above
    61: [0.20, 0.38, 0.734, 0.62],       # the empty top half
    72: [0.22, 0.15, 0.78, 0.658],       # the speaker blurred on the left
    41: [0.20, 0.33, 0.794, 0.67],       # the empty wall above
}

SHOTS = [
    # ---- the opening, after the reference: one word at a time ----
    # THERE IS AN APOSTOLIC MINISTRY RISING: the dawn
    scene(0, 94, 'sky'),
    # FROM THE MOUNTAINS OF NAGALAND: Dzukou
    vid(94, 156, DZ, 40),
    # CARRYING A MESSAGE OF GRACE
    img(156, 225, F(53)),
    # DEMONSTRATING THE POWER OF THE HOLY SPIRIT, AND BLESSING
    vid(225, 241, P26, 473), vid(241, 287, P26, 489), vid(287, 311, P26, 535), vid(311, 334, P26, 559),
    # THE NATIONS
    scene(334, 373, 'globe'),
    # ITS STORY BEGAN IN 2002 / 20 YOUNG MEN AND WOMEN / ONE SMALL ROOM / AN ABANDONED BUILDING
    scene(373, 618, 'archive'),
    # IN KOHIMA, NAGALAND, INDIA ... THE BEGINNING OF SOMETHING MUCH GREATER
    vid(618, 923, 'v4/kohima.mp4'),
    # ---- the film ----
    # UNDER THE LEADERSHIP OF PASTOR SHAN KIKON
    img(923, 973, F(38)), img(973, 1003, F(22)), img(1003, 1047, F(37)),
    # THAT SMALL GATHERING GREW INTO WHAT IS NOW KNOWN AS / FAITH HARVEST CHURCH
    img(1047, 1153, 'img/con8.jpg', CROP['con8']), vid(1153, 1209, 'plate.mp4', 392, AERIAL),
    # OPPOSITION CAME, CHALLENGES AROSE
    prints(1209, 1299, 'build'),
    # BUT NOTHING COULD STOP WHAT GOD HAD ORDAINED
    img(1299, 1347, F(42)), vid(1347, 1381, P26, 400),
    # WITH AN UNCOMPROMISING COMMITMENT TO THE WORD OF GOD
    old(1381, 1473, 1992), img(1473, 1525, F(27)),
    # A RADICAL MESSAGE OF GRACE AND FAITH BEGAN TO RESOUND
    prints(1525, 1668, 'grace'),
    # THE POWER OF GOD WAS DEMONSTRATED
    prints(1668, 1754, 'power'),
    # LIVES WERE TRANSFORMED
    old(1754, 1807, 587),
    # AND THE GIFTS OF THE HOLY SPIRIT WERE RELEASED
    vid(1807, 1827, V('clips1'), 634), old(1827, 1891, 2160),
    # WHAT BEGAN AS A SMALL FELLOWSHIP SOON BECAME A GROWING MOVEMENT
    old(1891, 1945, 746), img(1945, 2012, F(29)), img(2012, 2084, F(17)),
    # A PASSION FOR EVANGELISM, A BURDEN FOR THE LOST, A VISION FOR THE NATIONS
    prints(2084, 2257, 'evang'),
    # AND THE HARVEST FIELDS BEYOND NAGALAND BEGAN TO OPEN
    vid(2257, 2325, V('clips1'), 499), old(2325, 2358, 2745), vid(2358, 2392, P26, 366, P26_BAR),
    # TODAY THE STORY IS STILL UNFOLDING
    vid(2392, 2482, 'drone2.mp4', 0),
    # MORE THAN THREE THOUSAND PEOPLE GATHER EVERY WEEK
    img(2482, 2537, F(36)), img(2537, 2582, F(43)), img(2582, 2626, F(44)),
    # ACROSS FIVE CAMPUSES IN NAGALAND AND THROUGH ONLINE MINISTRY
    prints(2626, 2752, 'campus'),
    # MORE THAN SIXTY BRANCH CHURCHES ... THE FAMILY OF FAITH HARVEST CHURCHES
    prints(2752, 2924, 'branch'),
    # EXTENDING ACROSS INDIA, NEPAL AND MYANMAR
    img(2924, 2994, F(73)), img(2994, 3049, F(71)),
    # BUT THE VISION HAS NEVER BEEN LIMITED BY GEOGRAPHICAL BOUNDARIES
    vid(3049, 3123, 'drone2.mp4', 90), vid(3123, 3200, 'drone3.mp4', 0),
    # THE VISION IS THE NATIONS
    vid(3200, 3239, P26, 434, P26_BAR), img(3239, 3277, F(25)),
    # THROUGH THE FOUR MONTHS FAITH HARVEST BIBLE SCHOOL, MEN AND WOMEN ... THE GREAT HARVEST OF SOULS
    img(3277, 3352, F(14)), img(3352, 3427, F(15)), vid(3427, 3653, V('bible_school'), 0),
    # THROUGH THE THREE WEEKS SCHOOL OF THE SUPERNATURAL
    prints(3653, 3749, 'super'),
    # PASTORS AND LEADERS ARE TRAINED AND RELEASED ... THE REALITY OF GOD'S KINGDOM
    vid(3749, 4115, V('sots'), 140),
    # AT THE HEART OF THIS MOVEMENT IS THE MINISTRY OF PASTOR SHAN KIKON
    prints(4115, 4211, 'pastor'), old(4211, 4267, 2084),
    # CALLED AND ANOINTED TO TEACH THE WORD OF GOD AND MINISTER TO THE NATIONS
    old(4267, 4305, 2326), img(4305, 4360, F(46)), img(4360, 4424, F(32)),
    # HIS MINISTRY CARRIES A DISTINCTIVE EMPHASIS ON THE WORD, THE GRACE OF GOD AND THE POWER OF THE HOLY SPIRIT
    img(4424, 4484, F(31)), img(4484, 4549, F(50)), img(4549, 4613, F(52)), img(4613, 4673, F(66)),
    # THROUGH HEALINGS, DELIVERANCES AND THE MANIFESTATION OF SPIRITUAL GIFTS
    old(4673, 4791, 2543),
    # LIVES ARE BEING TOUCHED AND TRANSFORMED
    vid(4791, 4899, V('conf_clips'), 6),
    # ACROSS INDIA, NEPAL, MYANMAR AND OTHER NATIONS OF ASIA
    prints(4899, 5067, 'asia'),
    # GOD HAS OPENED DOORS THROUGH APOSTOLIC CONFERENCES
    img(5067, 5193, F(70)),
    # REVIVAL MEETINGS
    img(5193, 5233, F(28)),
    # CRUSADES AND LEADERSHIP SCHOOLS
    vid(5233, 5307, V('clips1'), 63),
    # HUNDREDS OF PASTORS AND LEADERS HAVE BEEN IMPACTED
    prints(5307, 5417, 'leaders'),
    # EQUIPPED AND STRENGTHENED TO FULFIL THEIR GOD-GIVEN ASSIGNMENTS
    vid(5417, 5479, V('clips1'), 0), old(5479, 5499, 2701), vid(5499, 5531, P26, 784), img(5531, 5568, F(21)),
    # AND THE JOURNEY IS FAR FROM OVER
    vid(5568, 5660, P26, 0),
    # MORE THAN TWENTY YEARS AGO A PROPHETIC WORD DECLARED WHAT GOD INTENDED TO DO
    vid(5660, 5732, P26, 294), img(5732, 5850, F(39), CROP[39]),
    # TODAY WE ARE WITNESSING THE UNFOLDING OF THAT VISION
    img(5850, 5891, F(16)), img(5891, 5941, F(23)), img(5941, 5979, F(18)),
    # WHAT BEGAN SO HUMBLY IN A SMALL ROOM IN KOHIMA
    vid(5979, 6058, P26, 196), img(6058, 6096, F(67)),
    # HAS BECOME A RIVER OF GRACE
    img(6096, 6174, F(20)),
    # A RIVER FLOWING FROM THE MOUNTAINS OF NAGALAND TO THE NATIONS: Dzukou again
    vid(6174, 6214, V('clips1'), 302), vid(6214, 6305, DZ, 117),
    # A RIVER BRINGING LIFE TO CHURCHES, STRENGTH TO LEADERS, HOPE TO COMMUNITIES
    img(6305, 6350, F(19)), img(6350, 6396, F(61), CROP[61]), img(6396, 6446, F(48)), img(6446, 6504, F(49)),
    # AND THE TRANSFORMING POWER OF THE GOSPEL TO THOUSANDS OF LIVES
    img(6504, 6566, F(40)), img(6566, 6595, F(47)), img(6595, 6629, F(45)), img(6629, 6662, F(72), CROP[72]),
    # FROM TWENTY YOUNG PEOPLE TO THOUSANDS
    img(6662, 6735, F(26)),
    # FROM ONE SMALL FELLOWSHIP TO A FAMILY OF CHURCHES
    img(6735, 6785, F(68)), img(6785, 6831, F(41), CROP[41]),
    # FROM THE MOUNTAINS OF NAGALAND: Dzukou's last shot
    vid(6831, 6900, DZ, 214),
    # TO THE HARVEST FIELDS OF THE NATIONS ... HIS PROMISES: the church cut's own ending,
    # its mark on the music's last bars (one laying-on-of-hands shot moved to EQUIPPED, one trimmed)
    vid(6900, 6943, P26, 582), vid(6943, 7095, P26, 632), vid(7095, LEN, P26, 816),
]

# ---- the opening's words, each appearing as it is read (frames of the soundtrack) ----
# a block is one title on one picture: rows of words; style s = small tracked caps, b = big bold;
# gold marks a word in the gold of the reference; out = when the block leaves
def row(y, style, words, x=960, align='center'):
    return dict(y=y, s=style, words=[dict(f=w[0], t=w[1], **({'gold': True} if len(w) > 2 and w[2] else {}))
                                     for w in words], x=x, align=align)


TITLES = [
    dict(a=0, out=90, rows=[
        row(318, 's', [(2, 'THERE'), (17, 'IS'), (23, 'AN')]),
        row(400, 'b', [(29, 'APOSTOLIC'), (50, 'MINISTRY')]),
        row(512, 'b', [(77, 'RISING', True)]),
    ]),
    dict(a=94, out=152, rows=[
        row(430, 's', [(94, 'FROM'), (100, 'THE'), (104, 'MOUNTAINS'), (123, 'OF')]),
        row(512, 'b', [(128, 'NAGALAND')]),
    ]),
    dict(a=156, out=222, rows=[
        row(760, 's', [(156, 'CARRYING', True), (171, 'A', True), (177, 'MESSAGE', True), (195, 'OF', True)]),
        row(842, 'b', [(204, 'GRACE')]),
    ]),
    dict(a=225, out=305, rows=[
        row(770, 'm', [(225, 'DEMONSTRATING'), (255, 'THE'), (261, 'POWER')]),
        row(842, 'm', [(271, 'OF'), (275, 'THE'), (281, 'HOLY'), (291, 'SPIRIT')]),
    ]),
    dict(a=309, out=332, rows=[row(785, 'm', [(309, 'AND'), (319, 'BLESSING')])]),
    dict(a=337, out=371, rows=[
        row(420, 's', [(337, 'THE')], x=470),
        row(500, 'b', [(344, 'NATIONS')], x=470),
    ]),
    dict(a=373, out=462, rows=[
        row(738, 's', [(373, 'ITS', True), (385, 'STORY', True), (399, 'BEGAN', True), (414, 'IN', True)]),
        row(820, 'b', [(420, '2002')]),
    ]),
    dict(a=466, out=526, rows=[
        row(770, 'b', [(468, '20')]),
        row(900, 's', [(483, 'YOUNG'), (498, 'MEN'), (508, 'AND'), (515, 'WOMEN')]),
    ]),
    dict(a=530, out=612, rows=[
        row(770, 'm', [(530, 'ONE'), (545, 'SMALL'), (560, 'ROOM')]),
        row(880, 's', [(575, 'AN'), (581, 'ABANDONED'), (602, 'BUILDING')]),
    ]),
    dict(a=618, out=760, rows=[
        row(470, 'b', [(618, 'IN'), (625, 'KOHIMA')]),
        row(600, 's', [(648, 'NAGALAND,'), (676, 'INDIA', True)]),
    ]),
]

# ---- the cards of the rest of the film: V4's, moved onto the same words of the new reading ----
_M = json.loads((Path('/tmp/claude-0/s/288308348316/scratchpad/v5/map.json')).read_text()) \
    if Path('/tmp/claude-0/s/288308348316/scratchpad/v5/map.json').exists() else None


def _remap(f):
    pts = _M
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x0 <= f <= x1:
            return round(y0 + (y1 - y0) * (f - x0) / max(1e-9, x1 - x0))
    return round(pts[-1][1])


def _cards_from_v4():
    import importlib.util
    spec = importlib.util.spec_from_file_location('v4', ROOT / 'tools' / 'v4_edit.py')
    v4 = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(v4)
    out = []
    for c in v4.CARDS:
        if c['a'] < 847:  # the opening's cards: its titles now
            continue
        d = dict(c)
        d['a'], d['b'] = _remap(c['a']), _remap(c['b'])
        d['lines'] = [[_remap(t), l] for t, l in c['lines']]
        out.append(d)
    return out


CARDS_FILE = ROOT / 'tools' / 'v5_cards.json'


def cards():
    """the cards, from tools/v5_cards.json once written (and reviewed), else remapped from V4"""
    if CARDS_FILE.exists():
        return json.loads(CARDS_FILE.read_text())
    return _cards_from_v4()


SRC_LEN = {DZ: 283, 'v4/kohima.mp4': 305, 'drone2.mp4': 164, 'drone3.mp4': 102, P26: 1429,
           'plate.mp4': 2898, V('clips1'): 675, V('sots'): 702, V('bible_school'): 226, V('conf_clips'): 114}


def check(CARDS):
    t = 0
    for s in SHOTS:
        assert s['a'] == t, f'gap or overlap at {t}: {s}'
        assert s['b'] > s['a'], s
        t = s['b']
    assert t == LEN, t
    spans = {}
    for s in SHOTS:
        if s['k'] == 'vid':
            key, a = s['src'], s['start']
        elif s['k'] == 'old':
            key, a = 'old', s['start']
        else:
            continue
        b = a + (s['b'] - s['a'])
        if key in SRC_LEN:
            assert b <= SRC_LEN[key] + 1, f'runs past the end of {key}: {s}'
        spans.setdefault(key, []).append((a, b, s['a']))
    for key, v in spans.items():
        v.sort()
        for (a0, b0, f0), (a1, b1, f1) in zip(v, v[1:]):
            assert a1 >= b0, f'{key} plays twice: {a0}-{b0} (film {f0}) and {a1}-{b1} (film {f1})'
    olds = [(s['start'], s['start'] + s['b'] - s['a']) for s in SHOTS if s['k'] == 'old']
    assert all(b <= 2898 for _, b in olds), olds
    # the archive scene's prints: ph_2002, con5, con6 (and a still of plate26's 2002 footage)
    used = [s['src'] for s in SHOTS if s['k'] == 'img'] + ['img/ph_2002.jpg', 'img/con5.jpg', 'img/con6.jpg']
    for name, ps in PRINTS.items():
        assert len(ps) <= 3, name
        used += [p['src'] for p in ps if 'src' in p]
    dup = {u for u in used if used.count(u) > 1}
    assert not dup, f'photographs used twice: {dup}'
    for c in CARDS:
        assert c['b'] > c['a'] and all(c['a'] <= l[0] < c['b'] for l in c['lines']), c
    for c0, c1 in zip(CARDS, CARDS[1:]):
        assert c1['a'] >= c0['b'], (c0, c1)
    assert CARDS[0]['a'] >= TITLES[-1]['out']


if __name__ == '__main__':
    CARDS = cards()
    check(CARDS)
    if not CARDS_FILE.exists():
        CARDS_FILE.write_text(json.dumps(CARDS, indent=0))
    out = ROOT / 'src' / 'v5' / 'edit.json'
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(dict(len=LEN, shots=SHOTS, cards=CARDS, prints=PRINTS, titles=TITLES), indent=1))
    print('wrote', out, len(SHOTS), 'shots', len(CARDS), 'cards')

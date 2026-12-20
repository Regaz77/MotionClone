#!/usr/bin/env python3
"""The V4 edit (composition ShanKikonV4): the picture and the cards, cut to the new soundtrack
(public/v4/voiceover.mp3, 3:44, the new script read over music).

Every boundary is a frame of the soundtrack at 30000/1001 fps, set on a word of the reading
(the word timings: tools/words.py). Writes src/v4/edit.json, read by src/v4/FilmV4.tsx and by
tools/build_sfx_t7.py (CUT=v4), and checks that no footage plays twice.

    python3 tools/v4_edit.py

Shots:
  vid    a clip from `start` (its own frames at the film's rate), at its own speed, muted
  img    a photograph, full frame, with a slow push
  old    the church cut's footage from frame `start` of its timeline (src/t7/FilmT7.tsx Footage:
         its cleaned plates, crops and holds), at its own speed
  prints photographs sliding past on the dark ground (at most three)
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LEN = 6706  # 223.755 s of soundtrack

F = lambda n: f'sk_folder/img/u{n}.jpg'
V = lambda n: f'sk_folder/vid/{n}.mp4'
P26 = 'plate26.mp4'
# the pastor's outdoor greeting and the concert in plate26 carry a dark bar down the left side
P26_BAR = [310, 90, 1610, 906]
AERIAL = [0, 72, 1776, 999]


def pr(src, w, h, y, x0, rot, speed, depth):
    return dict(src=src, w=w, h=h, y=y, x0=x0, rot=rot, speed=speed, depth=depth)


PRINTS = {
    'origins': [pr('img/ph_2002.jpg', 600, 600, 150, 150, 3, 1.6, 0.95)],
    'build': [
        pr('img/con1.jpg', 760, 430, 110, 160, -2.5, 4, 0.7),
        pr('img/con4.jpg', 700, 400, 560, 760, 2, 6, 0.95),
        pr('img/con7.jpg', 420, 410, 160, 1150, 3.5, 5, 0.85),
    ],
    'grace': [
        pr('img/ph_grace.jpg', 560, 620, 230, 700, -2, 1.4, 0.95),
        pr(F(53), 620, 410, 90, 60, 2.5, 2.4, 0.7),
    ],
    'power': [pr('img/ph_power.jpg', 820, 480, 110, 560, 1.5, 2.4, 0.95)],
    'evang': [
        pr('img/ev1.jpg', 760, 320, 100, 520, -2, 2.0, 0.85),
        pr('img/ev2.jpg', 330, 540, 380, 180, 3, 1.7, 0.7),
        pr(F(24), 560, 380, 300, 900, 1.5, 1.9, 1),
    ],
    'campus': 'CAMPUS_PRINTS',  # the original's campus page (src/rewind/Timeline.tsx), first three
    'branch': [
        pr('img/mosaic40.jpg', 1100, 610, 240, 420, -1.5, 1.0, 0.45),
        pr('img/ev5.jpg', 640, 270, 760, 100, 2, 2.6, 0.9),
        pr(F(74), 560, 420, 60, 1180, -3, 2.0, 0.8),
    ],
    'super': [
        pr('img/sup_left.jpg', 820, 520, 160, 180, -2, 1.8, 0.9),
        pr('img/sup_right.jpg', 600, 520, 400, 1120, 2.5, 2.6, 0.95),
    ],
    'pastor': [
        pr(F(33), 820, 540, 60, 360, -1.5, 1.8, 1),
        pr(F(51), 560, 380, 150, 1240, 2.5, 2.6, 0.8),
    ],
    'asia': [
        pr('img/ev3.jpg', 340, 560, 120, 300, -3, 1.6, 0.9),
        pr('img/ev4.jpg', 560, 430, 90, 860, 2, 2.0, 1),
    ],
    'leaders': [
        pr(F(60), 760, 430, 300, 560, -1.5, 2, 1),
        pr(F(63), 560, 370, 60, 120, 2, 2.6, 0.75),
        pr(F(64), 540, 360, 80, 1250, -2.5, 3, 0.8),
    ],
}


def vid(a, b, src, start=0, crop=None):
    return dict(a=a, b=b, k='vid', src=src, start=start, **({'crop': crop} if crop else {}))


def img(a, b, src):
    return dict(a=a, b=b, k='img', src=src)


def old(a, b, start):
    return dict(a=a, b=b, k='old', start=start)


def prints(a, b, name):
    return dict(a=a, b=b, k='prints', set=name)


SHOTS = [
    # THERE IS AN APOSTOLIC MINISTRY RISING FROM THE MOUNTAINS OF NAGALAND ... THE POWER OF THE HOLY SPIRIT
    vid(0, 283, 'v4/dzukou.mp4'),
    # AND BLESSING THE NATIONS
    vid(283, 364, 'drone3.mp4'),
    # ITS STORY BEGAN IN 2002
    prints(364, 454, 'origins'),
    # TWENTY YOUNG MEN AND WOMEN, ONCE A SMALL ROOM: the church's 2002 footage
    vid(454, 540, P26, 110),
    # AN ABANDONED BUILDING
    img(540, 566, 'img/con5.jpg'), img(566, 593, 'img/con6.jpg'),
    # IN KOHIMA, NAGALAND, INDIA ... THE BEGINNING OF SOMETHING MUCH GREATER
    vid(593, 847, 'v4/kohima.mp4'),
    # UNDER THE LEADERSHIP OF PASTOR SHAN KIKON
    img(847, 890, F(38)), img(890, 935, F(22)), img(935, 969, F(37)),
    # THAT SMALL GATHERING GREW INTO WHAT IS NOW KNOWN AS / FAITH HARVEST CHURCH
    img(969, 1023, 'img/con8.jpg'), vid(1023, 1072, 'plate.mp4', 392, AERIAL),
    # OPPOSITION CAME, CHALLENGES AROSE
    prints(1072, 1163, 'build'),
    # BUT NOTHING COULD STOP WHAT GOD HAD ORDAINED
    img(1163, 1218, F(42)), vid(1218, 1252, P26, 400),
    # WITH AN UNCOMPROMISING COMMITMENT TO THE WORD OF GOD
    old(1252, 1344, 1992),
    # A RADICAL MESSAGE OF GRACE AND FAITH BEGAN TO RESOUND
    prints(1344, 1458, 'grace'),
    # THE POWER OF GOD WAS DEMONSTRATED
    prints(1458, 1528, 'power'),
    # LIVES WERE TRANSFORMED
    old(1528, 1582, 587),
    # AND THE GIFTS OF THE HOLY SPIRIT WERE RELEASED
    vid(1582, 1602, V('clips1'), 634), old(1602, 1659, 2160),
    # WHAT BEGAN AS A SMALL FELLOWSHIP SOON BECAME A GROWING MOVEMENT
    old(1659, 1713, 746), img(1713, 1752, F(29)), img(1752, 1790, F(17)),
    # A PASSION FOR EVANGELISM, A BURDEN FOR THE LOST, A VISION FOR THE NATIONS
    prints(1790, 1959, 'evang'),
    # AND THE HARVEST FIELDS BEYOND NAGALAND BEGAN TO OPEN
    vid(1959, 2027, V('clips1'), 499), old(2027, 2060, 2745),
    # TODAY THE STORY IS STILL UNFOLDING
    vid(2060, 2094, P26, 366, P26_BAR), vid(2094, 2164, 'drone2.mp4', 0),
    # MORE THAN THREE THOUSAND PEOPLE GATHER EVERY WEEK
    img(2164, 2196, F(36)), img(2196, 2228, F(43)), img(2228, 2258, F(44)),
    # ACROSS FIVE CAMPUSES IN NAGALAND AND THROUGH ONLINE MINISTRY
    prints(2258, 2356, 'campus'),
    # MORE THAN SIXTY BRANCH CHURCHES ARE NOW PART OF THE FAMILY OF FAITH HARVEST CHURCHES
    prints(2356, 2497, 'branch'),
    # EXTENDING ACROSS INDIA, NEPAL AND MYANMAR
    img(2497, 2545, F(73)), img(2545, 2588, F(71)),
    # BUT THE VISION HAS NEVER BEEN LIMITED BY GEOGRAPHICAL BOUNDARIES
    vid(2588, 2662, 'drone2.mp4', 90), img(2662, 2708, F(21)),
    # THE VISION IS THE NATIONS
    vid(2708, 2747, P26, 434, P26_BAR), img(2747, 2779, F(25)),
    # THROUGH THE FOUR MONTHS FAITH HARVEST BIBLE SCHOOL ... THE GREAT HARVEST OF SOULS
    img(2779, 2876, F(14)), vid(2876, 3102, V('bible_school'), 0),
    # THROUGH THE THREE WEEKS SCHOOL OF THE SUPERNATURAL
    prints(3102, 3178, 'super'),
    # PASTORS AND LEADERS ARE TRAINED AND RELEASED ... THE REALITY OF GOD'S KINGDOM: one run of the clip
    vid(3178, 3466, V('sots'), 140),
    # AT THE HEART OF THIS MOVEMENT IS THE MINISTRY OF PASTOR SHAN KIKON
    prints(3466, 3548, 'pastor'), old(3548, 3604, 2084),
    # CALLED AND ANOINTED TO TEACH THE WORD OF GOD AND MINISTER TO THE NATIONS
    old(3604, 3642, 2326), img(3642, 3681, F(46)), img(3681, 3720, F(32)),
    # HIS MINISTRY CARRIES A DISTINCTIVE EMPHASIS ON THE WORD, THE GRACE OF GOD AND THE POWER OF THE HOLY SPIRIT
    img(3720, 3762, F(31)), img(3762, 3809, F(50)), img(3809, 3868, F(52)), img(3868, 3924, F(66)),
    # THROUGH HEALINGS, DELIVERANCES AND THE MANIFESTATION OF SPIRITUAL GIFTS
    old(3924, 4042, 2543),
    # LIVES ARE BEING TOUCHED AND TRANSFORMED
    vid(4042, 4127, V('conf_clips'), 6),
    # ACROSS INDIA, NEPAL, MYANMAR AND OTHER NATIONS OF ASIA
    prints(4127, 4280, 'asia'),
    # GOD HAS OPENED DOORS THROUGH APOSTOLIC CONFERENCES
    img(4280, 4379, F(70)),
    # REVIVAL MEETINGS
    img(4379, 4417, F(28)),
    # CRUSADES AND LEADERSHIP SCHOOLS
    vid(4417, 4491, V('clips1'), 63),
    # HUNDREDS OF PASTORS AND LEADERS HAVE BEEN IMPACTED
    prints(4491, 4585, 'leaders'),
    # EQUIPPED AND STRENGTHENED TO FULFIL THEIR GOD-GIVEN ASSIGNMENTS
    vid(4585, 4629, V('clips1'), 0), old(4629, 4649, 2701), vid(4649, 4695, P26, 489), vid(4695, 4711, P26, 473),
    # AND THE JOURNEY IS FAR FROM OVER
    vid(4711, 4801, P26, 0),
    # MORE THAN TWENTY YEARS AGO A PROPHETIC WORD DECLARED WHAT GOD INTENDED TO DO
    vid(4801, 4873, P26, 294), img(4873, 4961, F(39)),
    # TODAY WE ARE WITNESSING THE UNFOLDING OF THAT VISION: the 25th anniversary
    img(4961, 5001, F(16)), img(5001, 5049, F(23)), img(5049, 5088, F(18)),
    # WHAT BEGAN SO HUMBLY IN A SMALL ROOM IN KOHIMA
    vid(5088, 5155, P26, 196), img(5155, 5187, F(67)),
    # HAS BECOME A RIVER OF GRACE
    img(5187, 5256, F(20)),
    # A RIVER FLOWING FROM THE MOUNTAINS OF NAGALAND TO THE NATIONS
    vid(5256, 5383, V('clips1'), 302),
    # A RIVER BRINGING LIFE TO CHURCHES, STRENGTH TO LEADERS, HOPE TO COMMUNITIES
    img(5383, 5420, F(19)), img(5420, 5456, F(61)), img(5456, 5498, F(48)), img(5498, 5544, F(49)),
    # AND THE TRANSFORMING POWER OF THE GOSPEL TO THOUSANDS OF LIVES
    img(5544, 5589, F(40)), img(5589, 5617, F(47)), img(5617, 5642, F(45)), img(5642, 5666, F(72)),
    # FROM TWENTY YOUNG PEOPLE TO THOUSANDS
    vid(5666, 5690, P26, 535), img(5690, 5749, F(26)),
    # FROM ONE SMALL FELLOWSHIP TO A FAMILY OF CHURCHES
    img(5749, 5800, F(68)), vid(5800, 5823, P26, 559), img(5823, 5859, F(41)),
    # FROM THE MOUNTAINS OF NAGALAND TO THE HARVEST FIELDS OF THE NATIONS ... HIS PROMISES:
    # the church cut's own footage from here to its end, unbroken, its mark on the music's last bars
    vid(5859, LEN, P26, 582),
]

# the cards: one big figure and a lowercase line, every word from the reading
CARDS = [
    dict(a=80, b=205, fig='NAGALAND', lines=[[80, 'rising from the mountains of']], big=True),
    dict(a=380, b=454, fig='2002', lines=[[380, 'its story began in']]),
    dict(a=456, b=540, fig='20', lines=[[456, 'young men and women']]),
    dict(a=600, b=760, fig='KOHIMA', lines=[[600, 'nagaland · india']], big=True),
    dict(a=862, b=969, fig='SHAN KIKON', lines=[[862, 'under the leadership of pastor']]),
    dict(a=1025, b=1072, fig='FAITH HARVEST', lines=[[1025, 'church']]),
    dict(a=1074, b=1160, fig='OPPOSITION', lines=[[1074, 'came'], [1117, 'challenges arose']]),
    dict(a=1266, b=1344, fig='THE WORD', lines=[[1266, 'an uncompromising commitment to'], [1314, 'of god']]),
    dict(a=1350, b=1458, fig='GRACE', lines=[[1350, 'a radical message of'], [1398, 'and faith']]),
    dict(a=1462, b=1528, fig='POWER', lines=[[1462, 'of god'], [1496, 'was demonstrated']]),
    dict(a=1584, b=1659, fig='GIFTS', lines=[[1584, 'of the holy spirit'], [1629, 'were released']]),
    dict(a=1748, b=1790, fig='MOVEMENT', lines=[[1748, 'a growing']]),
    dict(a=1800, b=1900, fig='EVANGELISM', lines=[[1800, 'a passion for'], [1850, 'a burden for the lost']]),
    dict(a=1902, b=1959, fig='NATIONS', lines=[[1902, 'a vision for the']]),
    dict(a=1970, b=2058, fig='HARVEST FIELDS', lines=[[1970, 'beyond nagaland']]),
    dict(a=2074, b=2160, fig='TODAY', lines=[[2074, 'the story is still unfolding']]),
    dict(a=2166, b=2256, fig='3000+', lines=[[2166, 'people gather every week']], big=True),
    dict(a=2260, b=2354, fig='5 CAMPUSES', lines=[[2260, 'in nagaland'], [2307, 'and through online ministry']], big=True),
    dict(a=2362, b=2497, fig='60 BRANCH CHURCHES', lines=[[2362, 'more than'], [2423, 'part of the family of faith harvest churches']], big=True),
    dict(a=2514, b=2545, fig='INDIA', lines=[]),
    dict(a=2545, b=2567, fig='NEPAL', lines=[]),
    dict(a=2567, b=2600, fig='MYANMAR', lines=[]),
    dict(a=2640, b=2706, fig='BOUNDARIES', lines=[[2640, 'never limited by geographical']]),
    dict(a=2710, b=2779, fig='NATIONS', lines=[[2710, 'the vision is the']], big=True),
    dict(a=2790, b=3100, fig='BIBLE SCHOOL', lines=[[2790, 'four months · faith harvest'], [2884, "grounded in the truths of god's word"], [3019, 'equipped for the great harvest of souls']]),
    dict(a=3106, b=3330, fig='SUPERNATURAL', lines=[[3106, 'three weeks · school of the'], [3178, 'pastors and leaders trained and released']]),
    dict(a=3400, b=3466, fig='KINGDOM', lines=[[3400, "the reality of god's"]]),
    dict(a=3520, b=3600, fig='SHAN KIKON', lines=[[3520, 'the ministry of pastor']], big=True),
    dict(a=3606, b=3720, fig='ANOINTED', lines=[[3606, 'called and'], [3632, 'to teach the word of god'], [3670, 'and minister to the nations']]),
    dict(a=3778, b=3826, fig='THE WORD', lines=[[3778, 'a distinctive emphasis on']]),
    dict(a=3826, b=3866, fig='GRACE', lines=[[3826, 'the grace of god']]),
    dict(a=3868, b=3922, fig='POWER', lines=[[3868, 'of the holy spirit']]),
    dict(a=3928, b=3952, fig='HEALINGS', lines=[]),
    dict(a=3952, b=3983, fig='DELIVERANCES', lines=[]),
    dict(a=3983, b=4044, fig='GIFTS', lines=[[3983, 'the manifestation of spiritual']]),
    dict(a=4060, b=4125, fig='TRANSFORMED', lines=[[4060, 'lives are being touched and']]),
    dict(a=4130, b=4278, fig='ASIA', lines=[[4130, 'across india'], [4172, 'nepal'], [4199, 'myanmar'], [4222, 'and other nations of']]),
    dict(a=4326, b=4377, fig='CONFERENCES', lines=[[4326, 'apostolic']]),
    dict(a=4379, b=4415, fig='REVIVAL', lines=[[4379, 'meetings']]),
    dict(a=4417, b=4444, fig='CRUSADES', lines=[]),
    dict(a=4446, b=4489, fig='LEADERSHIP', lines=[[4446, 'schools']]),
    dict(a=4491, b=4583, fig='HUNDREDS', lines=[[4491, 'of pastors and leaders'], [4548, 'have been impacted']], big=True),
    dict(a=4587, b=4708, fig='EQUIPPED', lines=[[4587, 'and strengthened'], [4634, 'to fulfil their god-given assignments']]),
    dict(a=4725, b=4799, fig='THE JOURNEY', lines=[[4725, 'is far from over']]),
    dict(a=4805, b=4958, fig='20 YEARS', lines=[[4805, 'more than'], [4858, 'ago a prophetic word declared']]),
    dict(a=4998, b=5086, fig='VISION', lines=[[4998, 'witnessing the unfolding of that']]),
    dict(a=5096, b=5185, fig='KOHIMA', lines=[[5096, 'what began so humbly'], [5135, 'in a small room in']]),
    dict(a=5190, b=5300, fig='A RIVER OF GRACE', lines=[[5190, 'has become']], big=True),
    dict(a=5390, b=5540, fig='A RIVER', lines=[[5390, 'bringing life to churches'], [5456, 'strength to leaders'], [5498, 'hope to communities']]),
    dict(a=5544, b=5664, fig='THE GOSPEL', lines=[[5544, 'the transforming power of'], [5610, 'to thousands of lives']]),
    dict(a=5672, b=5747, fig='THOUSANDS', lines=[[5672, 'from twenty young people to']], big=True),
    dict(a=5755, b=5853, fig='A FAMILY OF CHURCHES', lines=[[5755, 'from one small fellowship to']]),
    dict(a=5915, b=5990, fig='NATIONS', lines=[[5915, 'to the harvest fields of the']]),
    dict(a=6000, b=6088, fig='FAITH HARVEST', lines=[[6000, 'this is the story of'], [6044, 'church']], big=True),
    dict(a=6100, b=6200, fig='TESTIMONY', lines=[[6100, 'this is the'], [6143, "of god's faithfulness"]]),
    dict(a=6209, b=6385, fig='HARVEST', lines=[[6209, 'the river is flowing'], [6255, 'the harvest is ready'], [6305, 'and the nations are our field']]),
    dict(a=6392, b=6440, fig='GOD IS GOOD', lines=[]),
    dict(a=6445, b=6566, fig='FAITHFUL', lines=[[6445, 'and he is always'], [6506, 'to fulfil his promises']], big=True),
]

# source lengths in the film's frames (clips play at their own speed, so a 25 fps clip runs 1.2x as many)
SRC_LEN = {'v4/dzukou.mp4': 283, 'v4/kohima.mp4': 305, 'drone2.mp4': 164, 'drone3.mp4': 102, P26: 1429,
           'plate.mp4': 2898, V('clips1'): 675, V('sots'): 702, V('bible_school'): 226, V('conf_clips'): 114}


def check():
    t = 0
    for s in SHOTS:
        assert s['a'] == t, f'gap or overlap at {t}: {s}'
        assert s['b'] > s['a'], s
        t = s['b']
    assert t == LEN, t
    # no footage twice: the spans used of each source must not overlap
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
    # the church cut's timeline: plate26 starts at its frame 2898, so old frames past it are plate26's
    olds = [(s['start'], s['start'] + s['b'] - s['a']) for s in SHOTS if s['k'] == 'old']
    assert all(b <= 2898 for _, b in olds), olds
    used = [s['src'] for s in SHOTS if s['k'] == 'img']
    for name, ps in PRINTS.items():
        if isinstance(ps, list):
            assert len(ps) <= 3, name
            used += [p['src'] for p in ps]
    dup = {u for u in used if used.count(u) > 1}
    assert not dup, f'photographs used twice: {dup}'
    for c in CARDS:
        assert c['b'] > c['a'] and all(c['a'] <= l[0] < c['b'] for l in c['lines']), c
    for c0, c1 in zip(CARDS, CARDS[1:]):
        assert c1['a'] >= c0['b'], (c0, c1)


if __name__ == '__main__':
    check()
    out = ROOT / 'src' / 'v4' / 'edit.json'
    out.write_text(json.dumps(dict(len=LEN, shots=SHOTS, cards=CARDS, prints=PRINTS), indent=1))
    print('wrote', out, len(SHOTS), 'shots', len(CARDS), 'cards')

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
    # the construction of the present church (not the abandoned building of 2002)
    'build2': [
        pr('img/con5.jpg', 1000, 560, 80, 120, -2, 26, 0.9),
        pr('img/con6.jpg', 900, 560, 940, 400, 2.5, -26, 1),
    ],
    'grace': [
        # (V5o review: the old photograph moved to WHAT BEGAN AS)
        pr(F(62), 1480, 906, 220, 87, -1.2, 30, 1),
    ],
    'power': [pr('img/ph_power_b.jpg', 1560, 906, 180, 87, 1.2, -36, 1)],
    # V5o: the first picture of WHAT BEGAN AS: ph_grace_print cut to the pastor and the raised hands, its greys lifted
    'began': [pr('v5/ph_grace_wide.jpg', 1420, 902, 250, 89, -1.2, 26, 1)],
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
    'campus2': [
        dict(file='plate.mp4', crop=[64, 640, 660, 378], start=1040, w=980, h=561, x=90, y=110, rot=-2, dx=28, depth=0.9),
        dict(file='plate.mp4', crop=[762, 640, 672, 378], start=1040, w=1000, h=562, x=830, y=420, rot=2.2, dx=-28, depth=1),
    ],
    'branch': [
        pr('img/mosaic40.jpg', 1500, 810, 210, 135, -1.5, -30, 1),
    ],
    'super': [
        pr('img/sup_left.jpg', 1060, 666, 90, 120, -2, 30, 0.9),
        pr('img/sup_right.jpg', 760, 727, 1080, 260, 2.5, -30, 1),
    ],
    'pastor': [
        pr(F(33), 1080, 720, 90, 110, -1.5, 30, 0.9),
        pr(F(51), 820, 547, 1000, 440, 2.5, -30, 1),
        pr('img/ev5.jpg', 700, 271, 60, 740, -2.5, 24, 0.95),
    ],
    'asia': [
        pr('img/ev3.jpg', 520, 854, 200, 110, -3, 26, 0.9),
        pr('img/ev4.jpg', 1000, 772, 760, 160, 2, -30, 1),
    ],
    # V5g: the church's new photographs (img/nb/, the collages cut into their photographs)
    'embrace': [
        pr('img/nb/pr_embrace.jpg', 980, 686, 90, 80, -2, 28, 0.9),
        pr('img/nb/ch_hall2.jpg', 900, 569, 930, 460, 2.5, -28, 1),
    ],
    # three in a row above the caption line; the prayer for the youth on top, in the middle
    'youth': [
        pr('img/nb/yt_decided.jpg', 700, 453, 30, 230, -2.5, 20, 0.9),
        pr('img/nb/yt_newcreation.jpg', 700, 453, 1190, 240, 3, -20, 0.9),
        pr('img/nb/lh_youth.jpg', 720, 490, 600, 170, 1.5, -16, 1),
    ],
    'teach': [
        pr('img/nb/lh_conf.jpg', 900, 596, 90, 60, -2, 28, 0.9),
        pr('img/nb/tc_notes.jpg', 880, 533, 940, 230, 2.5, -28, 1),
    ],
    'hands': [
        pr('img/nb/lh_polo.jpg', 860, 583, 90, 50, -2, 28, 0.9),
        pr('img/nb/lh_suit.jpg', 1100, 475, 760, 300, 2, -28, 1),
    ],
    'family': [
        pr('img/nb/ch_sundayschool.jpg', 980, 622, 80, 50, -2, 28, 0.9),
        pr('img/nb/ch_balcony.jpg', 900, 577, 960, 180, 2.5, -28, 1),
    ],
    # V5k: the prayers at the conference, side by side above the caption line
    'touch': [
        pr('img/nb/in_bowed.jpg', 540, 733, 170, 18, -2, 24, 0.9),
        pr('img/nb/in_group.jpg', 1000, 676, 780, 54, 2, -28, 1),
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
    # V5 review: the lights and empty tops cut, the stage people brought in
    27: [0.008, 0.17, 0.984, 0.83],
    43: [0.10, 0.25, 0.806, 0.68],
    16: [0.17, 0.39, 0.72, 0.6075],
    28: [0.026, 0.20, 0.948, 0.80],
    66: [0.026, 0.20, 0.948, 0.80],
    32: [0.18, 0.25, 0.60, 0.506],       # V5d: in closer on the pastor and the stage
    15: [0.08, 0.33, 0.84, 0.63],        # V5d: the draped ceiling cut
    14: [0.0, 0.07, 0.86, 0.86],
    'bs_seated': [0.07, 0.31, 0.818, 0.69],  # V5g: the red mark and the cameraman above cut away
    'pw_kneel': [0.0, 0.17, 1.0, 0.4498],
    'np_prayer': [0.0, 0.0, 1.0, 0.6606],    # V5h: the top kept, the caption high over the curtains
    'np_seminar': [0.0, 0.2163, 1.0, 0.7837],  # V5h: down to the front row's knees, the caption below their faces
    'bs_class': [0.0, 0.1213, 1.0, 0.8787],  # V5g: down to the stage floor, the caption below the front row    # V5g: a portrait; the pastor's raised arm and the people kneeling         # V5d: wider again (0.72 was too close); the caption beside him, left
}

# V5k: 14 more photographs. The old ones (by_*) are cut above the camera's orange date stamp.
CROP.update({
    'by_prayer': [0.277, 0.235, 0.588, 0.441],  # V5m review: in past the man filming and the man at the right edge
    'by_2006': [0.0, 0.07, 1.0, 0.75],
    'by_hall': [0.0, 0.10, 1.0, 0.847],
    'by_crowd': [0.22, 0.295, 0.78, 0.585],
    'by_concrete': [0.0, 0.04, 1.0, 0.7511],
    'by_hands': [0.0, 0.13, 1.0, 0.75],
    'by_worship': [0.0, 0.125, 1.0, 0.7511],
    'in_hand': [0.0, 0.05, 1.0, 0.8438],
    'in_kneel': [0.395, 0.14, 0.60, 0.50625],  # V5l review: in on the right, on the prayer,
    'fh_hands': [0.0, 0.13, 1.0, 0.8438],
    'mm_yangon': [0.0, 0.19, 1.0, 0.7511],
})



def nb(a, b, name):
    """one of the V5k photographs, reframed, with the gentle push-in"""
    return dict(img(a, b, f'img/nb/{name}.jpg', CROP[name]), soft=True)


SHOTS = [
    # ---- the opening, after the reference: one word at a time ----
    # THERE IS AN APOSTOLIC MINISTRY RISING: the dawn
    # (V5c review: the church's own opening clip, FHC_Rising_SFX.mp4, played as it is, its words and look
    #  untouched; its sound laid under the reading by build_sfx_t7.py)
    dict(vid(0, 90, 'v5/rising.mp4', 0), raw=True),
    # FROM THE MOUNTAINS OF NAGALAND: Dzukou
    vid(90, 156, DZ, 36),
    # CARRYING A MESSAGE OF GRACE
    img(156, 225, F(53)),
    # DEMONSTRATING THE POWER OF THE HOLY SPIRIT, AND BLESSING
    vid(225, 241, P26, 473), vid(241, 287, P26, 489), vid(287, 311, P26, 535), vid(311, 334, P26, 559),
    # THE NATIONS
    scene(334, 450, 'globe'),
    # ITS STORY BEGAN IN 2002 / 20 YOUNG MEN AND WOMEN / ONE SMALL ROOM / AN ABANDONED BUILDING
    scene(450, 618, 'archive'),
    # IN KOHIMA, NAGALAND, INDIA ... THE BEGINNING OF SOMETHING MUCH GREATER
    # (V5k: the beginning years' photographs at "an insignificant beginning ... something much greater")
    vid(618, 735, 'v4/kohima.mp4'),
    # (V5n review: by_2006 moved to FROM ONE SMALL FELLOWSHIP)
    nb(735, 797, 'by_prayer'), nb(797, 860, 'by_hall'), nb(860, 923, 'by_crowd'),
    # ---- the film ----
    # UNDER THE LEADERSHIP OF PASTOR SHAN KIKON
    img(923, 973, F(38)), img(973, 1003, F(22)), img(1003, 1036, F(37)),
    # THAT SMALL GATHERING GREW INTO WHAT IS NOW KNOWN AS / FAITH HARVEST CHURCH
    # (V5b review: the present church's building, u67, moved here from "a small room in Kohima")
    nb(1036, 1077, 'by_concrete'), img(1077, 1114, 'img/con8.jpg', CROP['con8']), vid(1114, 1151, 'plate.mp4', 392, AERIAL), img(1151, 1209, F(67)),
    # OPPOSITION CAME, CHALLENGES AROSE
    prints(1209, 1258, 'build'), prints(1258, 1299, 'build2'),
    # BUT NOTHING COULD STOP WHAT GOD HAD ORDAINED
    img(1299, 1351, F(42)), vid(1351, 1385, P26, 400),
    # WITH AN UNCOMPROMISING COMMITMENT TO THE WORD OF GOD
    old(1385, 1473, 1996), img(1473, 1525, F(27), CROP[27]),
    # A RADICAL MESSAGE OF GRACE AND FAITH BEGAN TO RESOUND
    # (V5m review: the Kohima Healing Crusade photograph taken out, its time shared by its neighbours)
    prints(1525, 1586, 'grace'), prints(1586, 1656, 'embrace'),
    # THE POWER OF GOD WAS DEMONSTRATED
    # (V5o review: the print of the prayer on DEMONSTRATED; pw_kneel moved to THE MINISTRY OF PASTOR SHAN KIKON)
    nb(1656, 1708, 'by_hands'), prints(1708, 1778, 'power'),
    # LIVES WERE TRANSFORMED
    old(1778, 1818, 587),
    # AND THE GIFTS OF THE HOLY SPIRIT WERE RELEASED
    vid(1818, 1838, V('clips1'), 634), old(1838, 1876, 2160),
    # WHAT BEGAN AS A SMALL FELLOWSHIP SOON BECAME A GROWING MOVEMENT
    old(1876, 1913, 746), prints(1913, 1953, 'began'), nb(1953, 2012, 'by_worship'),
    # (V5o review: WHAT BEGAN AS the old photograph, SMALL FELLOWSHIP by_worship; u29 moved to THE FAMILY OF ...)
    # (V5h review: u17 half as long; u36, the hall from the side, moved here from 3,000 PEOPLE)
    img(2012, 2048, F(17)), img(2048, 2084, F(36)),
    # A PASSION FOR EVANGELISM, A BURDEN FOR THE LOST, A VISION FOR THE NATIONS
    prints(2084, 2145, 'evang'), prints(2145, 2257, 'youth'),
    # AND THE HARVEST FIELDS BEYOND NAGALAND BEGAN TO OPEN
    # (V5h review: the crusade crowd from clips1 at 499 taken out; the pastor praying in Nepal, beyond Nagaland)
    # (V5m review: the prayer in white half a second longer; the church cut has 11 frames of it, so one is held, and
    # cropped above the smears where its old title was cleaned off)
    dict(img(2257, 2312, 'img/nb/np_prayer.jpg', CROP['np_prayer']), soft=True),
    dict(img(2312, 2338, 'v5/np_white.jpg', [0.158, 0.0, 0.74, 0.74]), soft=True), old(2338, 2358, 2758), vid(2358, 2392, P26, 366, P26_BAR),
    # TODAY THE STORY IS STILL UNFOLDING
    vid(2392, 2434, 'drone2.mp4', 0), img(2434, 2472, 'img/nb/ch_xmas.jpg'),
    # MORE THAN THREE THOUSAND PEOPLE GATHER EVERY WEEK
    # (V5i: every picture already in the film kept; the new ones fitted in by shortening, not replacing)
    img(2472, 2506, F(43), CROP[43]), img(2506, 2552, 'img/nb/hall_3000.jpg'), img(2552, 2590, 'img/nb/ch_hall_wide.jpg'),
    img(2590, 2626, F(44)),
    # ACROSS FIVE CAMPUSES IN NAGALAND AND THROUGH ONLINE MINISTRY
    # all five campuses (the five panels of the church's own film), three then two
    prints(2626, 2689, 'campus'), prints(2689, 2752, 'campus2'),
    # MORE THAN SIXTY BRANCH CHURCHES ... THE FAMILY OF FAITH HARVEST CHURCHES
    prints(2752, 2862, 'branch'), img(2862, 2924, F(29)),
    # EXTENDING ACROSS INDIA, NEPAL AND MYANMAR
    # (V5b review: u15, not the Bible School, and u74, out of the branch prints, at India and Nepal;
    #  u73, Myanmar, on MYANMAR; u71, a conference, moved to the conferences)
    img(2924, 2975, F(15), CROP[15]), img(2975, 3026, F(74)), img(3026, 3092, F(73)),
    # BUT THE VISION HAS NEVER BEEN LIMITED BY GEOGRAPHICAL BOUNDARIES
    vid(3092, 3140, 'drone2.mp4', 90), vid(3140, 3200, 'drone3.mp4', 0),
    # THE VISION IS THE NATIONS
    vid(3200, 3239, P26, 434, P26_BAR), img(3239, 3277, F(25)),
    # THROUGH THE FOUR MONTHS FAITH HARVEST BIBLE SCHOOL, MEN AND WOMEN ... THE GREAT HARVEST OF SOULS
    # (V5g: the Bible School's own photographs: graduates, prayer, certificates, the class of 2026)
    img(3277, 3369, F(14), CROP[14]), img(3369, 3410, 'img/nb/bs_seated.jpg', CROP['bs_seated']),
    vid(3410, 3542, V('bible_school'), 0), img(3542, 3580, 'img/nb/bs_pray.jpg'),
    img(3580, 3617, 'img/nb/bs_cert.jpg'), dict(img(3617, 3653, 'img/nb/bs_class.jpg', CROP['bs_class']), soft=True),
    # THROUGH THE THREE WEEKS SCHOOL OF THE SUPERNATURAL
    prints(3653, 3749, 'super'),
    # PASTORS AND LEADERS ARE TRAINED AND RELEASED ... THE REALITY OF GOD'S KINGDOM
    # (V5b review: each of the clip's shots for about two seconds, then on into the rest of the clip;
    #  the clip's own cuts at 2.8, 9.43, 12.6, 14.4, 16.7, 18.47, 19.37, 20.23 and 21.13 s)
    vid(3749, 3812, V('sots'), 140), vid(3812, 3872, V('sots'), 284), vid(3872, 3924, V('sots'), 379),
    vid(3924, 3958, V('sots'), 433), vid(3958, 4009, V('sots'), 502), vid(4009, 4034, V('sots'), 555),
    vid(4034, 4058, V('sots'), 582), vid(4058, 4083, V('sots'), 608), vid(4083, 4115, V('sots'), 635),
    # AT THE HEART OF THIS MOVEMENT IS THE MINISTRY OF PASTOR SHAN KIKON
    prints(4115, 4166, 'pastor'), dict(img(4166, 4211, 'img/nb/pw_kneel.jpg', CROP['pw_kneel']), soft=True), old(4211, 4267, 2084),
    # CALLED AND ANOINTED TO TEACH THE WORD OF GOD AND MINISTER TO THE NATIONS
    old(4267, 4305, 2326), img(4305, 4349, F(46)), img(4349, 4384, F(32), CROP[32]), nb(4384, 4424, 'in_kneel'),
    # HIS MINISTRY CARRIES A DISTINCTIVE EMPHASIS ON THE WORD, THE GRACE OF GOD AND THE POWER OF THE HOLY SPIRIT
    img(4424, 4466, F(31)), img(4466, 4508, 'img/nb/pastor_blue.jpg'), img(4508, 4549, F(50)), img(4549, 4591, F(52)), img(4591, 4631, F(66), CROP[66]), nb(4631, 4673, 'in_hand'),
    # THROUGH HEALINGS, DELIVERANCES AND THE MANIFESTATION OF SPIRITUAL GIFTS
    old(4673, 4733, 2543), img(4733, 4791, 'img/nb/lh_bw.jpg'),
    # LIVES ARE BEING TOUCHED AND TRANSFORMED
    vid(4791, 4847, V('conf_clips'), 6), prints(4847, 4906, 'touch'),
    # ACROSS INDIA, NEPAL, MYANMAR AND OTHER NATIONS OF ASIA
    # (V5c review: the prints half as long; a crusade crowd at "other nations of Asia")
    # (V5l review: the prints half as long)
    prints(4906, 4940, 'asia'), nb(4940, 4996, 'mm_yangon'), vid(4996, 5067, V('clips1'), 345),
    # GOD HAS OPENED DOORS THROUGH APOSTOLIC CONFERENCES
    # (V5g: u21, the tent conference, moved here from GOD-GIVEN ASSIGNMENTS)
    # (V5h review: the tent conference from the church cut's ending (plate26 frame 1207, public/v5/p26_tent.jpg)
    #  and the seminar in Nepal here; in the ending the shot before the tent holds its last frame for those 11 frames)
    img(5067, 5098, F(70)), img(5098, 5131, F(71)), dict(img(5131, 5162, 'img/nb/np_seminar.jpg', CROP['np_seminar']), soft=True), img(5162, 5193, 'v5/p26_tent.jpg'),
    # REVIVAL MEETINGS
    img(5193, 5233, F(28), CROP[28]),
    # CRUSADES AND LEADERSHIP SCHOOLS
    vid(5233, 5307, V('clips1'), 63),
    # HUNDREDS OF PASTORS AND LEADERS HAVE BEEN IMPACTED
    prints(5307, 5362, 'leaders'), prints(5362, 5417, 'teach'),
    # EQUIPPED AND STRENGTHENED TO FULFIL THEIR GOD-GIVEN ASSIGNMENTS
    # (V5l review: the first clip half a second shorter)
    vid(5417, 5463, V('clips1'), 0), vid(5463, 5495, P26, 784), prints(5495, 5549, 'hands'), img(5549, 5598, F(21)),
    # AND THE JOURNEY IS FAR FROM OVER
    vid(5598, 5660, P26, 0),
    # MORE THAN TWENTY YEARS AGO A PROPHETIC WORD DECLARED WHAT GOD INTENDED TO DO
    vid(5660, 5710, P26, 294), img(5710, 5756, F(68)), img(5756, 5804, F(39), CROP[39]), img(5804, 5850, 'img/nb/ch_stage_back.jpg'),
    # TODAY WE ARE WITNESSING THE UNFOLDING OF THAT VISION
    img(5850, 5891, F(16), CROP[16]), img(5891, 5941, F(23)), img(5941, 5979, F(18)),
    # WHAT BEGAN SO HUMBLY IN A SMALL ROOM IN KOHIMA
    # (V5b review: the two old photographs a second longer each, held from the church's film:
    #  public/v5/p26_slain.jpg = plate26 frame 238, public/v5/p26_dark.jpg = plate26 frame 270)
    vid(5979, 6010, P26, 196), img(6010, 6062, 'v5/p26_slain.jpg'), img(6062, 6118, 'v5/p26_dark.jpg'),
    # HAS BECOME A RIVER OF GRACE
    img(6118, 6158, F(20)), img(6158, 6210, 'img/nb/ch_satisfy.jpg'),
    # A RIVER FLOWING FROM THE MOUNTAINS OF NAGALAND TO THE NATIONS: Dzukou again
    # (V5d review: the crusade stage shot here repeated the crowd at "nations of Asia"; Dzukou comes in sooner)
    # (V5l review: the wide valley, seen in the opening, taken out; Dzukou starts on its next shot)
    vid(6210, 6305, DZ, 118),
    # A RIVER BRINGING LIFE TO CHURCHES, STRENGTH TO LEADERS, HOPE TO COMMUNITIES
    img(6305, 6350, F(19)), img(6350, 6396, F(61), CROP[61]), img(6396, 6442, F(48)), img(6442, 6484, F(49)),
    # AND THE TRANSFORMING POWER OF THE GOSPEL TO THOUSANDS OF LIVES
    img(6484, 6524, F(40)), nb(6524, 6566, 'fh_hands'), img(6566, 6595, F(47)), img(6595, 6629, F(45)), img(6629, 6662, F(72), CROP[72]),
    # FROM TWENTY YOUNG PEOPLE TO THOUSANDS
    img(6662, 6704, F(26)), img(6704, 6735, F(41), CROP[41]),
    # FROM ONE SMALL FELLOWSHIP TO A FAMILY OF CHURCHES
    # (V5n review: an early picture here; u68 moved to A PROPHETIC WORD DECLARED)
    nb(6735, 6781, 'by_2006'), prints(6781, 6831, 'family'),
    # FROM THE MOUNTAINS OF NAGALAND: Dzukou's last shot
    vid(6831, 6900, DZ, 214),
    # TO THE HARVEST FIELDS OF THE NATIONS ... HIS PROMISES: the church cut's own ending,
    # its mark on the music's last bars (one laying-on-of-hands shot moved to EQUIPPED, one trimmed)
    vid(6900, 6943, P26, 582), vid(6943, 7095, P26, 632), vid(7095, 7481, P26, 816), dict(img(7481, 7492, 'v5/p26_newbeg.jpg'), hold=True), vid(7492, LEN, P26, 1213),
]

# ---- the opening's words, each appearing as it is read (frames of the soundtrack) ----
# a block is one title on one picture: rows of words; style s = small tracked caps, b = big bold;
# gold marks a word in the gold of the reference; out = when the block leaves
def row(y, style, words, x=960, align='center'):
    return dict(y=y, s=style, words=[dict(f=w[0], t=w[1], **({'gold': True} if len(w) > 2 and w[2] else {}))
                                     for w in words], x=x, align=align)


TITLES = [
    dict(a=94, out=152, rows=[
        row(430, 's', [(94, 'FROM'), (100, 'THE'), (104, 'MOUNTAINS'), (123, 'OF')]),
        row(512, 'b', [(128, 'NAGALAND')]),
    ]),
    dict(a=156, out=222, side='l', rows=[
        row(490, 's', [(156, 'CARRYING', True), (171, 'A', True), (177, 'MESSAGE', True), (195, 'OF', True)], x=510),
        row(578, 'b', [(204, 'GRACE')], x=510),
    ]),
    dict(a=225, out=305, rows=[
        row(770, 'm', [(225, 'DEMONSTRATING'), (255, 'THE'), (261, 'POWER')]),
        row(842, 'm', [(271, 'OF'), (275, 'THE'), (281, 'HOLY'), (291, 'SPIRIT')]),
    ]),
    dict(a=309, out=332, rows=[row(480, 'm', [(309, 'AND'), (319, 'BLESSING')], x=520)]),
    dict(a=337, out=371, rows=[
        row(420, 's', [(337, 'THE')], x=470),
        row(500, 'b', [(344, 'NATIONS')], x=470),
    ]),
    dict(a=373, out=450, rows=[
        row(420, 's', [(373, 'ITS', True), (385, 'STORY', True), (399, 'BEGAN', True), (414, 'IN', True)], x=470),
        row(500, 'b', [(420, '2002')], x=470),
    ]),
    dict(a=466, out=526, rows=[
        row(770, 'b', [(468, '20')]),
        row(900, 's', [(483, 'YOUNG'), (498, 'MEN'), (508, 'AND'), (515, 'WOMEN')]),
    ]),
    dict(a=530, out=612, rows=[
        row(770, 'm', [(530, 'ONE'), (545, 'SMALL'), (560, 'ROOM')]),
        row(880, 's', [(575, 'AN'), (581, 'ABANDONED'), (602, 'BUILDING')]),
    ]),
    dict(a=618, out=694, rows=[
        row(470, 'b', [(618, 'IN'), (625, 'KOHIMA')]),
        row(600, 's', [(648, 'NAGALAND,'), (676, 'INDIA', True)]),
    ], shade=[960, 530]),
]

# ---- the rest of the film: every word of the reading, in the opening's manner ----
# one line per caption; [WORDS] in brackets are the big words, the rest small tracked caps.
# The words are the script as read; their frames come from the recognised reading (w.json, kept as
# tools/v5_words.json), matched word for word, a word the recogniser heard otherwise taking the time
# between its neighbours.
SCRIPT = """
what seemed like an insignificant [BEGINNING]
was in fact the beginning of something [MUCH GREATER]
under the leadership of pastor [SHAN KIKON]
that small gathering [GREW]
into what is now known as [FAITH HARVEST CHURCH]
[OPPOSITION] came
[CHALLENGES] arose
but nothing could stop what god had [ORDAINED]
with an uncompromising commitment to [THE] {WORD OF GOD}
a radical message of [GRACE AND FAITH] began to resound
the power of god was [DEMONSTRATED]
lives were [TRANSFORMED]
and the gifts of the holy spirit were [RELEASED]
what began as a small [FELLOWSHIP]
soon became a growing [MOVEMENT]
a passion for [EVANGELISM]
a burden for [THE LOST]
a vision for [THE NATIONS]
and the [HARVEST FIELDS]
beyond nagaland began to [OPEN]
[TODAY] the story is still unfolding
more than [3,000] people gather every week
across [FIVE CAMPUSES] in nagaland
and through [ONLINE MINISTRY]
more than [SIXTY BRANCH CHURCHES]
are now part of the family of [FAITH HARVEST CHURCHES]
extending across [INDIA, NEPAL AND MYANMAR]
but the vision has never been limited by [GEOGRAPHICAL BOUNDARIES]
the vision is [THE NATIONS]
through the four months [FAITH HARVEST BIBLE SCHOOL]
men and women are grounded in the unchanging truths of [GOD'S WORD]
[STRENGTHENED] in faith
and equipped for the great [HARVEST OF SOULS]
through the three weeks [SCHOOL OF THE SUPERNATURAL]
pastors and leaders are [TRAINED AND RELEASED]
to minister in the [POWER] of the holy spirit
operating in his [GIFTS]
and demonstrating the reality of [GOD'S KINGDOM]
at the heart of this [MOVEMENT]
is the ministry of pastor [SHAN KIKON]
called and [ANOINTED]
to teach [THE] {WORD OF GOD}
and minister to [THE NATIONS]
his ministry carries a distinctive emphasis on [THE WORD]
[THE GRACE OF GOD]
and the power of [THE HOLY SPIRIT]
through [HEALINGS]
[DELIVERANCES]
and the manifestation of [SPIRITUAL GIFTS]
lives are being touched and [TRANSFORMED]
across [INDIA, NEPAL, MYANMAR]
and other nations of [ASIA]
god has opened doors through [APOSTOLIC CONFERENCES]
[REVIVAL MEETINGS]
[CRUSADES AND LEADERSHIP SCHOOLS]
[HUNDREDS] of pastors and leaders have been impacted
[EQUIPPED AND STRENGTHENED]
to fulfil their [GOD-GIVEN ASSIGNMENTS]
and the journey is [FAR FROM OVER]
more than [TWENTY YEARS] ago
a prophetic word declared what god had [INTENDED TO DO]
today we are witnessing the unfolding of that [VISION]
what began so humbly in a small room in [KOHIMA]
has become [A RIVER OF GRACE]
a river flowing from the mountains of [NAGALAND]
to [THE NATIONS]
a river bringing life to [CHURCHES]
[STRENGTH] to leaders
[HOPE] to communities
and the transforming power of [THE GOSPEL]
to [THOUSANDS] of lives
from twenty young people to [THOUSANDS]
from one small fellowship to [A FAMILY OF CHURCHES]
from the mountains of [NAGALAND]
to the harvest fields of [THE NATIONS]
this is the story of [FAITH HARVEST CHURCH]
this is the [TESTIMONY] of god's faithfulness
the river is [FLOWING]
the harvest is [READY]
and the nations are [OUR FIELD]
[GOD IS GOOD]
and he is always [FAITHFUL]
to fulfil his [PROMISES]
"""

# where each caption sits: c centre, lo low, hi high, l / r on a blurred side of the picture.
# Chosen to keep faces clear (tools/place_titles_v5.py writes tools/v5_place.json); by hand here.
PLACE_FILE = ROOT / 'tools' / 'v5_place.json'
PLACE_HAND = {8: 'r', 13: 'lo', 18: 'hi', 29: 'ls', 55: 'lo', 80: 'c'}  # by eye: 8 the pastor stands left on the Good Friday stage; 29 the pastor stands right of the Bible School wall; 55 keep under the prints; 80 a kneeling man's face is at the low line
ANCHOR = {'c': (960, 540, 1500), 'lo': (960, 845, 1500), 'hi': (960, 285, 1500), 'l': (540, 540, 760), 'r': (1450, 540, 620),  # V5l: farther out, clear of the pastor's face
         
          # 'ls': left of the picture on a soft shade, not a blurred side (where a blur would reach a face)
          'ls': (400, 540, 560)}
FPS = 30000 / 1001
WORDS_FILE = ROOT / 'tools' / 'v5_words.json'


def _key(t):
    return ''.join(ch for ch in t.upper() if ch.isalnum())


def _parse():
    blocks = []
    for line in SCRIPT.strip().splitlines():
        words, big, hl = [], False, False
        for tok in line.replace('[', ' [ ').replace(']', ' ] ').replace('{', ' { ').replace('}', ' } ').split():
            if tok in '[{':
                big, hl = True, tok == '{'
            elif tok in ']}':
                big, hl = False, False
            else:
                words.append(dict(t=tok.upper(), big=big, **({'hl': True} if hl else {})))
        blocks.append(words)
    return blocks


def _timed(blocks):
    """each word's frame: matched against the recognised reading after the opening"""
    import difflib
    rec = [w for w in json.loads(WORDS_FILE.read_text()) if w[1] * FPS > 690]
    rk = [_key(w[0]) for w in rec]
    flat = [w for b in blocks for w in b]
    fk = [_key(w['t']) for w in flat]
    sm = difflib.SequenceMatcher(None, fk, rk, autojunk=False)
    got = {}
    for a, b, n in sm.get_matching_blocks():
        for k in range(n):
            got[a + k] = round(rec[b + k][1] * FPS)
    known = sorted(got)
    for i in range(len(flat)):
        if i in got:
            flat[i]['f'] = got[i]
            continue
        lo = max([k for k in known if k < i], default=None)
        hi = min([k for k in known if k > i], default=None)
        if lo is None:
            flat[i]['f'] = got[hi] - 6 * (hi - i)
        elif hi is None:
            flat[i]['f'] = got[lo] + 8 * (i - lo)
        else:
            flat[i]['f'] = round(got[lo] + (got[hi] - got[lo]) * (i - lo) / (hi - lo))
    return len(got), len(flat)


def layout(words, pos):
    """the rows of one caption at one place: small rows wrap, big rows shrink to fit"""
    cx, cy, width = ANCHOR[pos]
    runs = []
    for w in words:
        if runs and runs[-1][0] == w['big']:
            runs[-1][1].append(w)
        else:
            runs.append((w['big'], [w]))
    rows = []
    for big, ws in runs:
        if not big:
            limit = int(width // 34)
            line = []
            for w in ws:
                if line and len(' '.join(x['t'] for x in line + [w])) > limit:
                    rows.append(('s', 33, line))
                    line = []
                line.append(w)
            rows.append(('s', 33, line))
        else:
            n = len(' '.join(w['t'] for w in ws))
            size = min(88, width / (n * 0.78))
            if size < 60 and len(ws) > 1:
                half = (len(ws) + 1) // 2
                for part in (ws[:half], ws[half:]):
                    m = max(len(' '.join(w['t'] for w in ws[:half])), len(' '.join(w['t'] for w in ws[half:])))
                    rows.append(('b', round(min(88, width / (m * 0.78))), part))
            else:
                rows.append(('b', round(size), ws))
    heights = [48 if st == 's' else sz * 1.12 for st, sz, _ in rows]
    total = sum(heights)
    if pos == 'lo':
        cy = min(cy, 1010 - total / 2)
    if pos == 'hi':
        cy = max(cy, 80 + total / 2)
    y = cy - total / 2
    out, wmax = [], 0
    for (st, sz, ws), h in zip(rows, heights):
        chars = len(' '.join(w['t'] for w in ws))
        wmax = max(wmax, chars * (34 if st == 's' else sz * 0.78))
        out.append(dict(y=round(y + h / 2), s=st, size=sz, x=cx, words=[dict(f=w['f'], t=w['t'], **({'hl': True} if w.get('hl') else {})) for w in ws]))
        y += h
    return out, [cx - wmax / 2 - 20, cy - total / 2 - 16, cx + wmax / 2 + 20, cy + total / 2 + 16]


def captions(alts=False):
    blocks = _parse()
    _timed(blocks)
    place = json.loads(PLACE_FILE.read_text()) if PLACE_FILE.exists() else {}
    out = []
    for i, ws in enumerate(blocks):
        a = ws[0]['f'] - 3
        nxt = blocks[i + 1][0]['f'] - 3 if i + 1 < len(blocks) else LEN - 30
        end = min(nxt, ws[-1]['f'] + 70)
        key = str(ws[0]['f'])
        pos = PLACE_HAND.get(i, place.get(key, 'lo'))
        rows, bb = layout(ws, pos)
        if i % 3 == 1:  # a gold small line now and then, as in the reference
            for r in rows:
                if r['s'] == 's':
                    for w in r['words']:
                        w['gold'] = True
        d = dict(a=a, out=end, rows=rows, i=i, key=key, pos=pos)
        if pos in ('l', 'r'):
            d['side'] = pos
        else:
            d['shade'] = [round((bb[0] + bb[2]) / 2), round((bb[1] + bb[3]) / 2)]
        if alts:
            d['alts'] = {p: layout(ws, p)[1] for p in ANCHOR}
        out.append(d)
    return out


SRC_LEN = {DZ: 283, 'v4/kohima.mp4': 305, 'drone2.mp4': 164, 'drone3.mp4': 102, P26: 1429,
           'plate.mp4': 2898, V('clips1'): 675, V('sots'): 702, V('bible_school'): 226, V('conf_clips'): 114}


def check():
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
    # the archive scene's prints: ph_2002 (and a still of plate26's 2002 footage)
    used = [s['src'] for s in SHOTS if s['k'] == 'img'] + ['img/ph_2002.jpg']
    for name, ps in PRINTS.items():
        assert len(ps) <= 3, name
        used += [p['src'] for p in ps if 'src' in p]
    dup = {u for u in used if used.count(u) > 1}
    assert not dup, f'photographs used twice: {dup}'
    for t0, t1 in zip(TITLES, TITLES[1:]):
        assert t1['a'] >= t0['out'] - 1 and t0['out'] > t0['a'], (t0['a'], t1['a'])


def panels():
    """a side caption's dark side lasts from the cut before it to the cut after it, so it never fades on its own"""
    for t in TITLES:
        if t.get('side'):
            t['panel'] = [max(s['a'] for s in SHOTS if s['a'] <= t['a']), min(s['b'] for s in SHOTS if s['b'] >= t['out'])]


if __name__ == '__main__':
    TITLES += captions()
    panels()
    check()
    out = ROOT / 'src' / 'v5' / 'edit.json'
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(dict(len=LEN, shots=SHOTS, cards=[], prints=PRINTS, titles=TITLES), indent=1))
    print('wrote', out, len(SHOTS), 'shots', len(TITLES), 'titles')

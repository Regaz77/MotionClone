"""Write remotion/concepts/index.html: seven new film concepts for the Faith
Harvest Church / Pastor Shan Kikon story, each with a storyboard of real
frames (concepts/f/*.jpg, from tools/concept_frames.sh), a timed script and
production notes. Static HTML, no script needed to read it.

Every fact in the scripts comes from the words on screen in the current film.
Lines for Pastor Shan and church members are drafts for them to say in their
own words; nothing here is a quote.
"""
from html import escape as e
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'concepts' / 'index.html'

FACTS = [
    ('2002', 'Started in a small room in Kohima, Nagaland'),
    ('20', 'A fellowship of young men and women'),
    ('Grace and faith', 'A radical message, and the manifestation of the power of God'),
    ('Grew rapidly', 'The church grew, and a church building went up'),
    ('3000+', 'Weekly attendance'),
    ('5', 'Campuses in Nagaland'),
    ('40', 'Branch churches and mission works in India, Nepal and Myanmar'),
    ('Schools', 'Faith Harvest Bible School, the School of the Supernatural, leadership schools'),
    ('Pastor Shan Kikon', 'Healings, deliverances and the gifts of the Spirit'),
    ('The nations', 'Conferences, revival meetings and crusades'),
    ('Hundreds', 'Of pastors and leaders raised up through his apostolic gift'),
    ('A river of grace', 'What was prophesied over twenty years back, blessing thousands of people, hundreds of churches and leaders in several nations'),
]

# (id, name, idea, length, new filming, voice, best for, effort)
C = [
    dict(id='rewind', name='Rewind', length='1:45', shoot='None. All from the existing footage', voice='New narration',
         best='The main promo: services, events, website', effort='Low to medium',
         idea='Open on today, a full auditorium, then rewind the whole ministry back to 2002 and the small room, and play it forward again.',
         diff='The current film starts in 2002 and walks forward. Rewind starts at the end, so the size of today is the hook and the small room becomes the surprise. A year counter in the corner carries the time: 2026 rolls back to 2002, then forward again.',
         look='Footage runs backwards at speed for the rewind, with a tape-rewind sound and a visible scan line; it then plays forward at normal speed. Big year counter top right in the bold white type; one red accent. Music drops out on the freeze in 2002 and returns as it plays forward.',
         needs='A new voiceover (2 to 3 minutes of recording). The 2002 photographs. Reversed copies of about 25 existing shots.',
         frames=[('today', '0:00', 'Today. Counter reads 2026.', 'counter', '2026'),
                 ('crowd', '0:08', 'Rewind: crowds, crusades and campuses run backwards.', 'rew', '2019'),
                 ('build', '0:16', 'The church building un-builds itself back to its frame.', 'rew', '2011'),
                 ('y2002', '0:22', 'Freeze. The small room. Music drops out.', 'counter', '2002'),
                 ('prayer', '0:40', 'Play forward: the power of God, the church grows.', 'counter', '2004'),
                 ('today', '1:30', 'Back on the opening shot, which now means something.', 'counter', '2026')],
         script=[('0:00', 'Stage, lights, a packed auditorium. Counter: 2026.', 'Every week, more than three thousand people gather here.'),
                 ('0:06', 'Hold on the crowd.', 'To understand how, you have to go back.'),
                 ('0:10', 'Rewind montage: crusades, conferences, campuses, the building coming down to its frame. Counter rolls back.', '(No words. Rewind sound.)'),
                 ('0:22', 'Freeze on the 2002 photograph. Counter: 2002.', 'Kohima, Nagaland. Two thousand and two. A small room, and a fellowship of twenty young men and women.'),
                 ('0:32', 'The photograph slowly fills the frame.', 'And a radical message of grace and faith.'),
                 ('0:40', 'Prayer and healing footage. Counter ticks forward.', 'They saw the manifestation of the power of God, and the church grew rapidly.'),
                 ('0:52', 'The building, the five campuses, the mosaic of branches.', 'A church was built. Then five campuses across Nagaland. Then forty branch churches and mission works in India, Nepal and Myanmar.'),
                 ('1:05', 'Bible school, School of the Supernatural, leadership schools.', 'Faith Harvest Bible School, raising up labourers for the harvest of souls. The School of the Supernatural, training and equipping leaders.'),
                 ('1:15', 'Pastor Shan on stage; prayer lines; crusades.', 'At its heart, Pastor Shan Kikon: a ministry of healings, deliverances and the gifts of the Spirit, carried to the nations in conferences, revival meetings and crusades. Hundreds of pastors and leaders raised up.'),
                 ('1:30', 'Counter reaches 2026, back on the opening shot.', 'What was prophesied over twenty years back is now a river of grace.'),
                 ('1:40', 'SK logo.', 'And it began in a small room.')]),
    dict(id='river', name='The River', length='2:00', shoot='None. A drawn map is added', voice='New narration',
         best='Conferences, mission partners, showing the reach', effort='Medium: motion graphics',
         idea='Take the film\'s own last line, "a river of grace", and make it the whole film: one red line of water that starts as a drop and grows into a river.',
         diff='The current film is a list of achievements. Here everything hangs on one image. A single red line runs through every shot, joining one picture to the next. It splits into five for the campuses, then crosses a simple map into India, Nepal and Myanmar, and ends as a wide river of light over the stage.',
         look='Calm and flowing. Long dissolves, the line always moving left to right, water and strings in the sound. The map is drawn simply from a real map in production: Nagaland and its neighbours, no streets.',
         needs='A new voiceover. A traced map of the region. The line animated across about 20 existing shots.',
         frames=[('y2002', '0:06', 'A drop of light, then a thin line, round the 2002 photograph.', 'line', 'a'),
                 ('prayer', '0:18', 'The line runs through the prayer footage.', 'line', 'b'),
                 ('aerial', '0:28', 'It reaches the church building.', 'line', 'c'),
                 ('campuses', '0:48', 'It splits into five streams, one per campus.', 'split', ''),
                 ('mosaic', '0:56', 'It flows out across borders on the map.', 'line', 'd'),
                 ('stage', '1:50', 'A wide river of light over the stage.', 'wide', '')],
         script=[('0:00', 'Black. A single drop of light. A thin red line begins.', 'Every river starts somewhere.'),
                 ('0:06', 'The line traces round the 2002 photograph.', 'This one started in 2002, in a small room in Kohima, Nagaland, with a fellowship of twenty young men and women.'),
                 ('0:18', 'Prayer footage; the line flows through it.', 'It was fed by a radical message of grace and faith, and by the manifestation of the power of God.'),
                 ('0:28', 'The building under construction, then finished from the air.', 'The stream grew quickly. A church was built.'),
                 ('0:38', 'The auditorium in worship. 3000+ rises out of the water line.', 'Today more than three thousand people worship here every week.'),
                 ('0:48', 'The line splits into five, one stream per campus.', 'It divided into five campuses across Nagaland,'),
                 ('0:56', 'The map: lines reach India, Nepal and Myanmar. Branch photographs bloom along them.', 'and flowed across borders: forty branch churches and mission works in India, Nepal and Myanmar.'),
                 ('1:08', 'Bible school, School of the Supernatural, leadership schools, along the banks.', 'Along its banks, schools: Faith Harvest Bible School, raising up labourers for the harvest of souls; the School of the Supernatural, training and equipping leaders; and leadership schools.'),
                 ('1:25', 'Pastor Shan preaching; prayer lines; crusades.', 'Through it all runs the ministry of Pastor Shan Kikon: healings, deliverances and the gifts of the Spirit, taken to the nations in conferences, revival meetings and crusades.'),
                 ('1:42', 'Pastors and leaders.', 'His apostolic gift has raised up hundreds of pastors and leaders.'),
                 ('1:50', 'The stage, wide. The line has become a river of light.', 'What was prophesied over twenty years back has become a river of grace, blessing thousands of people, hundreds of churches and leaders in several nations.'),
                 ('2:02', 'SK logo.', '')]),
    dict(id='room', name='Back to the Room', length='2:00', shoot='Half a day: one small room, Pastor Shan', voice='Pastor Shan, in his own words',
         best='Anniversaries, introducing him to new audiences', effort='Medium',
         idea='Pastor Shan walks into a small room set with twenty empty chairs and tells the story himself. As he speaks, the chairs fill.',
         diff='No narrator and no list of titles: one man, one room, first person. The twenty chairs are the 2002 fellowship. Each time the story grows, more people walk in and sit down: members, students, pastors. At the end he opens the door and we cut to the full auditorium.',
         look='Window light, a slow push-in, cinema letterbox, quiet piano. Archive footage is cut in only when he names a step. Words on screen are kept to his name.',
         needs='A small room (the original one if it still exists). Twenty chairs. People to fill them. One camera, a microphone, half a day. If any of the original twenty can be found, they take the first chairs.',
         frames=[('room1', '0:00', 'A small room. Twenty empty chairs.', 'scope', 'In 2002 we met in a room about this size.'),
                 ('y2002', '0:15', 'Archive cut in as he names the twenty.', 'scope', 'There were twenty of us, young men and women.'),
                 ('pastorc', '0:30', 'Pastor Shan, close, in the room.', 'scope', 'We had a message: grace, and faith.'),
                 ('worship', '1:00', 'The chairs are full now.', 'scope', 'Today more than three thousand worship with us each week.'),
                 ('stage', '1:50', 'He opens the door: the full auditorium.', 'scope', 'And it started here.')],
         script=[('0:00', 'A small room, morning light, twenty empty chairs. Pastor Shan walks in and sits. Title: Pastor Shan Kikon.', 'In 2002 we met in a room about this size.'),
                 ('0:10', 'He looks round the chairs. Cut to the 2002 photograph.', 'There were twenty of us, young men and women.'),
                 ('0:20', 'Close on him.', 'We had a message: grace, and faith. And we saw the power of God.'),
                 ('0:32', 'Prayer and healing footage. Back in the room, the first people come in and sit.', 'And the church grew, rapidly.'),
                 ('0:45', 'The building going up. More chairs filled.', 'We built a church.'),
                 ('0:55', 'Campuses, the auditorium in worship. The room is nearly full.', 'Today more than three thousand people worship with us each week, across five campuses in Nagaland.'),
                 ('1:08', 'The branch mosaic, mission footage.', 'There are forty branch churches and mission works in India, Nepal and Myanmar.'),
                 ('1:18', 'Students take the last chairs.', 'We train labourers at Faith Harvest Bible School, and leaders at the School of the Supernatural.'),
                 ('1:30', 'Crusade and conference footage; pastors.', 'I have been called to carry this to the nations, in conferences, revival meetings and crusades, and to help raise up hundreds of pastors and leaders.'),
                 ('1:42', 'Every chair is full. He stands.', 'Over twenty years ago, a word was spoken over this work. Today it is a river of grace.'),
                 ('1:50', 'He opens the door. Cut to the full auditorium.', 'And it started here.'),
                 ('1:56', 'SK logo.', '')]),
    dict(id='voices', name='Many Voices', length='2:00', shoot='Ten short pieces to camera; phones are fine', voice='Ten people from the church, one line each',
         best='The church family, anniversaries, social media', effort='Medium: organising people',
         idea='The story is handed from person to person. Each one says one line of it to camera and the next one carries on, ending with Pastor Shan.',
         diff='The same script, but spoken by the people it happened to, so it is told by the church rather than about it. Each speaker says only a line that is true for them: a founding member says the 2002 line, a branch pastor says the branches line, a student says the school line.',
         look='Everyone is framed the same way, centred and at eye level, each in their own place: a home, a classroom, a village church. That makes the hand-offs rhythmic. Hard cuts on the beat. On screen, each person gets only their name and where they are.',
         needs='Ten people for whom their line is true. A one-page guide to filming on a phone (framing, light, sound). One afternoon of collecting clips.',
         frames=[('room2', '0:00', 'A founding member.', 'voice', 'Founding member'),
                 ('touch26', '0:24', 'A member, at prayer.', 'voice', 'Member, Kohima'),
                 ('campuses', '0:40', 'A member at one of the five campuses.', 'voice', 'Campus member'),
                 ('bible', '1:05', 'A Bible school student.', 'voice', 'Student, Faith Harvest Bible School'),
                 ('pastorc', '1:45', 'Pastor Shan closes it.', 'voice', 'Pastor Shan Kikon')],
         script=[('0:00', 'Founding member, at home.', 'In 2002 we were twenty young men and women in a small room in Kohima.'),
                 ('0:10', 'Member.', 'We came for a radical message of grace and faith.'),
                 ('0:18', 'Member, in a service.', 'And we saw the manifestation of the power of God.'),
                 ('0:26', 'Someone who helped build, at the building.', 'The church grew rapidly, and this building went up.'),
                 ('0:36', 'Member at a campus.', 'Now we are one of five campuses in Nagaland, more than three thousand people every week.'),
                 ('0:48', 'Pastor of a branch church in India, Nepal or Myanmar.', 'And one of forty branch churches and mission works in India, Nepal and Myanmar.'),
                 ('1:00', 'Bible school student.', 'At Faith Harvest Bible School we are trained as labourers for the harvest of souls.'),
                 ('1:10', 'School of the Supernatural student.', 'At the School of the Supernatural, we are trained and equipped as leaders.'),
                 ('1:20', 'A pastor he raised up.', 'Pastor Shan\'s apostolic gift has raised up hundreds of pastors and leaders. I am one of them.'),
                 ('1:32', 'A member at a crusade or conference.', 'His ministry of healings, deliverances and the gifts of the Spirit has reached the nations.'),
                 ('1:44', 'Pastor Shan.', 'What God began in a small room, what was prophesied over twenty years back, is now a river of grace.'),
                 ('1:56', 'SK logo.', '')]),
    dict(id='numbers', name='By the Numbers', length='0:45', shoot='None', voice='None: music and words on screen',
         best='Instagram and Facebook Reels, WhatsApp Status, before a service', effort='Low',
         idea='A 45-second vertical reel: the story as ten numbers, each one huge, with the footage playing inside the figures.',
         diff='No narration at all. Each beat is one figure filling the screen, with the footage showing through the figures and a short line under them. It is quick, made for phones, and can be cut from the same footage as any longer film.',
         look='9:16 and 1:1. The bold white type of look B, with the footage cut out of the figures. One red accent. A cut on every beat of the music, about four seconds per number.',
         needs='Music with a strong beat (licensed). Nothing else new.',
         frames=[('y2002', '0:00', '2002, a small room.', 'num', '2002|a small room'),
                 ('room2', '0:04', '20 young men and women.', 'num', '20|young men and women'),
                 ('worship', '0:12', '3000+ every week.', 'num', '3000+|every week'),
                 ('campuses', '0:16', '5 campuses in Nagaland.', 'num', '5|campuses in Nagaland'),
                 ('mosaic', '0:20', '40 branch churches and mission works.', 'num', '40|branch churches'),
                 ('leaders', '0:28', 'Hundreds of pastors and leaders.', 'num', '100s|of pastors and leaders')],
         script=[('0:00', '2002 (footage inside: the 2002 photograph)', 'a small room in Kohima'),
                 ('0:04', '20', 'young men and women'),
                 ('0:08', '1 message', 'grace and faith'),
                 ('0:12', '3000+', 'every week'),
                 ('0:16', '5', 'campuses in Nagaland'),
                 ('0:20', '40', 'branch churches and mission works'),
                 ('0:24', '3 nations', 'India, Nepal, Myanmar'),
                 ('0:28', 'Hundreds', 'of pastors and leaders raised up'),
                 ('0:32', 'Thousands', 'blessed'),
                 ('0:37', '1 river of grace', 'Pastor Shan Kikon'),
                 ('0:41', 'SK logo', 'Faith Harvest Church, Kohima')]),
    dict(id='sunday', name='A Sunday in Kohima', length='2:30', shoot='One full Sunday, a crew of two', voice='Pastor Shan, a few lines',
         best='YouTube, the website, a documentary feel', effort='High',
         idea='One real Sunday from dawn to night, filmed quietly. The twenty-year story comes up in short titles at the moments that echo it.',
         diff='This is observational, not a promo. We watch a real day: chairs being set out, rehearsal, doors opening, the service, the prayer line, the evening. The history appears as small lines of text at matching moments. Setting out chairs, for example, gets "2002: twenty chairs".',
         look='Natural light, handheld but steady, real sound up front, music only at the end. Plain small titles, lower left. Times of day as chapter marks.',
         needs='Permission to film a full Sunday, two people with cameras and a sound recorder, and a short interview with Pastor Shan for his few lines.',
         frames=[('aerial', 'Dawn', 'Kohima wakes up. The church from the air.', 'time', 'Dawn'),
                 ('room1', 'Morning', 'Chairs set out. "2002: twenty chairs".', 'time', 'Morning'),
                 ('worship', 'Service', 'The doors open. "3000+ every week".', 'time', 'Service'),
                 ('prayer26', 'Afternoon', 'The prayer line.', 'time', 'Afternoon'),
                 ('stage', 'Night', 'The evening service, the lights.', 'time', 'Night')],
         script=[('Dawn', 'Mist over Kohima. The church from the air. Real sound.', 'Title: Kohima, Nagaland.'),
                 ('Morning', 'Volunteers set out chairs in a room.', 'Title: 2002. A small room. Twenty chairs.'),
                 ('', 'Worship team rehearses.', 'Pastor Shan (interview): a line on the message of grace and faith.'),
                 ('Service', 'Doors open; people stream in, the auditorium fills.', 'Title: 3000+ every week, five campuses.'),
                 ('', 'Pastor Shan preaches.', 'Title: Pastor Shan Kikon.'),
                 ('', 'Prayer line.', 'Title: Healings. Deliverances. The gifts of the Spirit.'),
                 ('Afternoon', 'Bible school students; a call or message from a branch church.', 'Title: 40 branch churches and mission works in India, Nepal and Myanmar.'),
                 ('Night', 'Evening service, lights, worship.', 'Pastor Shan (interview): a line on what was prophesied over twenty years back, a river of grace.'),
                 ('', 'The empty room afterwards; chairs stacked.', 'Title: It began in a small room.'),
                 ('', 'SK logo.', '')]),
    dict(id='timeline', name='History Timeline', length='1:10', shoot='None. Built on the template you sent', voice='None: music and titles (narration optional)',
         best='Anniversaries, opening a service or conference, social media', effort='Low to medium: After Effects',
         idea='Your After Effects template, History Trailer and Timeline: the story as seventeen title cards, each a big figure with one short line, over old film with scratches and light leaks.',
         diff='It treats the ministry as history. Every step gets a card on aged, scratched film, with photographs sliding past in layers. The story has one firm date, 2002, so the big year slots carry its figures instead (2002, 20, 3000+, 5, 40, 100s), with single words such as GRACE and POWER for the rest. No years are invented.',
         look='Montserrat Bold, as in the template. Grunge and dust textures, film scratches, light leaks and a warm faded grade, with the template\'s own masks for the transitions. The 2002 photographs suit it best. Newer footage gets the same aged look so everything matches.',
         needs='After Effects with the template\'s footage folder (Design Elements, textures, light leaks), which is not in the zip. The seventeen title slots typed in, about 40 photographs and clips placed, and a licensed music track. Fonts: Montserrat Bold and Nexa Bold.',
         frames=[('y2002', 'Card 2', 'A small room in Kohima.', 'vint', '2002|a small room in kohima'),
                 ('room2', 'Card 3', 'Twenty young men and women.', 'vint', '20|young men and women'),
                 ('worship', 'Card 7', 'Weekly attendance.', 'vint', '3000+|weekly attendance'),
                 ('mosaic', 'Card 9', 'Branch churches and mission works.', 'vint', '40|branch churches and mission works'),
                 ('pastor', 'Card 13', 'Pastor Shan Kikon.', 'vint', 'SK|pastor shan kikon'),
                 ('stage', 'Card 17', 'The end card.', 'vint', 'A RIVER OF GRACE|faith harvest church, kohima')],
         script=[('1 · 0:00', '2002 · the church from the air', 'faith harvest church presents'),
                 ('2 · 0:04', '2002 · the 2002 photographs', 'a small room in kohima, nagaland'),
                 ('3 · 0:08', '20 · the fellowship', 'young men and women'),
                 ('4 · 0:12', 'GRACE · preaching', 'a radical message of grace and faith'),
                 ('5 · 0:16', 'POWER · prayer and healing', 'the manifestation of the power of god'),
                 ('6 · 0:20', 'GREW · the building going up', 'the church grew rapidly'),
                 ('7 · 0:24', '3000+ · the auditorium in worship', 'weekly attendance'),
                 ('8 · 0:28', '5 · the campuses', 'campuses in nagaland'),
                 ('9 · 0:32', '40 · the branch mosaic', 'branch churches and mission works'),
                 ('10 · 0:36', '3 · mission footage', 'nations: india, nepal, myanmar'),
                 ('11 · 0:40', 'BIBLE · students', 'faith harvest bible school'),
                 ('12 · 0:44', 'SPIRIT · the School of the Supernatural', 'training and equipping leaders'),
                 ('13 · 0:48', 'SK · Pastor Shan on stage', 'pastor shan kikon'),
                 ('14 · 0:52', 'HEAL · prayer lines', 'healings, deliverances, gifts of the spirit'),
                 ('15 · 0:56', '100s · pastors and leaders', 'pastors and leaders raised up'),
                 ('16 · 1:00', '20+ · old photographs fading into today', 'prophesied over 20 years back'),
                 ('17 · 1:04', 'A RIVER OF GRACE · the stage, wide', 'faith harvest church, kohima')]),
]


def overlay(kind, arg):
    if kind == 'counter':
        return f'<span class="ctr">{e(arg)}</span>'
    if kind == 'rew':
        return f'<span class="scan"></span><span class="ctr">{e(arg)}</span><span class="rwd"><i></i><i></i></span>'
    if kind == 'line':
        paths = {
            'a': 'M-5 70 C 20 60, 30 30, 50 40 S 80 70, 105 55',
            'b': 'M-5 40 C 25 55, 45 60, 60 45 S 85 30, 105 45',
            'c': 'M-5 80 C 30 75, 40 50, 60 55 S 90 60, 105 35',
            'd': 'M-5 60 C 15 50, 35 45, 50 50 S 70 30, 105 20 M50 50 C 65 60, 80 75, 105 80',
        }
        return f'<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="{paths[arg]}"/></svg>'
    if kind == 'split':
        d = ''.join(f'<path d="M-5 50 C 25 50, 40 50, 50 50 S 75 {10 + i * 20}, 105 {10 + i * 20}"/>' for i in range(5))
        return f'<svg viewBox="0 0 100 100" preserveAspectRatio="none">{d}</svg>'
    if kind == 'wide':
        return '<span class="glow"></span>'
    if kind == 'scope':
        return f'<span class="sub">{e(arg)}</span>'
    if kind == 'voice':
        return f'<span class="who"><b></b>{e(arg)}</span>'
    if kind == 'vint':
        big, small = arg.split('|')
        return f'<span class="grain"></span><span class="yr"><b style="--n:{max(len(big), 4)}">{e(big)}</b><span>{e(small)}</span></span>'
    if kind == 'time':
        return f'<span class="tod">{e(arg)}</span>'
    return ''


def frame_html(c, fr):
    img, t, cap, kind, arg = fr
    if kind == 'num':
        big, small = arg.split('|')
        return (f'<figure class="v"><div class="phone" style="--img:url(f/{img}.jpg)">'
                f'<span class="big" style="--n:{max(len(big), 2)}">{e(big)}</span><span class="sm">{e(small)}</span></div>'
                f'<figcaption><b>{e(t)}</b> {e(cap)}</figcaption></figure>')
    cls = {'scope': 'shot scope', 'vint': 'shot vint'}.get(kind, 'shot')
    return (f'<figure><div class="{cls}"><img src="f/{img}.jpg" alt="{e(cap)}" loading="lazy">{overlay(kind, arg)}</div>'
            f'<figcaption><b>{e(t)}</b> {e(cap)}</figcaption></figure>')


def script_html(c):
    head = ('Time', 'On screen', 'Words') if c['id'] != 'numbers' else ('Time', 'Figure', 'Line under it')
    if c['id'] == 'sunday':
        head = ('Part of the day', 'Picture', 'Words')
    if c['id'] == 'timeline':
        head = ('Card', 'Big figure · picture', 'Line under it')
    rows = ''.join(
        f'<tr><td data-l="{head[0]}">{e(a)}</td><td data-l="{head[1]}">{e(b)}</td><td data-l="{head[2]}" class="w">{e(w)}</td></tr>'
        for a, b, w in c['script'])
    return f'<div class="tw"><table class="stack"><thead><tr>{"".join(f"<th>{h}</th>" for h in head)}</tr></thead><tbody>{rows}</tbody></table></div>'


def concept_html(i, c):
    fr = ''.join(frame_html(c, f) for f in c['frames'])
    vert = ' vert' if c['id'] == 'numbers' else ''
    return f'''
<section class="band concept" id="{c['id']}">
  <div class="wrap">
    <div class="ch">
      <div>
        <p class="no">Concept {i + 1} of {len(C)}</p>
        <h2>{e(c['name'])}</h2>
        <p class="idea">{e(c['idea'])}</p>
      </div>
      <dl class="facts">
        <div><dt>Length</dt><dd>{e(c['length'])}</dd></div>
        <div><dt>New filming</dt><dd>{e(c['shoot'])}</dd></div>
        <div><dt>Voice</dt><dd>{e(c['voice'])}</dd></div>
        <div><dt>Effort</dt><dd>{e(c['effort'])}</dd></div>
      </dl>
    </div>
    <div class="board{vert}">{fr}</div>
    <div class="cols">
      <div><h3>How it is told differently</h3><p>{e(c['diff'])}</p></div>
      <div><h3>Look and sound</h3><p>{e(c['look'])}</p></div>
      <div><h3>What it needs</h3><p>{e(c['needs'])}</p></div>
    </div>
    <h3 class="sh">Script</h3>
    {script_html(c)}
  </div>
</section>'''


def main():
    rows = ''.join(
        f'<tr><td data-l="Concept"><a href="#{c["id"]}">{e(c["name"])}</a></td><td data-l="Length">{e(c["length"])}</td>'
        f'<td data-l="New filming">{e(c["shoot"])}</td><td data-l="Voice">{e(c["voice"])}</td><td data-l="Best for">{e(c["best"])}</td></tr>'
        for c in C)
    facts = ''.join(f'<li><b>{e(a)}</b><span>{e(b)}</span></li>' for a, b in FACTS)
    links = ''.join(f'<a href="#{c["id"]}">{e(c["name"])}</a>' for c in C)
    body = ''.join(concept_html(i, c) for i, c in enumerate(C))
    OUT.write_text(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Seven new film concepts</title>
<meta name="claude:search" content="A pitch page of seven film concepts that retell a church ministry's story in new ways: a rewind, a river, a first-person room, a relay of voices, a numbers reel, a day in the life and a vintage history timeline. Each concept has a storyboard of real video frames, a timed script and production notes, set in bold white type on near-black with a red accent. Also a treatment, creative brief or concept deck.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Inter:wght@400;500;600&family=Montserrat:wght@700;800&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:dark;--bg:#0b0b0d;--bg2:#141417;--ink:#f4f4f2;--soft:#b9b9b4;--line:#2a2a2e;--red:#e0322b}}
:root[data-theme=light],:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
html{{scroll-padding-top:72px}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}}
img{{max-width:100%;display:block}}
a{{color:inherit}}
.band{{padding-block:clamp(32px,5vw,72px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}}
.wrap{{max-width:1240px;margin:0 auto}}
h1,h2,.big,.ctr,.facts dd,.steps b,.no{{font-family:Archivo,'Arial Narrow',sans-serif;font-stretch:68%;font-weight:850;line-height:1.02;letter-spacing:0}}
h1{{font-size:clamp(36px,6vw,64px);margin:0 0 18px;text-transform:uppercase}}
h2{{font-size:clamp(34px,5vw,52px);margin:0 0 12px;text-transform:uppercase}}
h3{{font-size:17px;margin:0 0 6px;font-weight:600}}
p{{margin:0 0 12px;max-width:70ch}}
.hero{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:clamp(20px,4vw,56px);align-items:center;padding-top:clamp(28px,4vw,56px)}}
.hero .lede{{font-size:clamp(17px,1.6vw,19px);color:var(--ink)}}
.rec{{border-left:6px solid var(--red);padding:12px 16px;background:var(--bg2);margin:20px 0 0}}
.rec p{{margin:0 0 6px}} .rec p:last-child{{margin:0}}
.pair{{display:grid;grid-template-columns:1fr 1fr;gap:6px;position:relative}}
.pair figure{{margin:0;position:relative}}
.pair img{{aspect-ratio:4/5;object-fit:cover;width:100%}}
.pair span{{position:absolute;left:12px;bottom:10px;font:850 clamp(28px,4vw,48px)/1 Archivo,sans-serif;font-stretch:68%;text-shadow:0 2px 12px #000a}}
.pair figure:last-child span{{color:#fff}}
.pair figure:first-child span{{color:#fff}}
.pcap{{color:var(--soft);font-size:14px;margin-top:8px}}
.links{{display:flex;gap:8px 18px;flex-wrap:wrap;padding-block:14px;border-block:1px solid var(--line);font-weight:600}}
.links a{{text-decoration:none;padding:10px 0}} .links a:hover{{color:var(--red)}}
.steps{{list-style:none;margin:16px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:2px}}
.steps li{{background:var(--bg2);padding:14px 16px;display:flex;flex-direction:column;gap:4px}}
.steps b{{font-size:26px;text-transform:uppercase}}
.steps li:last-child b{{color:var(--red)}}
.steps span{{color:var(--soft);font-size:15px}}
.note{{color:var(--soft);font-size:14px;margin-top:12px}}
.tw{{overflow-x:auto}}
table{{width:100%;border-collapse:collapse;font-size:15px}}
th{{text-align:left;font-weight:600;color:var(--soft);padding:10px 12px;border-bottom:2px solid var(--line)}}
td{{padding:12px;border-bottom:1px solid var(--line);vertical-align:top}}
td.w{{color:var(--ink);font-weight:500}}
.cmp td:first-child a{{font-weight:600;text-decoration-color:var(--red);text-underline-offset:4px}}
.concept{{border-top:1px solid var(--line)}}
.concept:nth-of-type(even){{background:var(--bg2)}}
.concept:nth-of-type(even) .steps li{{background:var(--bg)}}
.ch{{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:clamp(16px,3vw,40px);align-items:end;margin-bottom:22px}}
.no{{color:var(--red);font-size:20px;margin:0 0 6px}}
.idea{{font-size:clamp(17px,1.6vw,20px)}}
.facts{{display:grid;grid-template-columns:1fr 1fr;gap:14px 20px;margin:0}}
.facts dt{{color:var(--soft);font-size:13px}}
.facts dd{{margin:0;font-size:22px;text-transform:uppercase}}
.board{{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:26px}}
.board.vert{{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}}
figure{{margin:0}}
figcaption{{font-size:14px;color:var(--soft);margin-top:6px;line-height:1.4}}
figcaption b{{color:var(--ink);margin-right:4px}}
.shot{{position:relative;aspect-ratio:16/9;overflow:hidden;background:#000}}
.shot img{{width:100%;height:100%;object-fit:cover}}
.shot.scope img{{height:76%;margin-top:6.5%}}
.ctr{{position:absolute;top:8px;right:10px;font-size:clamp(26px,3vw,38px);color:#fff;text-shadow:0 2px 10px #000b}}
.scan{{position:absolute;inset:0;background:repeating-linear-gradient(0deg,#fff1 0 2px,transparent 2px 7px);mix-blend-mode:screen}}
.scan::after{{content:"";position:absolute;left:0;right:0;top:38%;height:9%;background:#fff3}}
.rwd{{position:absolute;left:10px;top:12px;display:flex}}
.rwd i{{width:0;height:0;border-style:solid;border-width:9px 14px 9px 0;border-color:transparent #fff transparent transparent}}
.shot svg{{position:absolute;inset:0;width:100%;height:100%}}
.shot path{{fill:none;stroke:var(--red);stroke-width:3;vector-effect:non-scaling-stroke;filter:drop-shadow(0 0 4px #e0322b)}}
.glow{{position:absolute;left:-10%;right:-10%;top:52%;height:16%;background:linear-gradient(90deg,transparent,#e0322baa 20%,#ffd9c8cc 50%,#e0322baa 80%,transparent);border-radius:50%;filter:blur(6px)}}
.sub{{position:absolute;left:0;right:0;bottom:3%;text-align:center;font-size:clamp(12px,1.1vw,14px);color:#fff;padding:0 8px}}
.who{{position:absolute;left:10px;bottom:10px;display:flex;align-items:center;gap:8px;font-weight:600;font-size:13px;color:#fff;text-shadow:0 1px 6px #000c;padding-right:8px}}
.who b{{width:5px;height:26px;background:var(--red);flex:none}}
.vint img{{filter:sepia(.5) contrast(1.15) brightness(.78) saturate(.75)}}
.grain{{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 45%,#0009 100%),repeating-linear-gradient(90deg,transparent 0 41px,#fff3 41px 42px,transparent 42px 113px)}}
.yr{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:8px;font-family:Montserrat,Inter,sans-serif;color:#f4ecdc;text-shadow:0 2px 10px #000c}}
.shot.vint{{container-type:inline-size}}
.yr b{{font-weight:800;font-size:min(calc(150cqw / var(--n)),24cqw);line-height:1}}
.yr span{{font-weight:700;font-size:13px;margin-top:6px}}
.tod{{position:absolute;left:10px;top:8px;font-weight:600;font-size:14px;color:#fff;background:#0009;padding:3px 8px}}
.phone{{aspect-ratio:9/16;background:#0b0b0d;position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:10px;overflow:hidden;border:1px solid var(--line);container-type:inline-size}}
.phone .big{{font-size:min(calc(165cqw / var(--n)),60cqw);background:var(--img) center/cover;-webkit-background-clip:text;background-clip:text;color:transparent;filter:brightness(1.35) contrast(1.1)}}
.phone .sm{{color:#fff;font-size:12px;text-align:center;margin-top:8px;font-weight:600}}
.phone::after{{content:"";position:absolute;left:50%;bottom:22%;width:26px;height:3px;background:var(--red);transform:translateX(-50%)}}
.cols{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(16px,3vw,36px);margin-bottom:24px}}
.cols p{{color:var(--soft);font-size:15.5px}}
.sh{{font-size:20px;margin-bottom:8px}}
.end{{border-top:1px solid var(--line)}}
@media(max-width:860px){{.hero,.ch,.cols{{grid-template-columns:minmax(0,1fr)}}}}
@media(max-width:600px){{table{{font-size:14px}}.stack thead{{display:none}}.stack tr{{display:grid;padding-block:10px;border-bottom:1px solid var(--line)}}.stack td{{display:flow-root;border:0;padding:3px 0;padding-inline-start:7.5em;text-align:start}}.stack td::before{{content:attr(data-l);float:inline-start;width:7em;margin-inline-start:-7.5em;color:var(--soft);font-weight:400}}.stack td:empty{{display:none}}}}
</style>
</head>
<body>
<header class="band">
  <div class="wrap hero">
    <div>
      <h1>Pastor Shan Kikon: seven new ways to tell the story</h1>
      <p class="lede">The same story as the current film, from a small room in 2002 to a river of grace in several nations. Each concept tells it a different way, with a storyboard made from the church's own footage, a timed script and what it would take to make.</p>
      <div class="rec">
        <p><b>My pick: Rewind</b> for the next main film. It needs no new filming, only a new voiceover, and opens with today's full auditorium as the hook.</p>
        <p>Cut <b>By the Numbers</b> alongside it for Reels and Status. If you can get half a day with Pastor Shan, <b>Back to the Room</b> is the most personal of the seven.</p>
      </div>
    </div>
    <div>
      <div class="pair">
        <figure><img src="f/y2002.jpg" alt="The fellowship in 2002"><span>2002</span></figure>
        <figure><img src="f/today.jpg" alt="The stage and auditorium today" style="object-position:58% 50%"><span>Today</span></figure>
      </div>
      <p class="pcap">The two ends of every version: the 2002 fellowship, and the stage today.</p>
    </div>
  </div>
</header>

<nav class="band" style="padding-block:0"><div class="wrap links scroll">{links}<a href="#compare">Compare</a></div></nav>

<section class="band" id="story">
  <div class="wrap">
    <h2>The story every version keeps</h2>
    <p>Nothing is added or changed. Every concept tells these facts, and only these.</p>
    <ul class="steps">{facts}</ul>
    <p class="note">Taken from the words on screen in the current film, which follow its voiceover. No transcript was available, so the wording of the original voiceover may differ slightly.</p>
  </div>
</section>

<section class="band" id="compare" style="padding-top:0">
  <div class="wrap">
    <h2>The seven at a glance</h2>
    <div class="tw"><table class="stack cmp"><thead><tr><th>Concept</th><th>Length</th><th>New filming</th><th>Voice</th><th>Best for</th></tr></thead><tbody>{rows}</tbody></table></div>
  </div>
</section>
{body}
<footer class="band end">
  <div class="wrap">
    <p class="note">Storyboard frames are stills from the church's own footage; the lines, counters and figures drawn over them show the idea, not finished design. Lines for Pastor Shan and church members are drafts for them to say in their own words. Each person should only say a line that is true for them.</p>
  </div>
</footer>
</body>
</html>
''')
    print('wrote', OUT)


if __name__ == '__main__':
    main()

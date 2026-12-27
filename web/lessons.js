
// ---------- note parsing ----------
// C position for each hand (used by the first lessons and by free play): letter -> [midi, finger]
const POS = {
  R:{C:[60,1],D:[62,2],E:[64,3],F:[65,4],G:[67,5]},
  L:{C:[48,5],D:[50,4],E:[52,3],F:[53,2],G:[55,1]}
};
// "E D C" in C position -> steps
function cpos(hand, s){
  return s.trim().split(/\s+/).map(t=>{
    let h = hand, n = t;
    if (t.includes(":")) { [h,n] = t.split(":"); h = h.toUpperCase(); }
    const [midi, finger] = POS[h][n];
    return {notes:[{midi, finger, hand:h, name:n, oct:Math.floor(midi/12)-1}], beats:1};
  });
}
// Full form: [l:|r:]Name[#|b]Octave-Finger, chords joined with +, optional _beats per step.
// "rest" or "rest_2" is a rest. "|" leaves a gap before the next step, "^" means "move your hand" there.
const BASE = {C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const accName = a => a==="#" ? "♯" : a==="b" ? "♭" : "";
function seq(hand, str){
  const steps = []; let flag = {};
  for(const raw of String(str).trim().split(/\s+/)){
    if(!raw) continue;
    if(raw==="|"){ flag.gap = true; continue; }
    if(raw==="^"){ flag.gap = true; flag.move = true; continue; }
    const us = raw.lastIndexOf("_");
    const body = us>0 ? raw.slice(0,us) : raw;
    const beats = us>0 ? parseFloat(raw.slice(us+1)) : 1;
    if(!(beats>0 && beats<=16)) throw new Error("bad length "+raw);
    if(body==="rest"){ steps.push(Object.assign({notes:[], rest:true, beats}, flag)); flag = {}; continue; }
    const notes = body.split("+").map(t=>{
      const m = /^(?:([lrLR]):)?([A-G])([#b]?)(\d)-([1-5])$/.exec(t);
      if(!m) throw new Error("bad note "+t);
      const h = m[1] ? m[1].toUpperCase() : hand;
      const midi = 12*(+m[4]+1) + BASE[m[2]] + (m[3]==="#"?1:m[3]==="b"?-1:0);
      if(midi<LOW || midi>HIGH) throw new Error("off the keyboard "+t);
      return {midi, finger:+m[5], hand:h, name:m[2]+accName(m[3]), oct:+m[4]};
    });
    steps.push(Object.assign({notes, beats}, flag)); flag = {};
  }
  return steps;
}
// zip a left-hand line and a right-hand line into steps played together
function together(lh, rh){
  const a = seq("L", lh), b = seq("R", rh);
  if(a.length!==b.length) throw new Error("hands differ in length");
  return a.map((s,i)=>({notes:[...s.notes, ...b[i].notes], beats:b[i].beats, gap:s.gap||b[i].gap, move:s.move||b[i].move}));
}

// ---------- lessons ----------
const LV1 = "Level 1 · Basics", LV2 = "Level 2 · Beyond five keys";
const LEVEL_INFO = {
  [LV1]: "Start here. How to sit and practise, every key on the keyboard, finger numbers, and the C position for each hand.",
  [LV2]: "Moving the hand without looking: thumb under and finger over, real scales with the standard fingering, counting rhythm, both hands together and your first chords.",
  "My songs": "Songs you added from a link. They stay on this device only."
};

const GUIDE_PRACTICE = `
<h3>Slow and right beats fast and wrong</h3>
<ul>
<li>Play slowly enough that you rarely make a mistake. Your hands learn exactly what you repeat, mistakes included.</li>
<li>Always use the finger the screen shows. The right fingering now is what lets you play faster later, with nothing to unlearn.</li>
<li>Learn each hand on its own first, then put the hands together.</li>
</ul>
<h3>Little and often</h3>
<ul>
<li>15 to 20 minutes every day does more than one long session a week.</li>
<li>Aim for three stars on a lesson before you move on, and come back to older lessons now and then.</li>
</ul>
<h3>Watch the screen, feel the keys</h3>
<ul>
<li>Find your place by feeling the black keys, which come in groups of two and three. Over time you'll look down less and less.</li>
<li>Press <b>Listen</b> before a new lesson so you know how it should sound.</li>
</ul>`;

const GUIDE_POSTURE = `
<h3>How to sit</h3>
<ul>
<li>Sit facing the middle of the keyboard, on the front half of the bench or chair, with your feet flat on the floor.</li>
<li>Sit far enough back that your elbows are a little in front of your body and can move freely.</li>
<li>Set the height so your forearms are about level with the keys.</li>
<li>Sit tall but loose: shoulders down, not hunched.</li>
</ul>
<h3>Hand shape</h3>
<ul>
<li>Curve your fingers as if you were holding a small ball.</li>
<li>Play on the tips of fingers 2 to 5, and on the outer corner of your thumb.</li>
<li>Keep your wrists level with your hands, not dropped below the keys or raised high.</li>
<li>Keep your fingers close to the keys. Don't lift them high between notes.</li>
<li>Press with the finger, not by pushing with your whole arm.</li>
</ul>
<h3>Finger numbers</h3>
<p>Both hands count the same way: <b>thumb 1, index 2, middle 3, ring 4, pinky 5</b>. Every lesson uses these numbers.</p>
<h3>If anything hurts</h3>
<p>Stop, shake your hands loose and rest. Playing should never hurt. Pain or tiredness usually means a wrist or shoulder is too stiff.</p>`;

const BASE_LESSONS = [
  // ===== Level 1 =====
  {id:"g0", level:LV1, group:"Before you play", guide:true, title:"Practise the right way", sub:"Habits that save you relearning later", body:GUIDE_PRACTICE},
  {id:"g1", level:LV1, group:"Before you play", guide:true, title:"Sit and shape your hands", sub:"Posture, curved fingers, finger numbers", body:GUIDE_POSTURE},

  {id:"k1", level:LV1, group:"Know the keyboard", title:"Find every C", sub:"C sits just left of the two black keys", showOct:true,
   tip:"Black keys come in groups of <b>two</b> and <b>three</b>. <b>C is the white key just left of every group of two.</b> The C nearest the middle is <b>middle C</b> (called C4). The next C up is C5, the next down is C3. Here we only practise finding keys, so use your middle finger (3).",
   steps:seq("R","C4-3 C5-3 C6-3 C5-3 C4-3 l:C3-3 r:C4-3 l:C3-3 r:C6-3 r:C4-3")},
  {id:"k2", level:LV1, group:"Know the keyboard", title:"All seven white keys", sub:"C D E F G A B, then C again", showOct:true,
   tip:"The white keys are named <b>C D E F G A B</b>, then it starts again at C. D sits between the two black keys, F is just left of the three black keys, and B is just right of them. When you see <b>↷</b>, lift your hand and move it so the shown finger lands on its key. Don't stretch.",
   steps:seq("R","C4-1 D4-2 E4-3 F4-4 G4-5 ^ G4-1 A4-2 B4-3 C5-4 B4-3 A4-2 G4-1 ^ G4-5 F4-4 E4-3 D4-2 C4-1")},
  {id:"k3", level:LV1, group:"Know the keyboard", title:"Black keys: sharps and flats", sub:"Every black key has two names",
   tip:"A black key is named after a white key next to it. <b>♯ sharp</b> means the key just to the right, <b>♭ flat</b> the key just to the left. So the black key between C and D is both <b>C♯ and D♭</b>: same key, two names. The lesson uses both names on purpose. Play black keys a little further in, towards the back.",
   steps:seq("R","C#4-3 Db4-3 F#4-3 Gb4-3 Bb4-3 A#4-3 Eb4-3 D#4-3 Ab4-3 G#4-3 Bb4-3 F#4-3 C#4-3 Eb4-3")},

  {id:"h1", level:LV1, group:"Finger numbers", title:"Same numbers, both hands", sub:"Thumbs are 1, pinkies are 5",
   tip:"Both hands in C position: right thumb on middle C, left pinky on the C below. Play each finger number on the right hand, then the same number on the left. <b>Say the number out loud</b> as you play.",
   steps:seq("R","r:C4-1 l:G3-1 r:D4-2 l:F3-2 r:E4-3 l:E3-3 r:F4-4 l:D3-4 r:G4-5 l:C3-5 | r:G4-5 l:C3-5 r:F4-4 l:D3-4 r:E4-3 l:E3-3 r:D4-2 l:F3-2 r:C4-1 l:G3-1")},

  {id:"r1", level:LV1, group:"Right hand · C position", title:"Thumb on middle C", sub:"New keys C D E · fingers 1 2 3",
   tip:"Put your <b>right thumb on middle C</b> (the C just left of the two black keys in the middle). Index finger rests on D, middle finger on E.",
   steps:cpos("R","C C D D E E D D C C D E D C E D C D E C")},
  {id:"r2", level:LV1, group:"Right hand · C position", title:"Add F and G", sub:"New keys F G · fingers 4 5",
   tip:"Keep your thumb on middle C. Your <b>ring finger plays F</b> and your <b>pinky plays G</b>. One finger per key, no sliding.",
   steps:cpos("R","F F G G F G E F G F E D C D E F G G F E D C")},
  {id:"r3", level:LV1, group:"Right hand · C position", title:"Five-finger walk", sub:"C to G and back · 1 2 3 4 5",
   tip:"Walk up and down the five keys. Aim for an even pace before going fast.",
   steps:cpos("R","C D E F G F E D C D E F G F E D C")},
  {id:"r4", level:LV1, group:"Right hand · C position", title:"Skipping keys", sub:"C E G · fingers 1 3 5",
   tip:"Skip a key each time. Fingers 1, 3 and 5 make the C chord shape you'll use a lot later.",
   steps:cpos("R","C E G E C D F D E G E C D F E D C")},
  {id:"l1", level:LV1, group:"Left hand · C position", title:"Pinky on low C", sub:"New keys C D E · fingers 5 4 3",
   tip:"Put your <b>left pinky on the C one octave below middle C</b>. Ring finger rests on D, middle finger on E. The left hand counts from the thumb too, so the pinky is 5.",
   steps:cpos("L","C C D D E E D D C C D E D C E D C D E C")},
  {id:"l2", level:LV1, group:"Left hand · C position", title:"Add F and G", sub:"New keys F G · fingers 2 1",
   tip:"Your <b>left index finger plays F</b> and your <b>left thumb plays G</b>.",
   steps:cpos("L","F F G G F G E F G F E D C D E F G G F E D C")},
  {id:"l3", level:LV1, group:"Left hand · C position", title:"Five-finger walk", sub:"C to G and back · 5 4 3 2 1",
   tip:"Same walk as the right hand, but now the numbers count down as you go up.",
   steps:cpos("L","C D E F G F E D C D E F G F E D C")},
  {id:"b1", level:LV1, group:"Both hands · C position", title:"Hands take turns", sub:"Left, then right, same note",
   tip:"Both hands in C position. Play each note with the left hand, then the same note with the right. Notice the finger numbers are mirrored.",
   steps:cpos("R","l:C r:C l:D r:D l:E r:E l:F r:F l:G r:G l:F r:F l:E r:E l:D r:D l:C r:C").map((s,i)=>Object.assign(s,{gap:i>0 && i%2===0}))},
  {id:"s1", level:LV1, group:"First songs", title:"Hot Cross Buns", sub:"Right hand · E D C",
   tip:"Your first tune. Press <b>Listen</b> first to hear how it goes.",
   steps:cpos("R","E D C E D C C C C C D D D D E D C")},
  {id:"s2", level:LV1, group:"First songs", title:"Mary Had a Little Lamb", sub:"Right hand · C to G",
   tip:"Thumb on middle C. Press <b>Listen</b> first if you don't know it.",
   steps:cpos("R","E D C D E E E D D D E G G E D C D E E E E D D E D C")},
  {id:"s3", level:LV1, group:"First songs", title:"Ode to Joy", sub:"Right hand · Beethoven",
   tip:"Mostly steps between neighbouring keys. Keep every finger over its own key.",
   steps:cpos("R","E E F G G F E D C C D E E D D E E F G G F E D C C D E D C C")},
  {id:"s4", level:LV1, group:"First songs", title:"Ode to Joy, left hand", sub:"Left hand · same tune, lower",
   tip:"The same tune one octave lower with the left hand. Watch the finger numbers: E is 3, G is your thumb.",
   steps:cpos("L","E E F G G F E D C C D E E D D E E F G G F E D C C D E D C C")},

  // ===== Level 2 =====
  {id:"t1", level:LV2, group:"Thumb under, finger over", title:"Right thumb goes under", sub:"C D E, then thumb on F",
   tip:"After finger 3 plays E, <b>pass your thumb under your hand</b> to play F. Keep the wrist level and let the elbow drift out a little; don't twist the wrist. Coming back down, <b>finger 3 crosses over</b> the thumb to E.",
   steps:seq("R","C4-1 D4-2 E4-3 F4-1 E4-3 D4-2 C4-1 | C4-1 D4-2 E4-3 F4-1 G4-2 A4-3 G4-2 F4-1 E4-3 D4-2 C4-1")},
  {id:"t2", level:LV2, group:"Thumb under, finger over", title:"C major scale, right hand", sub:"1 2 3 · thumb under · 1 2 3 4 5",
   tip:"A <b>scale</b> walks through all seven notes to the next C. The standard right-hand fingering is <b>1 2 3, thumb under, 1 2 3 4 5</b> going up, and the same backwards coming down, with 3 crossing over the thumb.",
   steps:seq("R","C4-1 D4-2 E4-3 F4-1 G4-2 A4-3 B4-4 C5-5 B4-4 A4-3 G4-2 F4-1 E4-3 D4-2 C4-1 | C4-1 D4-2 E4-3 F4-1 G4-2 A4-3 B4-4 C5-5 B4-4 A4-3 G4-2 F4-1 E4-3 D4-2 C4-1")},
  {id:"t3", level:LV2, group:"Thumb under, finger over", title:"Left finger 3 crosses over", sub:"G with the thumb, then 3 over to A",
   tip:"The left hand does the mirror image. Going up, after the thumb plays G, <b>finger 3 crosses over the thumb</b> to A. Coming down, <b>the thumb passes under</b> from A to G.",
   steps:seq("L","F3-2 G3-1 A3-3 B3-2 C4-1 B3-2 A3-3 G3-1 F3-2 | C3-5 D3-4 E3-3 F3-2 G3-1 A3-3 G3-1 F3-2 E3-3 D3-4 C3-5")},
  {id:"t4", level:LV2, group:"Thumb under, finger over", title:"C major scale, left hand", sub:"5 4 3 2 1 · 3 over · 2 1",
   tip:"Standard left-hand fingering: <b>5 4 3 2 1, then 3 crosses over, 2 1</b> going up, and the reverse coming down.",
   steps:seq("L","C3-5 D3-4 E3-3 F3-2 G3-1 A3-3 B3-2 C4-1 B3-2 A3-3 G3-1 F3-2 E3-3 D3-4 C3-5 | C3-5 D3-4 E3-3 F3-2 G3-1 A3-3 B3-2 C4-1 B3-2 A3-3 G3-1 F3-2 E3-3 D3-4 C3-5")},

  {id:"sc1", level:LV2, group:"Scales", title:"C major scale, hands together", sub:"Both hands, one octave apart",
   tip:"Press both keys of each step together. The hands cross at different moments: <b>the right thumb goes under on F</b>, but <b>the left finger 3 crosses over on A</b>. Go slowly; this takes practice for everyone.",
   steps:together("C3-5 D3-4 E3-3 F3-2 G3-1 A3-3 B3-2 C4-1 B3-2 A3-3 G3-1 F3-2 E3-3 D3-4 C3-5",
                  "C4-1 D4-2 E4-3 F4-1 G4-2 A4-3 B4-4 C5-5 B4-4 A4-3 G4-2 F4-1 E4-3 D4-2 C4-1")},
  {id:"sc2", level:LV2, group:"Scales", title:"G major, right hand", sub:"One sharp: F♯",
   tip:"G major uses every white key except F, which becomes <b>F♯</b>. The fingering is the same as C major: <b>1 2 3, thumb under, 1 2 3 4 5</b>.",
   steps:seq("R","G4-1 A4-2 B4-3 C5-1 D5-2 E5-3 F#5-4 G5-5 F#5-4 E5-3 D5-2 C5-1 B4-3 A4-2 G4-1")},
  {id:"sc3", level:LV2, group:"Scales", title:"G major, left hand", sub:"One sharp: F♯",
   tip:"Same as the left-hand C scale: <b>5 4 3 2 1, 3 over, 2 1</b>. Remember the <b>F♯</b>.",
   steps:seq("L","G3-5 A3-4 B3-3 C4-2 D4-1 E4-3 F#4-2 G4-1 F#4-2 E4-3 D4-1 C4-2 B3-3 A3-4 G3-5")},
  {id:"sc4", level:LV2, group:"Scales", title:"F major, right hand", sub:"One flat: B♭ · different fingering",
   tip:"F major has one flat, <b>B♭</b>. The right hand is the odd one out here: <b>1 2 3 4, thumb under on C, 1 2 3 4</b>. That keeps the thumb off the black key.",
   steps:seq("R","F4-1 G4-2 A4-3 Bb4-4 C5-1 D5-2 E5-3 F5-4 E5-3 D5-2 C5-1 Bb4-4 A4-3 G4-2 F4-1")},
  {id:"sc5", level:LV2, group:"Scales", title:"F major, left hand", sub:"One flat: B♭",
   tip:"The left hand uses its usual pattern: <b>5 4 3 2 1, 3 over, 2 1</b>, with finger 2 on <b>B♭</b>.",
   steps:seq("L","F3-5 G3-4 A3-3 Bb3-2 C4-1 D4-3 E4-2 F4-1 E4-2 D4-3 C4-1 Bb3-2 A3-3 G3-4 F3-5")},
  {id:"sc6", level:LV2, group:"Scales", title:"D major, right hand", sub:"Two sharps: F♯ and C♯",
   tip:"D major has two sharps, <b>F♯ and C♯</b>. Fingering is the usual <b>1 2 3, thumb under, 1 2 3 4 5</b>.",
   steps:seq("R","D4-1 E4-2 F#4-3 G4-1 A4-2 B4-3 C#5-4 D5-5 C#5-4 B4-3 A4-2 G4-1 F#4-3 E4-2 D4-1")},
  {id:"sc7", level:LV2, group:"Scales", title:"D major, left hand", sub:"Two sharps: F♯ and C♯",
   tip:"The usual <b>5 4 3 2 1, 3 over, 2 1</b>. Finger 3 lands on <b>F♯</b> and finger 2 on <b>C♯</b>.",
   steps:seq("L","D3-5 E3-4 F#3-3 G3-2 A3-1 B3-3 C#4-2 D4-1 C#4-2 B3-3 A3-1 G3-2 F#3-3 E3-4 D3-5")},
  {id:"sc8", level:LV2, group:"Scales", title:"Every key in order", sub:"Chromatic scale · half steps",
   tip:"Moving to the very next key, black or white, is a <b>half step</b>. Playing every key in order is the <b>chromatic scale</b>. Right-hand rule: <b>3 on every black key, 1 on white keys, 2 on F and C</b> where two white keys sit side by side. Going up we use sharp names, coming down flat names.",
   steps:seq("R","C4-1 C#4-3 D4-1 D#4-3 E4-1 F4-2 F#4-3 G4-1 G#4-3 A4-1 A#4-3 B4-1 C5-2 B4-1 Bb4-3 A4-1 Ab4-3 G4-1 F#4-3 F4-2 E4-1 Eb4-3 D4-1 Db4-3 C4-1")},

  {id:"n1", level:LV2, group:"Counting rhythm", title:"Quarter notes: one beat each", sub:"Count 1 2 3 4 with the clicks", timed:true, tempo:66, meter:4,
   tip:"The <b>beat</b> is the steady pulse you could clap along to. A <b>quarter note</b> lasts one beat. First learn it <b>at your own pace</b>: press <b>Listen</b> to hear the rhythm, then play each lit key while you <b>count out loud: 1 2 3 4</b>. The small numbers under each note show how long to hold it. When it feels easy, tap <b>With the clicks</b>: the clicks start when you play the first note, and then timing counts too.",
   steps:seq("R","C4-1 C4-1 C4-1 C4-1 D4-2 D4-2 D4-2 D4-2 E4-3 E4-3 E4-3 E4-3 D4-2 D4-2 C4-1 C4-1")},
  {id:"n2", level:LV2, group:"Counting rhythm", title:"Half notes: hold for two", sub:"Press on 1, hold through 2", timed:true, tempo:66, meter:4,
   tip:"A <b>half note</b> lasts two beats. Press it on the first count and <b>keep holding</b> through the second. The numbers under each note show the counts it lasts.",
   steps:seq("R","C4-1 D4-2 E4-3_2 E4-3 D4-2 C4-1_2 C4-1 E4-3 G4-5_2 G4-5 E4-3 C4-1_2")},
  {id:"n3", level:LV2, group:"Counting rhythm", title:"Whole notes and rests", sub:"Hold for four · stay silent on a rest", timed:true, tempo:66, meter:4,
   tip:"A <b>whole note</b> lasts all four beats. A <b>rest</b> is a beat of silence: keep counting, but don't play. Rests are part of the rhythm, so play nothing until the next note.",
   steps:seq("R","C4-1_4 E4-3_4 G4-5_2 E4-3_2 C4-1_4 C4-1 rest C4-1 rest D4-2 rest D4-2 rest E4-3 D4-2 C4-1 rest")},
  {id:"n4", level:LV2, group:"Counting rhythm", title:"Eighth notes: two per beat", sub:"Count 1 and 2 and", timed:true, tempo:58, meter:4,
   tip:"An <b>eighth note</b> is half a beat, so two fit in one click. Count <b>1 and 2 and 3 and 4 and</b>: the number lands on the click, the <b>and</b> falls exactly halfway between.",
   steps:seq("R","C4-1_.5 D4-2_.5 E4-3 E4-3_.5 F4-4_.5 G4-5 G4-5_.5 F4-4_.5 E4-3_.5 D4-2_.5 C4-1_2 C4-1_.5 D4-2_.5 E4-3 E4-3_.5 F4-4_.5 G4-5 G4-5_.5 F4-4_.5 E4-3_.5 D4-2_.5 C4-1_2")},
  {id:"n5", level:LV2, group:"Counting rhythm", title:"Counting in threes", sub:"3/4 time · dotted half note", timed:true, tempo:84, meter:3,
   tip:"Some music counts in threes: <b>1 2 3, 1 2 3</b>, like a waltz. This is called <b>3/4 time</b>. A <b>dotted half note</b> lasts all three beats. Slow ballads, including the song you want to learn, count in threes.",
   steps:seq("R","C4-1 E4-3 G4-5 G4-5_3 F4-4 E4-3 D4-2 C4-1_3 E4-3 F4-4 G4-5 E4-3_3 D4-2 E4-3 D4-2 C4-1_3")},
  {id:"n6", level:LV2, group:"Counting rhythm", title:"Ode to Joy in rhythm", sub:"Your first tune, on the beat", timed:true, tempo:80, meter:4,
   tip:"Now a real tune in time. Watch the end of each line: a <b>long-short</b> pair, one and a half beats then half a beat, before the half note.",
   steps:seq("R","E4-3 E4-3 F4-4 G4-5 G4-5 F4-4 E4-3 D4-2 C4-1 C4-1 D4-2 E4-3 E4-3_1.5 D4-2_.5 D4-2_2 E4-3 E4-3 F4-4 G4-5 G4-5 F4-4 E4-3 D4-2 C4-1 C4-1 D4-2 E4-3 D4-2_1.5 C4-1_.5 C4-1_2")},

  {id:"c1", level:LV2, group:"Hands together and chords", title:"Both hands, same way", sub:"C position · both hands up and down",
   tip:"Both hands in C position, an octave apart. Press <b>both keys at the same moment</b>. The hands move the same way but use different fingers, so watch both numbers.",
   steps:together("C3-5 D3-4 E3-3 F3-2 G3-1 F3-2 E3-3 D3-4 C3-5", "C4-1 D4-2 E4-3 F4-4 G4-5 F4-4 E4-3 D4-2 C4-1")},
  {id:"c2", level:LV2, group:"Hands together and chords", title:"Both hands, mirror", sub:"Same finger numbers, opposite ways",
   tip:"Thumbs close together: <b>left thumb on G</b> below middle C, <b>right thumb on middle C</b>. The hands move apart and back, always using the <b>same finger number</b>.",
   steps:together("G3-1 F3-2 E3-3 D3-4 C3-5 D3-4 E3-3 F3-2 G3-1", "C4-1 D4-2 E4-3 F4-4 G4-5 F4-4 E4-3 D4-2 C4-1")},
  {id:"c3", level:LV2, group:"Hands together and chords", title:"Right-hand chords: C, F, G", sub:"Three keys at once",
   tip:"A <b>chord</b> is several keys played together. <b>C chord: C E G with 1 3 5.</b> For <b>F</b>, keep the thumb on C and play <b>C F A with 1 4 5</b>. For <b>G</b>, move the thumb down to B: <b>B D G with 1 2 5</b>. The hand barely moves; that's the point.",
   steps:seq("R","C4-1+E4-3+G4-5 C4-1+F4-4+A4-5 C4-1+E4-3+G4-5 B3-1+D4-2+G4-5 C4-1+E4-3+G4-5 C4-1+F4-4+A4-5 B3-1+D4-2+G4-5 C4-1+E4-3+G4-5")},
  {id:"c4", level:LV2, group:"Hands together and chords", title:"Left-hand chords: C, F, G", sub:"5 3 1 · 5 2 1 · 5 3 1",
   tip:"The same three chords for the left hand. <b>C: C E G with 5 3 1.</b> <b>F: C F A with 5 2 1.</b> <b>G: B D G with 5 3 1</b>, moving the pinky down to B. These three chords go with thousands of songs.",
   steps:seq("L","C3-5+E3-3+G3-1 C3-5+F3-2+A3-1 C3-5+E3-3+G3-1 B2-5+D3-3+G3-1 C3-5+E3-3+G3-1 C3-5+F3-2+A3-1 B2-5+D3-3+G3-1 C3-5+E3-3+G3-1")},
  {id:"c5", level:LV2, group:"Hands together and chords", title:"Melody with a bass note", sub:"Ode to Joy · left hand on the strong beats",
   tip:"Right hand plays the tune you know. The left hand adds <b>one low note</b> at the start of some bars: C with the pinky, G with the thumb. Play both together where the step shows two keys.",
   steps:seq("R","l:C3-5+r:E4-3 r:E4-3 r:F4-4 r:G4-5 l:G3-1+r:G4-5 r:F4-4 r:E4-3 r:D4-2 l:C3-5+r:C4-1 r:C4-1 r:D4-2 r:E4-3 r:E4-3 l:G3-1+r:D4-2 r:D4-2 | l:C3-5+r:E4-3 r:E4-3 r:F4-4 r:G4-5 l:G3-1+r:G4-5 r:F4-4 r:E4-3 r:D4-2 l:C3-5+r:C4-1 r:C4-1 r:D4-2 r:E4-3 l:G3-1+r:D4-2 r:C4-1 l:C3-5+r:C4-1")}
];
const FREE = {id:"free", level:"Free play", group:"Play freely", title:"Free play", sub:"Any key · see its name and finger",
  tip:"Press any key. You'll see its name, and for keys in C position which finger plays it.", steps:[]};

// ---------- review checks: after each group, a check of the keys it taught ----------
// The keys are not lit: you play from the name and finger number. A key you miss is shown, then asked again at the end.
function checkPool(items){
  const seen = new Map();
  items.forEach(x=>x.steps.forEach(st=>{
    if(st.rest || !st.notes.length) return;
    const key = st.notes.map(n=>n.hand+n.midi).sort().join(",");
    if(!seen.has(key)) seen.set(key, {notes:st.notes, beats:1});
  }));
  return [...seen.values()];
}
function addChecks(list){
  const out = [], byLevel = {};
  const groups = [];
  list.forEach(l=>{ const last = groups[groups.length-1]; if(!last || last.level!==l.level || last.name!==l.group) groups.push({level:l.level, name:l.group, items:[]}); groups[groups.length-1].items.push(l); });
  groups.forEach((g, gi)=>{
    out.push(...g.items);
    const practice = g.items.filter(x=>!x.guide && !x.timed && !x.song && x.steps);
    if(practice.length){ (byLevel[g.level] = byLevel[g.level] || []).push(...practice); }
    if(practice.length && practice.length===g.items.filter(x=>!x.guide).length){
      const pool = checkPool(practice);
      if(pool.length>=3) out.push({id:"chk:"+g.name.toLowerCase().replace(/[^a-z0-9]+/g,"-"), check:true, level:g.level, group:g.name,
        title:"Check: "+g.name, sub:"Play each key without the light", pool, count:Math.min(12, Math.max(8, pool.length)),
        tip:"A quick check that you really know these keys. <b>Nothing lights up</b>: read the note and finger, then find the key yourself. If you miss one, it's shown to you and asked again at the end, until you get every key right."});
    }
    const nextG = groups[gi+1];
    if(byLevel[g.level] && (!nextG || nextG.level!==g.level)){
      const pool = checkPool(byLevel[g.level]);
      out.push({id:"chk:level:"+g.level.slice(0,7).toLowerCase().replace(/[^a-z0-9]+/g,"-"), check:true, level:g.level, group:"Level check",
        title:"Check: all of "+g.level.split(" · ")[0], sub:"Keys and chords from the whole level", pool, count:16,
        tip:"A mix of keys from every lesson in this level, with <b>nothing lit up</b>. Missed keys are shown, then asked again at the end. Get them all right and you know this level."});
    }
  });
  return out;
}

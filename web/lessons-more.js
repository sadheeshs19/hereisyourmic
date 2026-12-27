// ---------- Level 3 and the song library (added Dec 2026 for Melo Piano) ----------
// Every song here is an old tune that is free to use (public domain). The arrangements and fingering are our own.
const LV3 = "Level 3 · New places on the keyboard";
const SG1 = "Songs 1 · Easy tunes", SG2 = "Songs 2 · Famous melodies", SG3 = "Songs 3 · Classical favourites";
Object.assign(LEVEL_INFO, {
  [LV3]: "New hand positions, intervals, minor keys, arpeggios, Alberti bass and chord changes. This is where both hands start doing different jobs.",
  [SG1]: "Well-known tunes that stay close to the C position. Learn the right hand first, then add the left hand where there is a part for it.",
  [SG2]: "Longer tunes with hand moves and held notes. The ↷ sign means lift your hand and move it so the shown finger lands on its key.",
  [SG3]: "Short, simplified openings of famous classical pieces, arranged for this app. Take them slowly first: speed comes last."
});

// a song part: timed parts get the "At my pace" and "With the clicks" modes; the others play at your pace, and Listen keeps the rhythm
function songPart(level, song, id, title, sub, tip, steps, o){
  return Object.assign({id, level, group:song, song:true, title, sub, tip, steps, beatsListen:true}, o||{});
}

const LEVEL3 = [
  {id:"m1", level:LV3, group:"Middle C position", title:"Both thumbs on middle C", sub:"Right C to G · left F to C",
   tip:"A new position: <b>both thumbs share middle C</b>. The right hand covers C D E F G, the left hand covers F G A B C going down from middle C, with the <b>left pinky on F</b>.",
   steps:seq("R","l:C4-1 l:B3-2 l:A3-3 l:G3-4 l:F3-5 l:G3-4 l:A3-3 l:B3-2 l:C4-1 | r:C4-1 r:D4-2 r:E4-3 r:F4-4 r:G4-5 r:F4-4 r:E4-3 r:D4-2 r:C4-1")},
  {id:"m2", level:LV3, group:"Middle C position", title:"Pass the tune between hands", sub:"One line, two hands",
   tip:"The tune walks down from G to F below middle C. The <b>right hand starts</b>, and the <b>left hand takes over</b> after middle C. Make the change so smooth that it sounds like one hand.",
   steps:seq("R","r:G4-5 r:F4-4 r:E4-3 r:D4-2 r:C4-1 l:B3-2 l:A3-3 l:G3-4 l:F3-5 | l:F3-5 l:G3-4 l:A3-3 l:B3-2 l:C4-1 r:D4-2 r:E4-3 r:F4-4 r:G4-5 | r:E4-3 r:C4-1 l:A3-3 l:F3-5 l:A3-3 r:C4-1 r:E4-3 r:G4-5")},

  {id:"p1", level:LV3, group:"G position", title:"Right hand in G position", sub:"Thumb on G · G A B C D",
   tip:"Move the right hand up so the <b>thumb sits on the G above middle C</b>. Fingers 1 to 5 now play <b>G A B C D</b>.",
   steps:seq("R","G4-1 A4-2 B4-3 C5-4 D5-5 C5-4 B4-3 A4-2 G4-1 | G4-1 B4-3 D5-5 B4-3 G4-1 A4-2 C5-4 A4-2 G4-1")},
  {id:"p2", level:LV3, group:"G position", title:"Lightly Row", sub:"Right hand · an old folk tune in G position",
   tip:"A folk tune played in G position. Notice how it uses <b>finger 5 on D</b> for the long notes. Press <b>Listen</b> first.",
   steps:seq("R","D5-5 B4-3 B4-3 C5-4 A4-2 A4-2 G4-1 A4-2 B4-3 C5-4 D5-5 D5-5 D5-5 | D5-5 B4-3 B4-3 C5-4 A4-2 A4-2 G4-1 B4-3 D5-5 D5-5 G4-1")},
  {id:"p3", level:LV3, group:"G position", title:"Left hand in G position", sub:"Pinky on G · G A B C D",
   tip:"The left hand moves too: <b>pinky on the G below middle C</b>, thumb on D. The numbers count down as you go up: 5 4 3 2 1.",
   steps:seq("L","G3-5 A3-4 B3-3 C4-2 D4-1 C4-2 B3-3 A3-4 G3-5 | G3-5 B3-3 D4-1 B3-3 G3-5 A3-4 C4-2 A3-4 G3-5")},
  {id:"p4", level:LV3, group:"G position", title:"Both hands in G", sub:"An octave apart, same direction",
   tip:"Both hands in G position, an octave apart. Press both keys together and watch both finger numbers.",
   steps:together("G3-5 A3-4 B3-3 C4-2 D4-1 C4-2 B3-3 A3-4 G3-5", "G4-1 A4-2 B4-3 C5-4 D5-5 C5-4 B4-3 A4-2 G4-1")},

  {id:"i1", level:LV3, group:"Intervals: steps and skips", title:"Seconds and thirds", sub:"Neighbours, then skip one",
   tip:"The distance between two keys is an <b>interval</b>. Neighbouring white keys are a <b>second</b> (a step). Skipping one key is a <b>third</b> (a skip). Listen to how a third sounds wider.",
   steps:seq("R","C4-1 D4-2 D4-2 E4-3 E4-3 F4-4 F4-4 G4-5 | C4-1 E4-3 D4-2 F4-4 E4-3 G4-5 | G4-5 E4-3 F4-4 D4-2 E4-3 C4-1")},
  {id:"i2", level:LV3, group:"Intervals: steps and skips", title:"Fourths, fifths and the octave", sub:"Bigger jumps",
   tip:"A <b>fourth</b> skips two keys, a <b>fifth</b> skips three. An <b>octave</b> lands on the next key with the same name. Stretch from thumb to pinky for the octave, and keep the wrist loose.",
   steps:seq("R","C4-1 F4-4 C4-1 G4-5 D4-1 G4-4 D4-1 A4-5 | C4-1 C5-5 D4-1 D5-5 E4-1 E5-5 | C4-1+C5-5 D4-1+D5-5 E4-1+E5-5 C4-1+C5-5")},

  {id:"mi1", level:LV3, group:"Minor keys", title:"Happy and sad", sub:"Major and minor, one key apart",
   tip:"Play the five keys from C, then again with <b>E♭ instead of E</b>. The first is <b>major</b> and sounds bright. The second is <b>minor</b> and sounds sad. Only one key changed.",
   steps:seq("R","C4-1 D4-2 E4-3 F4-4 G4-5 F4-4 E4-3 D4-2 C4-1 | C4-1 D4-2 Eb4-3 F4-4 G4-5 F4-4 Eb4-3 D4-2 C4-1 | C4-1 E4-3 G4-5 | C4-1 Eb4-3 G4-5")},
  {id:"mi2", level:LV3, group:"Minor keys", title:"A minor scale, right hand", sub:"All white keys from A",
   tip:"<b>A minor</b> uses the same white keys as C major, but starts and ends on A. The fingering is the usual <b>1 2 3, thumb under, 1 2 3 4 5</b>.",
   steps:seq("R","A4-1 B4-2 C5-3 D5-1 E5-2 F5-3 G5-4 A5-5 G5-4 F5-3 E5-2 D5-1 C5-3 B4-2 A4-1")},
  {id:"mi3", level:LV3, group:"Minor keys", title:"A minor scale, left hand", sub:"5 4 3 2 1 · 3 over · 2 1",
   tip:"The left hand uses its usual pattern: <b>5 4 3 2 1, finger 3 crosses over, 2 1</b>.",
   steps:seq("L","A3-5 B3-4 C4-3 D4-2 E4-1 F4-3 G4-2 A4-1 G4-2 F4-3 E4-1 D4-2 C4-3 B3-4 A3-5")},
  {id:"mi4", level:LV3, group:"Minor keys", title:"A minor, hands together", sub:"Both hands, one octave apart",
   tip:"Both hands together, like the C major scale. The right thumb goes under on D, the left finger 3 crosses over on F. Go slowly.",
   steps:together("A3-5 B3-4 C4-3 D4-2 E4-1 F4-3 G4-2 A4-1 G4-2 F4-3 E4-1 D4-2 C4-3 B3-4 A3-5",
                  "A4-1 B4-2 C5-3 D5-1 E5-2 F5-3 G5-4 A5-5 G5-4 F5-3 E5-2 D5-1 C5-3 B4-2 A4-1")},

  {id:"a1", level:LV3, group:"Broken chords and arpeggios", title:"Broken chords, right hand", sub:"C, F, G, one key at a time",
   tip:"A <b>broken chord</b> plays the keys of a chord one after another. Keep the hand shape of the chord and move the whole hand for each new chord.",
   steps:seq("R","C4-1 E4-3 G4-5 E4-3 ^ F4-1 A4-3 C5-5 A4-3 ^ G4-1 B4-3 D5-5 B4-3 ^ C4-1 E4-3 G4-5 E4-3 C4-1")},
  {id:"a2", level:LV3, group:"Broken chords and arpeggios", title:"C arpeggio, right hand", sub:"1 2 3 · thumb under · 1 2 3 5",
   tip:"An <b>arpeggio</b> climbs a chord over more than one octave. Right hand: <b>1 2 3, thumb under to the next C, 1 2 3 5</b>. Coming down, finger 3 crosses over the thumb.",
   steps:seq("R","C4-1 E4-2 G4-3 C5-5 G4-3 E4-2 C4-1 | C4-1 E4-2 G4-3 C5-1 E5-2 G5-3 C6-5 G5-3 E5-2 C5-1 G4-3 E4-2 C4-1")},
  {id:"a3", level:LV3, group:"Broken chords and arpeggios", title:"C arpeggio, left hand", sub:"5 4 2 1 · 3 over",
   tip:"Left hand: <b>5 4 2 1</b> for one octave. For two octaves, finger 3 crosses over the thumb to the next E.",
   steps:seq("L","C3-5 E3-4 G3-2 C4-1 G3-2 E3-4 C3-5 | C2-5 E2-4 G2-2 C3-1 E3-3 G3-2 C4-1 G3-2 E3-3 C3-1 G2-2 E2-4 C2-5")},
  {id:"a4", level:LV3, group:"Broken chords and arpeggios", title:"Alberti bass", sub:"Low, high, middle, high",
   tip:"A favourite pattern of Mozart's time: the left hand plays a chord as <b>low, high, middle, high</b>. For C that is <b>C G E G with 5 1 3 1</b>. Keep the thumb light.",
   steps:seq("L","C3-5 G3-1 E3-3 G3-1 C3-5 G3-1 E3-3 G3-1 | C3-5 A3-1 F3-2 A3-1 C3-5 A3-1 F3-2 A3-1 | B2-5 G3-1 D3-3 G3-1 B2-5 G3-1 D3-3 G3-1 | C3-5 G3-1 E3-3 G3-1 C3-5+E3-3+G3-1")},

  {id:"cp1", level:LV3, group:"Chord changes", title:"Chord shapes: inversions", sub:"The same C chord, three ways",
   tip:"The keys of a chord can be stacked in any order. <b>C E G</b> is the root position, <b>E G C</b> the first inversion, <b>G C E</b> the second. It is still a C chord.",
   steps:seq("R","C4-1+E4-3+G4-5 E4-1+G4-2+C5-5 G4-1+C5-3+E5-5 E4-1+G4-2+C5-5 C4-1+E4-3+G4-5")},
  {id:"cp2", level:LV3, group:"Chord changes", title:"Four chords, left hand", sub:"C, A minor, F, G",
   tip:"These four chords go with a huge number of songs. The left hand barely moves: <b>C: C E G</b>, <b>A minor: C E A</b>, <b>F: C F A</b>, <b>G: B D G</b>.",
   steps:seq("L","C3-5+E3-3+G3-1 C3-5+E3-3+A3-1 C3-5+F3-2+A3-1 B2-5+D3-3+G3-1 C3-5+E3-3+G3-1 C3-5+E3-3+A3-1 C3-5+F3-2+A3-1 B2-5+D3-3+G3-1 C3-5+E3-3+G3-1")},
  {id:"cp3", level:LV3, group:"Chord changes", title:"Four chords, right hand", sub:"The same chords, higher up",
   tip:"Now the right hand: <b>C: C E G 1 3 5</b>, <b>A minor: C E A 1 2 5</b>, <b>F: C F A 1 4 5</b>, <b>G: B D G 1 2 5</b>.",
   steps:seq("R","C4-1+E4-3+G4-5 C4-1+E4-2+A4-5 C4-1+F4-4+A4-5 B3-1+D4-2+G4-5 C4-1+E4-3+G4-5 C4-1+E4-2+A4-5 C4-1+F4-4+A4-5 B3-1+D4-2+G4-5 C4-1+E4-3+G4-5")},
  {id:"cp4", level:LV3, group:"Chord changes", title:"Chords with both hands", sub:"Bass note left, chord right",
   tip:"The left hand plays the <b>bass note</b> of each chord, the right hand plays the chord. That is how a lot of songs are played.",
   steps:seq("R","l:C3-5+C4-1+E4-3+G4-5 l:A2-5+C4-1+E4-2+A4-5 l:F2-5+C4-1+F4-4+A4-5 l:G2-5+B3-1+D4-2+G4-5 l:C3-5+C4-1+E4-3+G4-5")},

  {id:"n7", level:LV3, group:"More rhythm", title:"Dotted notes", sub:"Long, short · one and a half beats", timed:true, tempo:72, meter:4,
   tip:"A dot adds half again to a note. A <b>dotted quarter note</b> lasts one and a half beats and is usually followed by an eighth note: <b>long, short</b>. Count <b>1 2 and</b>.",
   steps:seq("R","C4-1_1.5 D4-2_.5 E4-3_2 E4-3_1.5 F4-4_.5 G4-5_2 G4-5_1.5 F4-4_.5 E4-3_1.5 D4-2_.5 C4-1_4")},
  {id:"n8", level:LV3, group:"More rhythm", title:"Six-eight time", sub:"Two big beats, each split in three", timed:true, tempo:120, meter:6,
   tip:"In <b>6/8</b> you count six quick beats in a bar, <b>1 2 3 4 5 6</b>, with the weight on 1 and 4. It gives music a rocking, boat-like feel.",
   steps:seq("R","C4-1_3 E4-3_3 G4-5_2 F4-4 E4-3_2 D4-2 C4-1 D4-2 E4-3 D4-2_3 C4-1_6")}
];

const SONGS1 = [
  songPart(SG1, "Jingle Bells", "sg:jingle:r", "Right hand", "The chorus · C position",
    "Everything stays in <b>C position</b>. Watch the bar <b>E G C D</b>: a jump, but no hand move.",
    seq("R","E4-3 E4-3 E4-3_2 E4-3 E4-3 E4-3_2 E4-3 G4-5 C4-1 D4-2 E4-3_4 F4-4 F4-4 F4-4 F4-4 F4-4 E4-3 E4-3 E4-3_.5 E4-3_.5 E4-3 D4-2 D4-2 E4-3 D4-2_2 G4-5_2 | E4-3 E4-3 E4-3_2 E4-3 E4-3 E4-3_2 E4-3 G4-5 C4-1 D4-2 E4-3_4 F4-4 F4-4 F4-4 F4-4 F4-4 E4-3 E4-3 E4-3_.5 E4-3_.5 G4-5 G4-5 F4-4 D4-2 C4-1_4"),
    {timed:true, tempo:112, meter:4}),
  songPart(SG1, "Jingle Bells", "sg:jingle:b", "Both hands", "Left hand chords on each bar",
    "The left hand plays a chord at the start of each bar: <b>C chord 5 3 1</b>, <b>F chord 5 2 1</b>, <b>G chord 5 3 1</b>. Learn the right hand first.",
    seq("R","l:C3-5+l:E3-3+l:G3-1+E4-3 E4-3 E4-3_2 l:C3-5+l:E3-3+l:G3-1+E4-3 E4-3 E4-3_2 l:C3-5+l:E3-3+l:G3-1+E4-3 G4-5 C4-1 D4-2 l:C3-5+l:E3-3+l:G3-1+E4-3_4 l:C3-5+l:F3-2+l:A3-1+F4-4 F4-4 F4-4 F4-4 l:C3-5+l:E3-3+l:G3-1+F4-4 E4-3 E4-3 E4-3_.5 E4-3_.5 l:B2-5+l:D3-3+l:G3-1+E4-3 D4-2 D4-2 E4-3 l:B2-5+l:D3-3+l:G3-1+D4-2_2 G4-5_2 | l:C3-5+l:E3-3+l:G3-1+E4-3 E4-3 E4-3_2 l:C3-5+l:E3-3+l:G3-1+E4-3 E4-3 E4-3_2 l:C3-5+l:E3-3+l:G3-1+E4-3 G4-5 C4-1 D4-2 l:C3-5+l:E3-3+l:G3-1+E4-3_4 l:C3-5+l:F3-2+l:A3-1+F4-4 F4-4 F4-4 F4-4 l:C3-5+l:E3-3+l:G3-1+F4-4 E4-3 E4-3 E4-3_.5 E4-3_.5 l:B2-5+l:D3-3+l:G3-1+G4-5 G4-5 F4-4 D4-2 l:C3-5+l:E3-3+l:G3-1+C4-1_4"),
    {timed:true, tempo:112, meter:4}),

  songPart(SG1, "When the Saints Go Marching In", "sg:saints:r", "Right hand", "C position · long held notes",
    "All in <b>C position</b>. The song starts on three short notes before the first strong beat, so press <b>Listen</b> to hear the swing of it. Hold the long notes for their full length.",
    seq("R","C4-1 E4-3 F4-4 G4-5_4 | C4-1 E4-3 F4-4 G4-5_4 | C4-1 E4-3 F4-4 G4-5_2 E4-3_2 C4-1_2 E4-3_2 D4-2_4 | E4-3 E4-3 D4-2 C4-1_3 C4-1 E4-3 G4-5_2 G4-5 F4-4_3 | E4-3 F4-4 G4-5_2 E4-3_2 C4-1_2 D4-2_2 C4-1_4"),
    {tempo:120}),

  songPart(SG1, "Twinkle, Twinkle, Little Star", "sg:twinkle:r", "Right hand", "Thumb moves between C and D",
    "This tune needs one more key than five fingers, so the hand moves: <b>thumb on C</b> for the start of each line, then the ↷ sign moves the <b>thumb to D</b> so the pinky reaches A.",
    seq("R","C4-1 C4-1 ^ G4-4 G4-4 A4-5 A4-5 G4-4_2 F4-3 F4-3 E4-2 E4-2 D4-1 D4-1 ^ C4-1_2 | ^ G4-4 G4-4 F4-3 F4-3 E4-2 E4-2 D4-1_2 G4-4 G4-4 F4-3 F4-3 E4-2 E4-2 D4-1_2 | ^ C4-1 C4-1 ^ G4-4 G4-4 A4-5 A4-5 G4-4_2 F4-3 F4-3 E4-2 E4-2 D4-1 D4-1 ^ C4-1_2"),
    {timed:true, tempo:96, meter:4}),
  songPart(SG1, "Twinkle, Twinkle, Little Star", "sg:twinkle:b", "Both hands", "Left hand bass notes",
    "The left hand stays in <b>C position</b> and adds one low note every two beats: <b>C with 5, F with 2, G with 1</b>.",
    seq("R","l:C3-5+C4-1 C4-1 ^ l:C3-5+G4-4 G4-4 l:F3-2+A4-5 A4-5 l:C3-5+G4-4_2 l:F3-2+F4-3 F4-3 l:C3-5+E4-2 E4-2 l:G3-1+D4-1 D4-1 ^ l:C3-5+C4-1_2 | ^ l:C3-5+G4-4 G4-4 l:F3-2+F4-3 F4-3 l:C3-5+E4-2 E4-2 l:G3-1+D4-1_2 l:C3-5+G4-4 G4-4 l:F3-2+F4-3 F4-3 l:C3-5+E4-2 E4-2 l:G3-1+D4-1_2 | ^ l:C3-5+C4-1 C4-1 ^ l:C3-5+G4-4 G4-4 l:F3-2+A4-5 A4-5 l:C3-5+G4-4_2 l:F3-2+F4-3 F4-3 l:C3-5+E4-2 E4-2 l:G3-1+D4-1 D4-1 ^ l:C3-5+C4-1_2"),
    {timed:true, tempo:96, meter:4}),

  songPart(SG1, "Frère Jacques", "sg:jacques:r", "Right hand", "Also called Are You Sleeping",
    "A round you may know. In the third line the hand moves up for <b>G A G F E</b>, and at the very end the <b>left thumb plays the low G</b>.",
    seq("R","C4-1 D4-2 E4-3 C4-1 C4-1 D4-2 E4-3 C4-1 | E4-3 F4-4 G4-5_2 E4-3 F4-4 G4-5_2 | ^ G4-4_.5 A4-5_.5 G4-4_.5 F4-3_.5 E4-2 ^ C4-1 ^ G4-4_.5 A4-5_.5 G4-4_.5 F4-3_.5 E4-2 ^ C4-1 | C4-1 l:G3-1 r:C4-1_2 C4-1 l:G3-1 r:C4-1_2"),
    {timed:true, tempo:100, meter:4}),

  songPart(SG1, "London Bridge", "sg:london:r", "Right hand", "Thumb on D",
    "Put the <b>right thumb on D</b> for this one, so the pinky reaches A. Only the very last note moves the hand back to C.",
    seq("R","G4-4_1.5 A4-5_.5 G4-4 F4-3 E4-2 F4-3 G4-4_2 D4-1 E4-2 F4-3_2 E4-2 F4-3 G4-4_2 | G4-4_1.5 A4-5_.5 G4-4 F4-3 E4-2 F4-3 G4-4_2 D4-1_2 G4-4_2 E4-2 ^ C4-1_2 rest"),
    {timed:true, tempo:100, meter:4}),

  songPart(SG1, "Old MacDonald Had a Farm", "sg:farm:r", "Right hand", "Thumb on G",
    "Right <b>thumb on the G above middle C</b>: G with 1, A with 2, C with 3, D with 4, E with 5. Skip over B.",
    seq("R","C5-3 C5-3 C5-3 G4-1 A4-2 A4-2 G4-1_2 E5-5 E5-5 D5-4 D5-4 C5-3_3 G4-1 | C5-3 C5-3 C5-3 G4-1 A4-2 A4-2 G4-1_2 E5-5 E5-5 D5-4 D5-4 C5-3_4"),
    {timed:true, tempo:112, meter:4}),

  songPart(SG1, "Row, Row, Row Your Boat", "sg:boat:r", "Right hand", "In 6/8 · count 1 to 6",
    "Count six quick beats per bar. For <b>merrily, merrily</b> the hand moves up so the pinky plays the high C, then comes back to C position.",
    seq("R","C4-1_3 C4-1_3 C4-1_2 D4-2 E4-3_3 E4-3_2 D4-2 E4-3_2 F4-4 G4-5_6 ^ C5-5 C5-5 C5-5 G4-2 G4-2 G4-2 ^ E4-3 E4-3 E4-3 C4-1 C4-1 C4-1 G4-5_2 F4-4 E4-3_2 D4-2 C4-1_6"),
    {timed:true, tempo:132, meter:6})
];

const SONGS2 = [
  songPart(SG2, "Ode to Joy", "sg:ode:r", "Right hand, whole tune", "Beethoven · with the middle part",
    "The whole tune, including the middle part. At the end of the middle part the <b>left thumb plays a low G</b>.",
    seq("R","E4-3 E4-3 F4-4 G4-5 G4-5 F4-4 E4-3 D4-2 C4-1 C4-1 D4-2 E4-3 E4-3_1.5 D4-2_.5 D4-2_2 | E4-3 E4-3 F4-4 G4-5 G4-5 F4-4 E4-3 D4-2 C4-1 C4-1 D4-2 E4-3 D4-2_1.5 C4-1_.5 C4-1_2 | D4-2 D4-2 E4-3 C4-1 D4-2 E4-3_.5 F4-4_.5 E4-3 C4-1 D4-2 E4-3_.5 F4-4_.5 E4-3 D4-2 C4-1 D4-2 l:G3-1_2 | r:E4-3 E4-3 F4-4 G4-5 G4-5 F4-4 E4-3 D4-2 C4-1 C4-1 D4-2 E4-3 D4-2_1.5 C4-1_.5 C4-1_2"),
    {timed:true, tempo:100, meter:4}),
  songPart(SG2, "Ode to Joy", "sg:ode:b", "Both hands", "Left hand on the first beat of each bar",
    "The left hand plays one note at the start of each bar: <b>C with the pinky</b> or <b>G with the thumb</b>.",
    seq("R","l:C3-5+E4-3 E4-3 F4-4 G4-5 l:G3-1+G4-5 F4-4 E4-3 D4-2 l:C3-5+C4-1 C4-1 D4-2 E4-3 l:G3-1+E4-3_1.5 D4-2_.5 D4-2_2 | l:C3-5+E4-3 E4-3 F4-4 G4-5 l:G3-1+G4-5 F4-4 E4-3 D4-2 l:C3-5+C4-1 C4-1 D4-2 E4-3 l:G3-1+D4-2_1.5 C4-1_.5 l:C3-5+C4-1_2 | l:G3-1+D4-2 D4-2 E4-3 C4-1 l:G3-1+D4-2 E4-3_.5 F4-4_.5 E4-3 C4-1 l:G3-1+D4-2 E4-3_.5 F4-4_.5 E4-3 D4-2 C4-1 D4-2 l:G3-1_2 | l:C3-5+E4-3 E4-3 F4-4 G4-5 l:G3-1+G4-5 F4-4 E4-3 D4-2 l:C3-5+C4-1 C4-1 D4-2 E4-3 l:G3-1+D4-2_1.5 C4-1_.5 l:C3-5+C4-1_2"),
    {timed:true, tempo:100, meter:4}),

  songPart(SG2, "Happy Birthday", "sg:birthday:r", "Right hand", "Thumb on G · one big jump",
    "Thumb on the G above middle C. On the third line the pinky <b>jumps up an octave</b> to the high G, then the hand comes back down. Press <b>Listen</b> for the rhythm.",
    seq("R","G4-1_.75 G4-1_.25 A4-2 G4-1 C5-4 B4-3_2 | G4-1_.75 G4-1_.25 A4-2 G4-1 D5-5 C5-4_2 | G4-1_.75 G4-1_.25 ^ G5-5 E5-3 C5-1 B4-3 A4-2_2 | ^ F5-4_.75 F5-4_.25 E5-3 C5-1 D5-2 C5-1_2"),
    {tempo:100}),

  songPart(SG2, "Brahms' Lullaby", "sg:lullaby:r", "Right hand", "Brahms · gentle, in threes",
    "Play it softly and smoothly. The thumb starts on D, then the hand moves up for <b>C B A</b> and back down. Press <b>Listen</b> first.",
    seq("R","E4-2_.5 E4-2_.5 G4-4_2 E4-2_.5 E4-2_.5 G4-4_2 E4-2_.5 G4-4_.5 ^ C5-5 B4-4_1.5 A4-3_.5 A4-3 G4-2_2 | ^ D4-1_.5 E4-2_.5 F4-3 D4-1 D4-1_.5 E4-2_.5 F4-3_2 D4-1_.5 F4-3_.5 ^ B4-4 A4-3 G4-2 B4-4 C5-5_2"),
    {tempo:84}),

  songPart(SG2, "Canon in D", "sg:canon:r", "Right hand", "Pachelbel · the famous slow line",
    "Long, even notes walking down. One hand move in each line. Let each note ring for its full two beats.",
    seq("R","E5-5_2 D5-4_2 C5-3_2 B4-2_2 A4-1_2 ^ G4-1_2 A4-2_2 B4-3_2 | ^ C5-5_2 B4-4_2 A4-3_2 G4-2_2 F4-1_2 ^ E4-2_2 F4-3_2 D4-1_2"),
    {timed:true, tempo:60, meter:4}),
  songPart(SG2, "Canon in D", "sg:canon:l", "Left hand", "The bass line that repeats",
    "The whole piece sits on these eight bass notes, repeated again and again. Find <b>C below the C below middle C</b> for the move.",
    seq("L","C3-1_2 G2-3_2 A2-2_2 E2-5_2 F2-4_2 ^ C2-5_2 F2-2_2 G2-1_2 | ^ C3-1_2 G2-3_2 A2-2_2 E2-5_2 F2-4_2 ^ C2-5_2 F2-2_2 G2-1_2"),
    {timed:true, tempo:60, meter:4}),
  songPart(SG2, "Canon in D", "sg:canon:b", "Both hands", "Tune and bass together",
    "Each step is one note in each hand, pressed together. Practise each hand alone first.",
    together("C3-1_2 G2-3_2 A2-2_2 E2-5_2 F2-4_2 ^ C2-5_2 F2-2_2 G2-1_2 | ^ C3-1_2 G2-3_2 A2-2_2 E2-5_2 F2-4_2 ^ C2-5_2 F2-2_2 G2-1_2",
             "E5-5_2 D5-4_2 C5-3_2 B4-2_2 A4-1_2 ^ G4-1_2 A4-2_2 B4-3_2 | ^ C5-5_2 B4-4_2 A4-3_2 G4-2_2 F4-1_2 ^ E4-2_2 F4-3_2 D4-1_2"),
    {timed:true, tempo:60, meter:4})
];

const SONGS3 = [
  songPart(SG3, "Minuet in G", "sg:minuet:r", "Right hand", "The first eight bars · in threes",
    "A minuet is a dance in threes. Thumb on G. The hand moves up for the second line, then comes back to G position. <b>F♯</b> is the black key just right of F.",
    seq("R","D5-5 G4-1_.5 A4-2_.5 B4-3_.5 C5-4_.5 D5-5 G4-1 G4-1 | ^ E5-3 C5-1_.5 D5-2_.5 E5-3_.5 F#5-4_.5 G5-5 ^ G4-1 G4-1 | C5-4 D5-5_.5 C5-4_.5 B4-3_.5 A4-2_.5 B4-3 C5-4_.5 B4-3_.5 A4-2_.5 G4-1_.5 F#4-2 G4-1_.5 A4-2_.5 B4-3_.5 G4-1_.5 A4-2_3"),
    {timed:true, tempo:96, meter:3}),
  songPart(SG3, "Minuet in G", "sg:minuet:b", "Both hands", "Left hand holds one note per bar",
    "The left hand plays one low note at the start of each bar. Keep the left hand over <b>G A B C D</b>, with the <b>pinky on the low G</b>.",
    seq("R","l:G2-5+D5-5 G4-1_.5 A4-2_.5 B4-3_.5 C5-4_.5 l:B2-3+D5-5 G4-1 G4-1 | ^ l:C3-2+E5-3 C5-1_.5 D5-2_.5 E5-3_.5 F#5-4_.5 l:B2-3+G5-5 ^ G4-1 G4-1 | l:A2-4+C5-4 D5-5_.5 C5-4_.5 B4-3_.5 A4-2_.5 l:G2-5+B4-3 C5-4_.5 B4-3_.5 A4-2_.5 G4-1_.5 l:D3-1+F#4-2 G4-1_.5 A4-2_.5 B4-3_.5 G4-1_.5 l:D3-1+A4-2_3"),
    {timed:true, tempo:96, meter:3}),

  songPart(SG3, "In the Hall of the Mountain King", "sg:mountain:r", "Right hand", "Grieg · creeping up the keys",
    "Short, sneaky notes. Start quiet and slow, then try it faster once it feels easy. The ♯ and ♭ keys are the black keys next door.",
    seq("R","A4-1_.5 B4-2_.5 C5-3_.5 D5-4_.5 E5-5_.5 C5-3_.5 E5-5 D#5-4_.5 B4-2_.5 D#5-4 D5-4_.5 Bb4-2_.5 D5-4 | A4-1_.5 B4-2_.5 C5-3_.5 D5-4_.5 E5-5_.5 C5-3_.5 E5-5_.5 ^ A5-5_.5 G5-4_.5 E5-2_.5 ^ C5-1_.5 E5-3_.5 G5-5_2"),
    {timed:true, tempo:96, meter:4}),

  songPart(SG3, "Turkish March", "sg:turkish:r", "Right hand", "Mozart · the opening",
    "Each little group is <b>3 2 1 2</b>, then finger 4 lands on the long note. The hand moves up for each new group. Press <b>Listen</b> for the rhythm.",
    seq("R","B4-3_.5 A4-2_.5 G#4-1_.5 A4-2_.5 C5-4_2 ^ D5-3_.5 C5-2_.5 B4-1_.5 C5-2_.5 E5-4_2 ^ F5-3_.5 E5-2_.5 D#5-1_.5 E5-2_.5 ^ B5-3_.5 A5-2_.5 G#5-1_.5 A5-2_.5 B5-3_.5 A5-2_.5 G#5-1_.5 A5-2_.5 C6-4_2"),
    {tempo:76}),

  songPart(SG3, "Für Elise", "sg:elise:r", "Right hand", "Beethoven · the famous opening",
    "The opening rocks between <b>E and D♯</b> with fingers 5 and 4. After each long A or B the hand jumps down to middle C. Press <b>Listen</b> first.",
    seq("R","E5-5 D#5-4 E5-5 D#5-4 E5-5 B4-2 D5-4 C5-3 A4-1_3 C4-1 E4-2 A4-4 B4-5_3 E4-1 G#4-3 B4-4 C5-5_3 E4-1 E5-5 D#5-4 | E5-5 D#5-4 E5-5 B4-2 D5-4 C5-3 A4-1_3 C4-1 E4-2 A4-4 B4-5_3 E4-1 C5-4 B4-3 A4-2_3"),
    {tempo:150}),
  songPart(SG3, "Für Elise", "sg:elise:b", "Both hands", "Left hand broken chords",
    "Where the right hand holds a long note, the <b>left hand plays three notes</b> going up: <b>A E A</b> or <b>E E G♯</b>. The hands take turns, so it is easier than it sounds.",
    seq("R","E5-5 D#5-4 E5-5 D#5-4 E5-5 B4-2 D5-4 C5-3 A4-1+l:A2-5 l:E3-2 l:A3-1 C4-1 E4-2 A4-4 B4-5+l:E2-5 l:E3-2 l:G#3-1 E4-1 G#4-3 B4-4 C5-5+l:A2-5 l:E3-2 l:A3-1 E4-1 E5-5 D#5-4 | E5-5 D#5-4 E5-5 B4-2 D5-4 C5-3 A4-1+l:A2-5 l:E3-2 l:A3-1 C4-1 E4-2 A4-4 B4-5+l:E2-5 l:E3-2 l:G#3-1 E4-1 C5-4 B4-3 A4-2+l:A2-5_3"),
    {tempo:150})
];

// Level 3 goes after Level 2; the easy songs after Level 1, the famous melodies after Level 2, the classics at the end
(function placeNewLessons(){
  const lastIndex = lv => { let k = -1; BASE_LESSONS.forEach((l,i)=>{ if(l.level===lv) k = i; }); return k; };
  BASE_LESSONS.splice(lastIndex(LV2)+1, 0, ...SONGS2, ...LEVEL3, ...SONGS3);
  BASE_LESSONS.splice(lastIndex(LV1)+1, 0, ...SONGS1);
})();

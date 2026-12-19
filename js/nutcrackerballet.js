/* Nutcracker Ballet Stage (32nd mode): a magical holiday ballet stage where Blue plays
   6 public-domain pieces from Tchaikovsky's The Nutcracker (1892) with BOTH melody AND warm
   multi-note harmony chords using ONLY jj's real C4..B4 recordings.
   - Across a starry night-blue stage backdrop hangs a garland of glowing Melody Snowflakes
     (height = pitch, numbered 1..7), with falling snow and golden magic dust.
   - Glowing velvet curtains, a gold-trimmed valance, a polished wooden stage and golden
     footlights frame the scene; Nutty the wooden Nutcracker soldier and Lila the Sugar Plum
     ballerina (both original designs) dance on the stage.
   - Between them stands a golden Harmony Music Box whose jewelled lid shows the current chord
     as 3 or 4 coloured gems, each labeled with its scale-degree number.
   - Tap ANYWHERE on the stage or snowflakes: the next Melody Snowflake sparkles and sings its
     melody note, AND on chord changes / strong beats the Harmony Music Box opens and plays all
     its chord notes sample-synced underneath as rising jewel bubbles.
   - Tap directly on the Harmony Music Box (or Nutty or Lila) to hear the current chord alone.
   - Tap the top-right golden playbill to switch pieces anytime.
   - At the golden ballet arch at the end of a piece: a cheer (audio/cheers/), confetti, and a
     Grand Ballet Finale replays the full piece in tempo on the shared 96 BPM beat, then the
     next piece begins.
   Only drawing, animation, hit-testing and timing live here; app.js plays all audio. */
(function () {
  "use strict";
  var COL = ["#E23B2F", "#F08A1F", "#F2CE1B", "#5DA83A", "#1AA8A1", "#3F55D8", "#D94A9A"];
  var DARK = ["#a32018", "#b35c0a", "#b89506", "#397020", "#0e6e69", "#243599", "#942364"];
  var LIGHT = ["#ff8d82", "#ffc078", "#ffec85", "#9be374", "#66ebe4", "#8f9eff", "#ff96d3"];
  var DEGREES = ["1", "2", "3", "4", "5", "6", "7"];
  var FONT = '"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,-apple-system,sans-serif';
  var TAU = Math.PI * 2;

  /* Chord dictionary (v8b): each chord is 3 of jj's C4..B4 recordings (naturals and sharps), voiced
     low to high inside that one octave, in the key of the piece. degs are only for drawing. */
  var CHORDS = {
    "B": { name: "B", label: "B", ids: ["Ds4", "Fs4", "B4"], degs: [2, 3, 6], tint: "#f7c96b" },
    "C#": { name: "C\u266f", label: "C\u266f", ids: ["Cs4", "F4", "Gs4"], degs: [1, 3, 4], tint: "#f7c96b" },
    "Cm": { name: "Cm", label: "Cm", ids: ["C4", "Ds4", "G4"], degs: [0, 2, 4], tint: "#f7c96b" },
    "D": { name: "D", label: "D", ids: ["D4", "Fs4", "A4"], degs: [1, 3, 5], tint: "#f7c96b" },
    "D#": { name: "D\u266f", label: "D\u266f", ids: ["Ds4", "Fs4", "As4"], degs: [2, 3, 5], tint: "#f7c96b" },
    "Em": { name: "Em", label: "Em", ids: ["E4", "G4", "B4"], degs: [2, 4, 6], tint: "#f7c96b" },
    "F": { name: "F", label: "F", ids: ["C4", "F4", "A4"], degs: [0, 3, 5], tint: "#f7c96b" },
    "Fm": { name: "Fm", label: "Fm", ids: ["C4", "F4", "Gs4"], degs: [0, 3, 4], tint: "#f7c96b" },
    "G": { name: "G", label: "G", ids: ["D4", "G4", "B4"], degs: [1, 4, 6], tint: "#f7c96b" },
    "G#m": { name: "G\u266fm", label: "G\u266fm", ids: ["Ds4", "Gs4", "B4"], degs: [2, 4, 6], tint: "#f7c96b" },
    "Gm": { name: "Gm", label: "Gm", ids: ["D4", "G4", "As4"], degs: [1, 4, 5], tint: "#f7c96b" },
  };

  /* Six public-domain pieces from Tchaikovsky's The Nutcracker (1892), none used in any earlier mode.
     v8b (jj: the nutcracker one sounds terrible, use more recognizable melodies): v7v folded every melody
     note by note into one octave and played only the 7 natural notes, so steps became 7th leaps and the
     chromatic notes of Sugar Plum Fairy, the March and Trepak became naturals; durations in 8ths were
     counted as quarter beats and anything shorter than an 8th was stretched, so rhythms were wrong.
     Now each piece uses its most famous phrase, transposed as a whole (never note by note) so it keeps
     Tchaikovsky's exact intervals inside jj's recorded C4..B4 (sharps included), with matching chords.
     Each step: { m: midi 60..71, id: recording, d: drawing height 0..6, ch: chord key, b: quarter-note beats }
     or a rest { rest: 1, b }. */
  var SONGS = [
    { id: "sugarplum", title: "Dance of the Sugar Plum Fairy", key: "G# minor", steps: [
      { rest: 1, b: 0.5 }, { m: 71, id: "B4", d: 6, ch: "G#m", b: 0.25 }, { m: 68, id: "Gs4", d: 4, ch: "G#m", b: 0.25 }, { m: 71, id: "B4", d: 6, ch: "G#m", b: 0.5 },
      { m: 70, id: "As4", d: 5, ch: "G#m", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "G#m", b: 0.5 }, { m: 68, id: "Gs4", d: 4, ch: "G#m", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "G#m", b: 0.25 },
      { m: 66, id: "Fs4", d: 3, ch: "G#m", b: 0.25 }, { m: 66, id: "Fs4", d: 3, ch: "G#m", b: 0.5 }, { m: 65, id: "F4", d: 3, ch: "G#m", b: 0.25 }, { m: 65, id: "F4", d: 3, ch: "G#m", b: 0.25 },
      { m: 65, id: "F4", d: 3, ch: "G#m", b: 0.5 }, { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.25 }, { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.25 }, { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.5 },
      { m: 63, id: "Ds4", d: 2, ch: "G#m", b: 0.25 }, { m: 68, id: "Gs4", d: 4, ch: "G#m", b: 0.25 }, { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.25 }, { m: 68, id: "Gs4", d: 4, ch: "G#m", b: 0.25 },
      { m: 63, id: "Ds4", d: 2, ch: "G#m", b: 1 }, { rest: 1, b: 0.5 }, { m: 71, id: "B4", d: 6, ch: "G#m", b: 0.25 }, { m: 68, id: "Gs4", d: 4, ch: "G#m", b: 0.25 },
      { m: 71, id: "B4", d: 6, ch: "G#m", b: 0.5 }, { m: 70, id: "As4", d: 5, ch: "G#m", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "G#m", b: 0.5 }, { m: 68, id: "Gs4", d: 4, ch: "G#m", b: 0.5 },
      { m: 66, id: "Fs4", d: 3, ch: "G#m", b: 0.25 }, { m: 66, id: "Fs4", d: 3, ch: "G#m", b: 0.25 }, { m: 66, id: "Fs4", d: 3, ch: "G#m", b: 0.5 }, { m: 65, id: "F4", d: 3, ch: "G#m", b: 0.25 },
      { m: 65, id: "F4", d: 3, ch: "G#m", b: 0.25 }, { m: 65, id: "F4", d: 3, ch: "G#m", b: 0.5 }, { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.25 }, { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.25 },
      { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "G#m", b: 0.25 }, { m: 68, id: "Gs4", d: 4, ch: "G#m", b: 0.25 }, { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.25 },
      { m: 68, id: "Gs4", d: 4, ch: "G#m", b: 0.25 }, { m: 63, id: "Ds4", d: 2, ch: "G#m", b: 1 }, { rest: 1, b: 0.5 }, { m: 68, id: "Gs4", d: 4, ch: "C#", b: 0.25 },
      { m: 65, id: "F4", d: 3, ch: "C#", b: 0.25 }, { m: 68, id: "Gs4", d: 4, ch: "C#", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "C#", b: 1 }, { m: 66, id: "Fs4", d: 3, ch: "C#", b: 0.25 },
      { m: 63, id: "Ds4", d: 2, ch: "C#", b: 0.25 }, { m: 66, id: "Fs4", d: 3, ch: "G#m", b: 0.5 }, { m: 65, id: "F4", d: 3, ch: "G#m", b: 1 }, { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.25 },
      { m: 61, id: "Cs4", d: 1, ch: "G#m", b: 0.25 }, { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "G#m", b: 1.5 }, { rest: 1, b: 0.5 },
      { m: 71, id: "B4", d: 6, ch: "G#m", b: 0.25 }, { m: 68, id: "Gs4", d: 4, ch: "G#m", b: 0.25 }, { m: 71, id: "B4", d: 6, ch: "G#m", b: 0.5 }, { m: 70, id: "As4", d: 5, ch: "G#m", b: 0.5 },
      { m: 67, id: "G4", d: 4, ch: "G#m", b: 0.5 }, { m: 68, id: "Gs4", d: 4, ch: "G#m", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "G#m", b: 0.25 }, { m: 66, id: "Fs4", d: 3, ch: "G#m", b: 0.25 },
      { m: 66, id: "Fs4", d: 3, ch: "G#m", b: 0.5 }, { m: 65, id: "F4", d: 3, ch: "G#m", b: 0.25 }, { m: 65, id: "F4", d: 3, ch: "G#m", b: 0.25 }, { m: 65, id: "F4", d: 3, ch: "G#m", b: 0.5 },
      { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.25 }, { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.25 }, { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "G#m", b: 0.25 },
      { m: 68, id: "Gs4", d: 4, ch: "G#m", b: 0.25 }, { m: 64, id: "E4", d: 2, ch: "G#m", b: 0.25 }, { m: 68, id: "Gs4", d: 4, ch: "G#m", b: 0.25 }, { m: 63, id: "Ds4", d: 2, ch: "G#m", b: 2 },
    ] },
    { id: "march", title: "March", key: "C# major", steps: [
      { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.25 }, { m: 60, id: "C4", d: 0, ch: "C#", b: 0.25 }, { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.25 }, { m: 60, id: "C4", d: 0, ch: "C#", b: 0.25 },
      { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.5 }, { m: 60, id: "C4", d: 0, ch: "C#", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "C#", b: 0.5 }, { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.125 },
      { m: 65, id: "F4", d: 3, ch: "C#", b: 0.125 }, { m: 68, id: "Gs4", d: 4, ch: "C#", b: 1 },
      { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.25 }, { m: 60, id: "C4", d: 0, ch: "C#", b: 0.25 }, { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.25 }, { m: 60, id: "C4", d: 0, ch: "C#", b: 0.25 },
      { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.5 }, { m: 60, id: "C4", d: 0, ch: "C#", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "C#", b: 0.5 }, { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.125 },
      { m: 65, id: "F4", d: 3, ch: "C#", b: 0.125 }, { m: 68, id: "Gs4", d: 4, ch: "C#", b: 1 },
      { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.25 }, { m: 60, id: "C4", d: 0, ch: "C#", b: 0.25 }, { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.25 }, { m: 60, id: "C4", d: 0, ch: "C#", b: 0.25 },
      { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.5 }, { m: 60, id: "C4", d: 0, ch: "C#", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "C#", b: 0.5 }, { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.125 },
      { m: 65, id: "F4", d: 3, ch: "C#", b: 0.125 }, { m: 68, id: "Gs4", d: 4, ch: "C#", b: 1 },
      { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.25 }, { m: 60, id: "C4", d: 0, ch: "C#", b: 0.25 }, { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.25 }, { m: 60, id: "C4", d: 0, ch: "C#", b: 0.25 },
      { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.5 }, { m: 60, id: "C4", d: 0, ch: "C#", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "C#", b: 0.5 }, { m: 61, id: "Cs4", d: 1, ch: "C#", b: 0.125 },
      { m: 65, id: "F4", d: 3, ch: "C#", b: 0.125 }, { m: 68, id: "Gs4", d: 4, ch: "C#", b: 1 }, { m: 61, id: "Cs4", d: 1, ch: "C#", b: 2 },
    ] },
    { id: "trepak", title: "Russian Dance (Trepak)", key: "B major", steps: [
      { m: 71, id: "B4", d: 6, ch: "B", b: 0.5 }, { m: 71, id: "B4", d: 6, ch: "B", b: 0.25 }, { m: 70, id: "As4", d: 5, ch: "B", b: 0.25 }, { m: 71, id: "B4", d: 6, ch: "B", b: 0.5 },
      { m: 71, id: "B4", d: 6, ch: "B", b: 0.5 }, { m: 68, id: "Gs4", d: 4, ch: "B", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.5 }, { m: 64, id: "E4", d: 2, ch: "B", b: 0.5 },
      { m: 68, id: "Gs4", d: 4, ch: "B", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.25 }, { m: 65, id: "F4", d: 3, ch: "B", b: 0.25 },
      { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "B", b: 0.5 }, { m: 61, id: "Cs4", d: 1, ch: "B", b: 0.5 },
      { m: 61, id: "Cs4", d: 1, ch: "B", b: 2 }, { m: 71, id: "B4", d: 6, ch: "B", b: 0.5 }, { m: 71, id: "B4", d: 6, ch: "B", b: 0.25 }, { m: 70, id: "As4", d: 5, ch: "B", b: 0.25 },
      { m: 71, id: "B4", d: 6, ch: "B", b: 0.5 }, { m: 71, id: "B4", d: 6, ch: "B", b: 0.5 }, { m: 68, id: "Gs4", d: 4, ch: "B", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.5 },
      { m: 64, id: "E4", d: 2, ch: "B", b: 0.5 }, { m: 68, id: "Gs4", d: 4, ch: "B", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.25 },
      { m: 65, id: "F4", d: 3, ch: "B", b: 0.25 }, { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "B", b: 0.5 },
      { m: 61, id: "Cs4", d: 1, ch: "B", b: 0.5 }, { m: 61, id: "Cs4", d: 1, ch: "B", b: 2 }, { m: 71, id: "B4", d: 6, ch: "B", b: 0.5 }, { m: 71, id: "B4", d: 6, ch: "B", b: 0.25 },
      { m: 70, id: "As4", d: 5, ch: "B", b: 0.25 }, { m: 71, id: "B4", d: 6, ch: "B", b: 0.5 }, { m: 71, id: "B4", d: 6, ch: "B", b: 0.5 }, { m: 68, id: "Gs4", d: 4, ch: "B", b: 0.5 },
      { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.5 }, { m: 64, id: "E4", d: 2, ch: "B", b: 0.5 }, { m: 68, id: "Gs4", d: 4, ch: "B", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.5 },
      { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.25 }, { m: 65, id: "F4", d: 3, ch: "B", b: 0.25 }, { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "B", b: 0.5 },
      { m: 63, id: "Ds4", d: 2, ch: "B", b: 0.5 }, { m: 61, id: "Cs4", d: 1, ch: "B", b: 0.5 }, { m: 71, id: "B4", d: 6, ch: "B", b: 2 },
    ] },
    { id: "waltzflowers", title: "Waltz of the Flowers", key: "F major", steps: [
      { m: 60, id: "C4", d: 0, ch: "F", b: 0.5 }, { m: 62, id: "D4", d: 1, ch: "F", b: 0.5 }, { m: 64, id: "E4", d: 2, ch: "F", b: 0.5 }, { m: 65, id: "F4", d: 3, ch: "F", b: 0.5 },
      { m: 66, id: "Fs4", d: 3, ch: "D", b: 0.5 }, { m: 69, id: "A4", d: 5, ch: "D", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "D", b: 0.5 }, { m: 69, id: "A4", d: 5, ch: "D", b: 0.5 },
      { m: 67, id: "G4", d: 4, ch: "Gm", b: 2 }, { m: 63, id: "Ds4", d: 2, ch: "D#", b: 0.5 }, { m: 65, id: "F4", d: 3, ch: "D#", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "D#", b: 0.5 },
      { m: 67, id: "G4", d: 4, ch: "D#", b: 0.5 }, { m: 69, id: "A4", d: 5, ch: "D#", b: 0.5 }, { m: 69, id: "A4", d: 5, ch: "F", b: 1.5 }, { m: 60, id: "C4", d: 0, ch: "F", b: 0.5 },
      { m: 62, id: "D4", d: 1, ch: "F", b: 0.5 }, { m: 64, id: "E4", d: 2, ch: "F", b: 0.5 }, { m: 65, id: "F4", d: 3, ch: "F", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "D", b: 0.5 },
      { m: 69, id: "A4", d: 5, ch: "D", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "D", b: 0.5 }, { m: 69, id: "A4", d: 5, ch: "D", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "Gm", b: 2 },
      { m: 63, id: "Ds4", d: 2, ch: "D#", b: 0.5 }, { m: 65, id: "F4", d: 3, ch: "D#", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "D#", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "D#", b: 0.5 },
      { m: 69, id: "A4", d: 5, ch: "D#", b: 0.5 }, { m: 69, id: "A4", d: 5, ch: "F", b: 1.5 },
    ] },
    { id: "reedflutes", title: "Dance of the Reed Flutes", key: "D major", steps: [
      { m: 64, id: "E4", d: 2, ch: "D", b: 0.5 }, { m: 62, id: "D4", d: 1, ch: "D", b: 0.5 }, { m: 64, id: "E4", d: 2, ch: "D", b: 0.5 }, { m: 62, id: "D4", d: 1, ch: "D", b: 0.5 },
      { m: 64, id: "E4", d: 2, ch: "D", b: 1 }, { m: 62, id: "D4", d: 1, ch: "G", b: 1 }, { m: 65, id: "F4", d: 3, ch: "G", b: 1 }, { m: 64, id: "E4", d: 2, ch: "D", b: 0.25 },
      { m: 67, id: "G4", d: 4, ch: "D", b: 2.0 }, { m: 67, id: "G4", d: 4, ch: "Em", b: 0.5 }, { m: 60, id: "C4", d: 0, ch: "Em", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "Em", b: 0.5 },
      { m: 62, id: "D4", d: 1, ch: "Em", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "Em", b: 0.5 }, { m: 60, id: "C4", d: 0, ch: "Em", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "Em", b: 0.5 },
      { m: 62, id: "D4", d: 1, ch: "Em", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "Em", b: 0.5 }, { m: 60, id: "C4", d: 0, ch: "Em", b: 0.5 }, { m: 66, id: "Fs4", d: 3, ch: "Em", b: 0.5 },
      { m: 62, id: "D4", d: 1, ch: "Em", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "Em", b: 0.5 }, { m: 62, id: "D4", d: 1, ch: "Em", b: 0.5 }, { m: 62, id: "D4", d: 1, ch: "Em", b: 1 },
      { m: 62, id: "D4", d: 1, ch: "Em", b: 1 }, { m: 64, id: "E4", d: 2, ch: "D", b: 0.5 }, { m: 62, id: "D4", d: 1, ch: "D", b: 0.5 }, { m: 64, id: "E4", d: 2, ch: "D", b: 0.5 },
      { m: 62, id: "D4", d: 1, ch: "D", b: 0.5 }, { m: 64, id: "E4", d: 2, ch: "D", b: 1 }, { m: 62, id: "D4", d: 1, ch: "G", b: 1 }, { m: 65, id: "F4", d: 3, ch: "G", b: 1 },
      { m: 64, id: "E4", d: 2, ch: "D", b: 0.25 }, { m: 67, id: "G4", d: 4, ch: "D", b: 2.0 }, { m: 67, id: "G4", d: 4, ch: "Em", b: 0.5 }, { m: 60, id: "C4", d: 0, ch: "Em", b: 0.5 },
      { m: 66, id: "Fs4", d: 3, ch: "Em", b: 0.5 }, { m: 62, id: "D4", d: 1, ch: "Em", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "Em", b: 0.5 }, { m: 60, id: "C4", d: 0, ch: "Em", b: 0.5 },
      { m: 66, id: "Fs4", d: 3, ch: "Em", b: 0.5 }, { m: 62, id: "D4", d: 1, ch: "Em", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "Em", b: 0.5 }, { m: 60, id: "C4", d: 0, ch: "Em", b: 0.5 },
      { m: 66, id: "Fs4", d: 3, ch: "Em", b: 0.5 }, { m: 62, id: "D4", d: 1, ch: "Em", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "Em", b: 0.5 }, { m: 62, id: "D4", d: 1, ch: "Em", b: 0.5 },
      { m: 62, id: "D4", d: 1, ch: "Em", b: 1 }, { m: 62, id: "D4", d: 1, ch: "Em", b: 1 },
    ] },
    { id: "arabian", title: "Arabian Dance", key: "C minor", steps: [
      { m: 63, id: "Ds4", d: 2, ch: "Cm", b: 2 }, { m: 65, id: "F4", d: 3, ch: "Fm", b: 1 }, { m: 67, id: "G4", d: 4, ch: "Cm", b: 1 }, { m: 67, id: "G4", d: 4, ch: "Cm", b: 2 },
      { m: 67, id: "G4", d: 4, ch: "Cm", b: 1.5 }, { m: 65, id: "F4", d: 3, ch: "Fm", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "Cm", b: 1 }, { m: 65, id: "F4", d: 3, ch: "Fm", b: 1 },
      { m: 63, id: "Ds4", d: 2, ch: "Cm", b: 2 }, { m: 65, id: "F4", d: 3, ch: "Fm", b: 2 }, { m: 67, id: "G4", d: 4, ch: "Cm", b: 1 }, { m: 63, id: "Ds4", d: 2, ch: "Cm", b: 1 },
      { m: 62, id: "D4", d: 1, ch: "G", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "Cm", b: 0.5 }, { m: 60, id: "C4", d: 0, ch: "Cm", b: 6 }, { m: 63, id: "Ds4", d: 2, ch: "Cm", b: 2 },
      { m: 65, id: "F4", d: 3, ch: "Fm", b: 1 }, { m: 67, id: "G4", d: 4, ch: "Cm", b: 1 }, { m: 67, id: "G4", d: 4, ch: "Cm", b: 2 }, { m: 67, id: "G4", d: 4, ch: "Cm", b: 1.5 },
      { m: 65, id: "F4", d: 3, ch: "Fm", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "Cm", b: 1 }, { m: 65, id: "F4", d: 3, ch: "Fm", b: 1 }, { m: 63, id: "Ds4", d: 2, ch: "Cm", b: 2 },
      { m: 65, id: "F4", d: 3, ch: "Fm", b: 2 }, { m: 67, id: "G4", d: 4, ch: "Cm", b: 1 }, { m: 68, id: "Gs4", d: 4, ch: "G", b: 1 }, { m: 68, id: "Gs4", d: 4, ch: "G", b: 0.5 },
      { m: 70, id: "As4", d: 5, ch: "Cm", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "Cm", b: 2 }, { m: 65, id: "F4", d: 3, ch: "Fm", b: 0.5 }, { m: 67, id: "G4", d: 4, ch: "Cm", b: 0.5 },
      { m: 65, id: "F4", d: 3, ch: "Fm", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "Cm", b: 0.5 }, { m: 65, id: "F4", d: 3, ch: "Fm", b: 1 }, { m: 63, id: "Ds4", d: 2, ch: "Cm", b: 3 },
      { m: 62, id: "D4", d: 1, ch: "G", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "Cm", b: 0.5 }, { m: 62, id: "D4", d: 1, ch: "G", b: 0.5 }, { m: 63, id: "Ds4", d: 2, ch: "Cm", b: 0.5 },
      { m: 60, id: "C4", d: 0, ch: "Cm", b: 6 },
    ] },
  ];

  function rrect(c, x, y, w, h, r) {
    r = Math.min(r, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function star4(c, x, y, r, rot) {
    c.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = (rot || 0) + i * Math.PI / 4;
      var rr = i % 2 ? r * 0.36 : r;
      var px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  }

  /* A Melody Snowflake: six crystal arms in the note colour with a gold rim and the
     scale-degree number on a white centre. s = radius. */
  function drawSnowflake(c, x, y, s, deg, t, phase, isNext, isDone, pulse) {
    var col = COL[deg], dk = DARK[deg], lt = LIGHT[deg];
    c.save();
    c.translate(x, y);
    c.globalAlpha = isDone ? 0.55 : 1;
    if (isNext) {
      var hg = c.createRadialGradient(0, 0, s * 0.4, 0, 0, s * 2.1);
      hg.addColorStop(0, "rgba(255, 240, 190, 0.9)");
      hg.addColorStop(1, "rgba(255, 240, 190, 0)");
      c.fillStyle = hg;
      c.beginPath(); c.arc(0, 0, s * 2.1, 0, TAU); c.fill();
    }
    c.rotate(Math.sin(t * 0.7 + phase) * 0.25 + (pulse || 0) * 0.5);
    // crystal body
    var g = c.createRadialGradient(-s * 0.3, -s * 0.3, s * 0.1, 0, 0, s);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.45, lt);
    g.addColorStop(1, col);
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, s * 0.92, 0, TAU); c.fill();
    // six arms with side twigs
    c.lineCap = "round";
    for (var i = 0; i < 6; i++) {
      c.save();
      c.rotate(i * Math.PI / 3);
      c.strokeStyle = "rgba(255,255,255,0.95)";
      c.lineWidth = Math.max(1.6, s * 0.11);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 1.18); c.stroke();
      c.lineWidth = Math.max(1.2, s * 0.08);
      [[-0.62, 0.3], [-0.88, 0.26]].forEach(function (tw) {
        c.beginPath(); c.moveTo(0, -s * Math.abs(tw[0]) * 1.2); c.lineTo(-s * tw[1], -s * (Math.abs(tw[0]) * 1.2 + 0.26)); c.stroke();
        c.beginPath(); c.moveTo(0, -s * Math.abs(tw[0]) * 1.2); c.lineTo(s * tw[1], -s * (Math.abs(tw[0]) * 1.2 + 0.26)); c.stroke();
      });
      c.fillStyle = "#fff8dc";
      c.beginPath(); c.arc(0, -s * 1.2, s * 0.09, 0, TAU); c.fill();
      c.restore();
    }
    // gold rim
    c.strokeStyle = "#f3c95a";
    c.lineWidth = Math.max(1.6, s * 0.08) + (pulse || 0) * s * 0.06;
    c.beginPath(); c.arc(0, 0, s * 0.92, 0, TAU); c.stroke();
    // centre disc + number
    c.fillStyle = "rgba(255, 255, 255, 0.95)";
    c.beginPath(); c.arc(0, 0, s * 0.56, 0, TAU); c.fill();
    c.rotate(-(Math.sin(t * 0.7 + phase) * 0.25 + (pulse || 0) * 0.5));
    c.font = "900 " + Math.round(s * 0.8) + "px " + FONT;
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = dk;
    c.fillText(DEGREES[deg], 0, s * 0.04);
    if (pulse > 0.05) {
      c.strokeStyle = "rgba(255, 248, 214, " + (pulse * 0.95).toFixed(2) + ")";
      c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, s * (1.5 + (1 - pulse) * 0.7), 0, TAU); c.stroke();
    }
    c.restore();
  }

  /* The Harmony Music Box: a golden ballet music box. Its round jewelled lid shows the current
     chord as 3 or 4 coloured gems, each with its scale-degree number; a tiny ballerina turns on
     top while the chord glows. R = lid radius. */
  function drawMusicBox(c, x, y, R, degs, angle, glow, t, open) {
    var n = degs.length;
    var bw = R * 2.5, bh = R * 0.95;
    var top = y + R * 0.55;
    c.save();
    if (glow > 0.03) {
      var hg = c.createRadialGradient(x, y, R * 0.3, x, y, R * 2.2);
      hg.addColorStop(0, "rgba(255, 226, 140, " + (0.8 * glow).toFixed(2) + ")");
      hg.addColorStop(1, "rgba(255, 226, 140, 0)");
      c.fillStyle = hg;
      c.beginPath(); c.arc(x, y, R * 2.2, 0, TAU); c.fill();
    }
    // shadow
    c.fillStyle = "rgba(20, 4, 12, 0.35)";
    c.beginPath(); c.ellipse(x, top + bh + R * 0.12, bw * 0.58, R * 0.16, 0, 0, TAU); c.fill();
    // box body (rosewood with gold bands)
    var bg = c.createLinearGradient(0, top, 0, top + bh);
    bg.addColorStop(0, "#8e2a3c");
    bg.addColorStop(1, "#4d1222");
    c.fillStyle = bg;
    rrect(c, x - bw / 2, top, bw, bh, R * 0.14);
    c.fill(); 
    c.strokeStyle = "#f0c65a"; c.lineWidth = Math.max(1.5, R * 0.05);
    c.stroke();
    c.fillStyle = "#f0c65a";
    c.fillRect(x - bw / 2 + R * 0.05, top + bh * 0.2, bw - R * 0.1, Math.max(1.5, R * 0.05));
    c.fillRect(x - bw / 2 + R * 0.05, top + bh * 0.74, bw - R * 0.1, Math.max(1.5, R * 0.05));
    // gold feet
    c.fillStyle = "#d9a83c";
    c.beginPath(); c.ellipse(x - bw * 0.38, top + bh + R * 0.04, R * 0.14, R * 0.08, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(x + bw * 0.38, top + bh + R * 0.04, R * 0.14, R * 0.08, 0, 0, TAU); c.fill();
    // winding key on the right
    c.strokeStyle = "#f0c65a"; c.lineWidth = Math.max(2, R * 0.07);
    c.beginPath(); c.moveTo(x + bw / 2, top + bh * 0.5); c.lineTo(x + bw / 2 + R * 0.26, top + bh * 0.5); c.stroke();
    c.save(); c.translate(x + bw / 2 + R * 0.34, top + bh * 0.5); c.rotate(angle * 0.5);
    c.strokeStyle = "#f6d477"; c.lineWidth = Math.max(2, R * 0.06);
    c.beginPath(); c.moveTo(0, -R * 0.2); c.lineTo(0, R * 0.2); c.stroke();
    c.beginPath(); c.arc(0, -R * 0.2, R * 0.09, 0, TAU); c.stroke();
    c.beginPath(); c.arc(0, R * 0.2, R * 0.09, 0, TAU); c.stroke();
    c.restore();
    // little ballerina turning on the lid (behind the lid disc top)
    drawMiniBallerina(c, x, y - R * 0.92, R * 0.42, angle * 1.3, glow);

    // round jewelled lid
    c.save();
    c.translate(x, y);
    c.fillStyle = "#f6d477";
    c.beginPath(); c.arc(0, 0, R * 1.08, 0, TAU); c.fill();
    c.strokeStyle = "#9c6d14"; c.lineWidth = Math.max(1.5, R * 0.04); c.stroke();
    c.rotate(angle * 0.25);
    for (var i = 0; i < n; i++) {
      var a0 = (i / n) * TAU - Math.PI / 2;
      var a1 = ((i + 1) / n) * TAU - Math.PI / 2;
      var d = degs[i];
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, R, a0, a1);
      c.closePath();
      var gg = c.createRadialGradient(0, 0, R * 0.1, 0, 0, R);
      gg.addColorStop(0, LIGHT[d]);
      gg.addColorStop(1, COL[d]);
      c.fillStyle = gg;
      c.fill();
      c.strokeStyle = "#f6d477";
      c.lineWidth = Math.max(1.5, R * 0.035);
      c.stroke();
      var am = (a0 + a1) * 0.5;
      var nx = Math.cos(am) * R * 0.62, ny = Math.sin(am) * R * 0.62;
      c.save();
      c.translate(nx, ny);
      c.rotate(-angle * 0.25);
      c.fillStyle = "rgba(255, 255, 255, 0.92)";
      c.beginPath(); c.arc(0, 0, R * (n > 3 ? 0.21 : 0.24), 0, TAU); c.fill();
      c.font = "900 " + Math.round(R * (n > 3 ? 0.3 : 0.34)) + "px " + FONT;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = DARK[d];
      c.fillText(DEGREES[d], 0, R * 0.015);
      c.restore();
    }
    c.restore();
    // centre jewel
    c.save();
    c.translate(x, y);
    c.fillStyle = "#fff6dc";
    c.strokeStyle = "#9c6d14";
    c.lineWidth = Math.max(1.5, R * 0.035);
    c.beginPath(); c.arc(0, 0, R * 0.17, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = glow > 0.2 ? "#ff5f8f" : "#c8324f";
    star4(c, 0, 0, R * 0.12, t);
    c.fill();
    c.restore();
    c.restore();
  }

  function drawMiniBallerina(c, x, y, s, spin, glow) {
    c.save();
    c.translate(x, y);
    var w = 0.55 + 0.45 * Math.abs(Math.cos(spin));
    // tutu
    c.fillStyle = "#ffd1ea";
    c.beginPath(); c.ellipse(0, s * 0.25, s * 0.95 * w + s * 0.2, s * 0.26, 0, 0, TAU); c.fill();
    // body
    c.fillStyle = "#f7b6d8";
    c.beginPath(); c.moveTo(-s * 0.22 * w, -s * 0.35); c.lineTo(s * 0.22 * w, -s * 0.35); c.lineTo(s * 0.3 * w, s * 0.25); c.lineTo(-s * 0.3 * w, s * 0.25); c.closePath(); c.fill();
    // arms up
    c.strokeStyle = "#f6d2b8"; c.lineWidth = Math.max(1.5, s * 0.12); c.lineCap = "round";
    c.beginPath(); c.moveTo(-s * 0.15, -s * 0.25); c.quadraticCurveTo(-s * 0.7 * w, -s * 0.6, -s * 0.45 * w, -s * 1.05);
    c.moveTo(s * 0.15, -s * 0.25); c.quadraticCurveTo(s * 0.7 * w, -s * 0.6, s * 0.45 * w, -s * 1.05); c.stroke();
    // head
    c.fillStyle = "#f6d2b8";
    c.beginPath(); c.arc(0, -s * 0.58, s * 0.24, 0, TAU); c.fill();
    c.fillStyle = "#6b3a1e";
    c.beginPath(); c.arc(0, -s * 0.64, s * 0.25, Math.PI, TAU); c.fill();
    c.beginPath(); c.arc(0, -s * 0.9, s * 0.1, 0, TAU); c.fill();
    c.restore();
  }
  /* Nutty the wooden Nutcracker soldier (original design): tall black shako with gold band and
     red plume, painted face with white beard, red jacket with gold buttons, blue trousers,
     black boots; holds a little golden sword. Marches (legs swing) on the beat. s = height unit. */
  function drawNutcracker(c, x, y, s, t, happy, march) {
    c.save();
    c.translate(x, y);
    var bob = Math.abs(Math.sin(t * 3.2)) * s * (0.02 + march * 0.05);
    c.translate(0, -bob);
    var swing = Math.sin(t * 6.4) * s * 0.08 * (0.3 + march);
    // legs
    c.fillStyle = "#233a8c";
    c.fillRect(-s * 0.24 + swing, s * 0.42, s * 0.18, s * 0.42);
    c.fillRect(s * 0.06 - swing, s * 0.42, s * 0.18, s * 0.42);
    c.strokeStyle = "#f0c65a"; c.lineWidth = Math.max(1, s * 0.025);
    c.beginPath(); c.moveTo(-s * 0.15 + swing, s * 0.44); c.lineTo(-s * 0.15 + swing, s * 0.82);
    c.moveTo(s * 0.15 - swing, s * 0.44); c.lineTo(s * 0.15 - swing, s * 0.82); c.stroke();
    // boots
    c.fillStyle = "#1a1020";
    rrect(c, -s * 0.29 + swing, s * 0.8, s * 0.27, s * 0.14, s * 0.04); c.fill();
    rrect(c, s * 0.02 - swing, s * 0.8, s * 0.27, s * 0.14, s * 0.04); c.fill();
    // arms
    c.fillStyle = "#c8263a";
    c.save(); c.translate(-s * 0.34, s * 0.02); c.rotate(0.15 + happy * 0.6);
    rrect(c, -s * 0.08, 0, s * 0.16, s * 0.42, s * 0.07); c.fill();
    c.fillStyle = "#f6f1e8"; c.beginPath(); c.arc(0, s * 0.44, s * 0.07, 0, TAU); c.fill();
    c.restore();
    c.fillStyle = "#c8263a";
    c.save(); c.translate(s * 0.34, s * 0.02); c.rotate(-0.15 - happy * 1.2);
    rrect(c, -s * 0.08, 0, s * 0.16, s * 0.42, s * 0.07); c.fill();
    c.fillStyle = "#f6f1e8"; c.beginPath(); c.arc(0, s * 0.44, s * 0.07, 0, TAU); c.fill();
    // sword
    c.strokeStyle = "#f6d477"; c.lineWidth = Math.max(1.5, s * 0.035);
    c.beginPath(); c.moveTo(0, s * 0.46); c.lineTo(0, s * 0.98); c.stroke();
    c.beginPath(); c.moveTo(-s * 0.09, s * 0.52); c.lineTo(s * 0.09, s * 0.52); c.stroke();
    c.restore();
    // jacket
    var jg = c.createLinearGradient(-s * 0.36, 0, s * 0.36, 0);
    jg.addColorStop(0, "#e23a4c"); jg.addColorStop(0.5, "#c8263a"); jg.addColorStop(1, "#9c1a2c");
    c.fillStyle = jg;
    rrect(c, -s * 0.36, -s * 0.06, s * 0.72, s * 0.54, s * 0.08); c.fill();
    c.fillStyle = "#f0c65a";
    c.fillRect(-s * 0.36, s * 0.4, s * 0.72, s * 0.07);
    // white cross straps
    c.strokeStyle = "#fff6e0"; c.lineWidth = Math.max(1.5, s * 0.05);
    c.beginPath(); c.moveTo(-s * 0.26, -s * 0.02); c.lineTo(s * 0.26, s * 0.36);
    c.moveTo(s * 0.26, -s * 0.02); c.lineTo(-s * 0.26, s * 0.36); c.stroke();
    c.fillStyle = "#f6d477";
    [0.06, 0.2, 0.34].forEach(function (yy) { c.beginPath(); c.arc(0, s * yy, s * 0.035, 0, TAU); c.fill(); });
    // epaulettes
    c.fillStyle = "#f0c65a";
    c.beginPath(); c.ellipse(-s * 0.36, -s * 0.02, s * 0.12, s * 0.06, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(s * 0.36, -s * 0.02, s * 0.12, s * 0.06, 0, 0, TAU); c.fill();
    // head (wood)
    var hg = c.createLinearGradient(-s * 0.3, 0, s * 0.3, 0);
    hg.addColorStop(0, "#f4c9a0"); hg.addColorStop(1, "#d9a273");
    c.fillStyle = hg;
    rrect(c, -s * 0.29, -s * 0.66, s * 0.58, s * 0.6, s * 0.12); c.fill();
    c.strokeStyle = "#8a5a32"; c.lineWidth = Math.max(1, s * 0.02); c.stroke();
    // rosy cheeks
    c.fillStyle = "rgba(232, 90, 110, 0.55)";
    c.beginPath(); c.arc(-s * 0.18, -s * 0.33, s * 0.06, 0, TAU); c.fill();
    c.beginPath(); c.arc(s * 0.18, -s * 0.33, s * 0.06, 0, TAU); c.fill();
    // eyes
    if (happy > 0.4) {
      c.strokeStyle = "#2a1a30"; c.lineWidth = Math.max(1.5, s * 0.035);
      [-1, 1].forEach(function (e) { c.beginPath(); c.arc(e * s * 0.12, -s * 0.45, s * 0.06, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); });
    } else {
      c.fillStyle = "#2a4bd0";
      c.beginPath(); c.arc(-s * 0.12, -s * 0.45, s * 0.05, 0, TAU); c.fill();
      c.beginPath(); c.arc(s * 0.12, -s * 0.45, s * 0.05, 0, TAU); c.fill();
      c.fillStyle = "#fff";
      c.beginPath(); c.arc(-s * 0.105, -s * 0.465, s * 0.018, 0, TAU); c.fill();
      c.beginPath(); c.arc(s * 0.135, -s * 0.465, s * 0.018, 0, TAU); c.fill();
    }
    // nose
    c.fillStyle = "#e8a070";
    c.beginPath(); c.moveTo(0, -s * 0.43); c.lineTo(-s * 0.04, -s * 0.33); c.lineTo(s * 0.04, -s * 0.33); c.closePath(); c.fill();
    // moustache + beard
    c.fillStyle = "#fbf8f2";
    c.beginPath(); c.ellipse(-s * 0.08, -s * 0.28, s * 0.1, s * 0.045, -0.2, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(s * 0.08, -s * 0.28, s * 0.1, s * 0.045, 0.2, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-s * 0.2, -s * 0.24);
    c.quadraticCurveTo(-s * 0.22, -s * 0.02, 0, s * 0.0);
    c.quadraticCurveTo(s * 0.22, -s * 0.02, s * 0.2, -s * 0.24);
    c.quadraticCurveTo(0, -s * 0.18, -s * 0.2, -s * 0.24); c.fill();
    // jaw line (nutcracker mouth)
    c.strokeStyle = "#8a5a32"; c.lineWidth = Math.max(1, s * 0.018);
    c.beginPath(); c.moveTo(-s * 0.1, -s * 0.22); c.lineTo(s * 0.1, -s * 0.22); c.stroke();
    // shako hat
    c.fillStyle = "#1d1830";
    c.beginPath();
    c.moveTo(-s * 0.3, -s * 0.64); c.lineTo(-s * 0.34, -s * 1.2); c.lineTo(s * 0.34, -s * 1.2); c.lineTo(s * 0.3, -s * 0.64);
    c.closePath(); c.fill();
    c.fillStyle = "#f0c65a";
    c.fillRect(-s * 0.31, -s * 0.76, s * 0.62, s * 0.08);
    c.strokeStyle = "#f0c65a"; c.lineWidth = Math.max(1, s * 0.025);
    c.beginPath(); c.ellipse(0, -s * 1.2, s * 0.34, s * 0.06, 0, 0, TAU); c.stroke();
    // gold emblem
    c.fillStyle = "#f6d477";
    star4(c, 0, -s * 0.97, s * 0.1, 0); c.fill();
    // plume
    c.fillStyle = "#f04a6a";
    c.beginPath(); c.ellipse(0, -s * 1.36, s * 0.1, s * 0.2, Math.sin(t * 3) * 0.12, 0, TAU); c.fill();
    c.fillStyle = "#ffd1ea";
    c.beginPath(); c.ellipse(s * 0.02, -s * 1.34, s * 0.04, s * 0.13, Math.sin(t * 3) * 0.12, 0, TAU); c.fill();
    c.restore();
  }

  /* Lila the Sugar Plum ballerina (original design): lavender tutu with sparkles, lilac bodice,
     golden tiara, ballet bun, arms in a soft curve; twirls when happy. */
  function drawBallerina(c, x, y, s, t, happy, spin) {
    c.save();
    c.translate(x, y);
    var tw = spin > 0 ? Math.cos(t * 9) : 1;
    var w = 0.5 + 0.5 * Math.abs(tw);
    var bob = Math.sin(t * 2.4) * s * 0.02 - happy * s * 0.06;
    c.translate(0, bob);
    // legs
    c.strokeStyle = "#f8dcc8"; c.lineWidth = Math.max(2, s * 0.07); c.lineCap = "round";
    c.beginPath(); c.moveTo(-s * 0.07 * w, s * 0.36); c.lineTo(-s * 0.1 * w - happy * s * 0.1, s * 0.86);
    c.moveTo(s * 0.07 * w, s * 0.36); c.lineTo(s * 0.12 * w + happy * s * 0.22, s * 0.82 - happy * s * 0.12); c.stroke();
    // slippers
    c.fillStyle = "#f3a6cf";
    c.beginPath(); c.ellipse(-s * 0.12 * w - happy * s * 0.1, s * 0.88, s * 0.09, s * 0.04, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(s * 0.14 * w + happy * s * 0.24, s * 0.84 - happy * s * 0.12, s * 0.09, s * 0.04, -0.4, 0, TAU); c.fill();
    // tutu (layered)
    var tg = c.createLinearGradient(0, s * 0.1, 0, s * 0.46);
    tg.addColorStop(0, "#f3d9ff"); tg.addColorStop(1, "#c59af0");
    c.fillStyle = tg;
    c.beginPath(); c.ellipse(0, s * 0.32, s * 0.62 * w + s * 0.08, s * 0.17, 0, 0, TAU); c.fill();
    c.fillStyle = "rgba(255, 240, 255, 0.75)";
    c.beginPath(); c.ellipse(0, s * 0.27, s * 0.52 * w + s * 0.06, s * 0.12, 0, 0, TAU); c.fill();
    c.fillStyle = "#fff6b8";
    for (var k = 0; k < 5; k++) {
      var sx = (-0.4 + k * 0.2) * s * w * 1.2;
      star4(c, sx, s * (0.33 + (k % 2) * 0.04), s * 0.035, t + k); c.fill();
    }
    // bodice
    var bg = c.createLinearGradient(-s * 0.2, 0, s * 0.2, 0);
    bg.addColorStop(0, "#d9b3ff"); bg.addColorStop(1, "#a878e0");
    c.fillStyle = bg;
    c.beginPath();
    c.moveTo(-s * 0.2 * w, -s * 0.1); c.lineTo(s * 0.2 * w, -s * 0.1);
    c.lineTo(s * 0.24 * w, s * 0.26); c.lineTo(-s * 0.24 * w, s * 0.26); c.closePath(); c.fill();
    c.fillStyle = "#fff2a8";
    c.beginPath(); c.moveTo(0, s * 0.0); c.lineTo(s * 0.05, s * 0.07); c.lineTo(0, s * 0.14); c.lineTo(-s * 0.05, s * 0.07); c.closePath(); c.fill();
    // arms
    c.strokeStyle = "#f8dcc8"; c.lineWidth = Math.max(2, s * 0.065);
    var lift = happy * s * 0.3;
    c.beginPath();
    c.moveTo(-s * 0.18 * w, -s * 0.04);
    c.quadraticCurveTo(-s * 0.55 * w, s * 0.02 - lift, -s * 0.62 * w, -s * 0.28 - lift * 1.6);
    c.moveTo(s * 0.18 * w, -s * 0.04);
    c.quadraticCurveTo(s * 0.55 * w, s * 0.02 - lift, s * 0.62 * w, -s * 0.28 - lift * 1.6);
    c.stroke();
    // neck + head
    c.fillStyle = "#f8dcc8";
    c.fillRect(-s * 0.05, -s * 0.2, s * 0.1, s * 0.12);
    c.beginPath(); c.ellipse(0, -s * 0.36, s * 0.2 * (0.7 + 0.3 * w), s * 0.22, 0, 0, TAU); c.fill();
    // hair
    c.fillStyle = "#5a3320";
    c.beginPath(); c.ellipse(0, -s * 0.44, s * 0.21 * (0.7 + 0.3 * w), s * 0.16, 0, Math.PI, TAU); c.fill();
    c.beginPath(); c.arc(s * 0.0, -s * 0.62, s * 0.09, 0, TAU); c.fill();
    // tiara
    c.fillStyle = "#f6d477";
    c.beginPath(); c.moveTo(-s * 0.12, -s * 0.56); c.lineTo(-s * 0.06, -s * 0.66); c.lineTo(0, -s * 0.58);
    c.lineTo(s * 0.06, -s * 0.68); c.lineTo(s * 0.12, -s * 0.56); c.closePath(); c.fill();
    // face
    if (tw >= 0 || spin <= 0) {
      c.fillStyle = "#3a2240";
      if (happy > 0.4) {
        c.strokeStyle = "#3a2240"; c.lineWidth = Math.max(1.2, s * 0.03);
        [-1, 1].forEach(function (e) { c.beginPath(); c.arc(e * s * 0.08, -s * 0.37, s * 0.045, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); });
      } else {
        c.beginPath(); c.arc(-s * 0.08 * w, -s * 0.37, s * 0.03, 0, TAU); c.fill();
        c.beginPath(); c.arc(s * 0.08 * w, -s * 0.37, s * 0.03, 0, TAU); c.fill();
      }
      c.fillStyle = "rgba(240, 120, 150, 0.5)";
      c.beginPath(); c.arc(-s * 0.13 * w, -s * 0.3, s * 0.035, 0, TAU); c.fill();
      c.beginPath(); c.arc(s * 0.13 * w, -s * 0.3, s * 0.035, 0, TAU); c.fill();
      c.strokeStyle = "#b5456a"; c.lineWidth = Math.max(1, s * 0.022);
      c.beginPath(); c.arc(0, -s * 0.31, s * 0.06, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
    }
    c.restore();
  }

  /* Golden ballet arch / sugar-plum gate at the end of the snowflake garland (song goal). */
  function drawArch(c, x, groundY, w) {
    var h = w * 1.25;
    c.save();
    c.translate(x, groundY);
    c.strokeStyle = "#f0c65a"; c.lineWidth = Math.max(4, w * 0.09); c.lineCap = "round";
    c.beginPath(); c.moveTo(-w * 0.42, 0); c.lineTo(-w * 0.42, -h * 0.55);
    c.arc(0, -h * 0.55, w * 0.42, Math.PI, TAU);
    c.lineTo(w * 0.42, 0); c.stroke();
    // garland on the arch
    c.fillStyle = "#2f8a4a";
    for (var i = 0; i <= 10; i++) {
      var a = Math.PI + (i / 10) * Math.PI;
      c.beginPath(); c.arc(Math.cos(a) * w * 0.42, -h * 0.55 + Math.sin(a) * w * 0.42, w * 0.06, 0, TAU); c.fill();
      if (i % 2 === 0) { c.fillStyle = "#e83a5a"; c.beginPath(); c.arc(Math.cos(a) * w * 0.42, -h * 0.55 + Math.sin(a) * w * 0.42, w * 0.035, 0, TAU); c.fill(); c.fillStyle = "#2f8a4a"; }
    }
    // bow on top
    c.fillStyle = "#e83a5a";
    c.beginPath(); c.ellipse(-w * 0.1, -h * 0.55 - w * 0.5, w * 0.1, w * 0.06, -0.3, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(w * 0.1, -h * 0.55 - w * 0.5, w * 0.1, w * 0.06, 0.3, 0, TAU); c.fill();
    c.fillStyle = "#f6d477"; c.beginPath(); c.arc(0, -h * 0.55 - w * 0.5, w * 0.045, 0, TAU); c.fill();
    // sparkle star
    c.fillStyle = "rgba(255, 244, 200, 0.9)";
    star4(c, 0, -h * 0.5, w * 0.14, 0.3); c.fill();
    c.restore();
  }

  function create(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext("2d");
    var W = 390, H = 844, dpr = 1;
    var running = false, raf = 0, lastTs = 0, time = 0;

    // Song & festival state
    var songIdx = 0;
    var stepIdx = 0;          // next melody step to play (0..steps.length)
    var activeChord = "C";
    var mode = "play";        // "play" | "parade"
    var taps = 0, chordsPlayed = 0, songsFinished = 0;

    // Smooth camera / animation state
    var scrollPos = 0, scrollTarget = 0;
    var pinAngle = 0;
    var windBoost = 0;
    var foxHappy = 0;
    var chordGlow = 0;
    var bladeGlows = [0, 0, 0, 0];
    var kiteSways = [];
    var kitePulses = [];
    var puffs = [];           // steam chord rings & note clouds
    var confetti = [];
    var sparkles = [];

    // Sunset Kite Parade (finale) scheduling on the shared 96 BPM beat
    var paradeStep = 0;
    var lastChordAt = null;
    var paradeNextBeat = 0;
    var paradeEndAt = 0;

    // Cached hitboxes
    var signBox = { x: 0, y: 0, w: 0, h: 0 };
    var playBox = { x: 0, y: 0, w: 0, h: 0 };
    var autoPlays = 0;
    var pinwheelBox = [];
    var stars = [], flakes = [];
    (function () {
      var seed = 7;
      function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
      for (var i = 0; i < 46; i++) stars.push({ x: rnd(), y: rnd() * 0.9, r: 0.7 + rnd() * 1.3, sp: 0.8 + rnd() * 2, ph: rnd() * 6.28, big: rnd() > 0.82 });
      for (var j = 0; j < 60; j++) flakes.push({ x: rnd(), y: rnd(), sp: 0.025 + rnd() * 0.05, r: 1.6 + rnd() * 2.6, ph: rnd() * 6.28, dust: rnd() > 0.72 });
    })();

    function curSong() { return SONGS[songIdx % SONGS.length]; }

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = Math.max(300, r.width || window.innerWidth || 390);
      H = Math.max(300, r.height || window.innerHeight || 844);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }

    function firstChord(s) {
      for (var i = 0; i < s.steps.length; i++) if (!s.steps[i].rest) return s.steps[i].ch;
      return "G#m";
    }
    function firstNoteIdx(s) {
      for (var i = 0; i < s.steps.length; i++) if (!s.steps[i].rest) return i;
      return 0;
    }
    function chordBefore(s, idx) {
      for (var i = Math.min(idx, s.steps.length) - 1; i >= 0; i--) if (!s.steps[i].rest) return s.steps[i].ch;
      return firstChord(s);
    }
    // drawing height / colour index for any step (rests borrow the previous note)
    function stepDeg(s, i) {
      for (var k = i; k >= 0; k--) if (!s.steps[k].rest) return s.steps[k].d;
      for (var j = 0; j < s.steps.length; j++) if (!s.steps[j].rest) return s.steps[j].d;
      return 0;
    }

    function resetSong(idx) {
      songIdx = ((idx % SONGS.length) + SONGS.length) % SONGS.length;
      var s = curSong();
      stepIdx = 0;
      activeChord = firstChord(s);
      mode = "play";
      scrollPos = 0;
      scrollTarget = 0;
      kiteSways = s.steps.map(function () { return 0; });
      kitePulses = s.steps.map(function () { return 0; });
      paradeStep = 0;
      paradeNextBeat = 0;
      paradeEndAt = 0;
      lastChordAt = null;
      chordGlow = 0.7;
      bladeGlows = [0.7, 0.7, 0.7, 0.7];
    }

    function reset() {
      taps = 0; chordsPlayed = 0; songsFinished = 0;
      puffs = []; confetti = []; sparkles = [];
      resetSong(0);
    }

    function spawnChordBubbles(chKey, focusIdx) {
      var ch = CHORDS[chKey] || CHORDS.C;
      var degs = ch.degs;
      var pb = pinwheelBox.hub;
      var cx = pb ? pb.x : W * 0.55, cy = pb ? pb.y : H * 0.72;
      var R = pb ? pb.R : 60;
      for (var i = 0; i < degs.length; i++) {
        var a = -Math.PI * 0.5 + (i - (degs.length - 1) / 2) * 0.55;
        puffs.push({
          x: cx + Math.cos(a) * R * 0.7, y: cy + Math.sin(a) * R * 0.7,
          vx: Math.cos(a) * 40 + (Math.random() - 0.5) * 14,
          vy: -(46 + Math.random() * 26),
          r: (focusIdx === i ? 22 : 17),
          deg: degs[i],
          life: 1.0
        });
      }
      // A little chord-name bubble floating up beside the pinwheel
      puffs.push({ x: cx + R * 1.05, y: cy - R * 0.6, vx: 14, vy: -40, r: 20, deg: -1, label: ch.name, life: 1.0 });
    }

    function spawnConfettiBurst(cx, cy, count) {
      for (var i = 0; i < count; i++) {
        var a = Math.random() * TAU;
        var sp = 80 + Math.random() * 200;
        confetti.push({
          x: cx, y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 110,
          rot: Math.random() * TAU,
          vrot: (Math.random() - 0.5) * 9,
          col: COL[i % COL.length],
          sz: 6 + Math.random() * 7,
          life: 1.0
        });
      }
    }

    function bloomChord(chKey, beatIdx, focusIdx) {
      activeChord = chKey || activeChord;
      var ch = CHORDS[activeChord] || CHORDS.C;
      chordGlow = 1.0;
      for (var i = 0; i < 4; i++) {
        bladeGlows[i] = (focusIdx == null || focusIdx === i) ? 1.0 : 0.78;
      }
      chordsPlayed++;
      spawnChordBubbles(activeChord, focusIdx);
      if (opts.onHarmony) opts.onHarmony(ch.ids.slice(), activeChord, beatIdx == null ? null : beatIdx);
    }

    function startParade() {
      mode = "parade";
      songsFinished++;
      var s = curSong();
      paradeStep = 0;
      scrollTarget = 0;
      scrollPos = 0;
      spawnConfettiBurst(W * 0.5, H * 0.36, 42);
      if (opts.onFinale) opts.onFinale(s.id);
      var ck = opts.clock ? opts.clock() : null;
      if (ck) {
        var curBeat = Math.ceil((ck.now - ck.t0) / ck.step);
        paradeNextBeat = Math.max(curBeat + 2, 2);
      } else {
        paradeNextBeat = 0;
      }
      paradeEndAt = 0;
    }

    function advanceMelody() {
      var s = curSong();
      if (mode === "auto") return;
      if (mode === "parade") {
        // Tapping during the parade puffs a joyful chord burst!
        bloomChord(activeChord, null);
        windBoost = Math.max(windBoost, 1.0);
        return;
      }
      if (stepIdx >= s.steps.length) {
        startParade();
        return;
      }
      taps++;
      while (stepIdx < s.steps.length && s.steps[stepIdx].rest) stepIdx++;   // rests are silent
      if (stepIdx >= s.steps.length) { startParade(); return; }
      var st = s.steps[stepIdx];
      var chordChanged = (st.ch !== activeChord);
      activeChord = st.ch;
      kiteSways[stepIdx] = 0.65;
      kitePulses[stepIdx] = 1.0;
      foxHappy = 1.0;
      windBoost = 1.6;
      scrollTarget = stepIdx + 1;

      if (opts.onMelody) opts.onMelody(st.id, null, "tap");
      if (chordChanged || stepIdx === firstNoteIdx(s)) {
        bloomChord(st.ch, null);
      }
      // Sparkles around the active arch
      var ax = kiteScreenX(stepIdx);
      var ay = kiteY(stepIdx, st.d);
      for (var k = 0; k < 8; k++) {
        var a = (k / 8) * TAU + Math.random() * 0.4;
        sparkles.push({
          x: ax, y: ay,
          vx: Math.cos(a) * (45 + Math.random() * 55),
          vy: Math.sin(a) * (45 + Math.random() * 55),
          col: COL[st.d],
          r: 4 + Math.random() * 4,
          life: 1.0
        });
      }

      stepIdx++;
      if (stepIdx >= s.steps.length) {
        // Brief pause then start the Sunset Kite Parade
        setTimeout(function () {
          if (running && mode === "play" && stepIdx >= curSong().steps.length) {
            startParade();
          }
        }, 420);
      }
    }

    function inBox(b, x, y, pad) {
      return b && b.w && x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad;
    }

    /* Play / Stop button: plays the current piece all the way through on the shared beat. */
    function toggleAuto() {
      if (mode === "auto") { stopAuto(); return; }
      startAuto();
    }

    function startAuto() {
      var idx = songIdx;
      resetSong(idx);            // always play the chosen piece from its beginning
      mode = "auto";
      autoPlays++;
      paradeStep = 0;
      var ck = opts.clock ? opts.clock() : null;
      if (ck) {
        var curBeat = Math.ceil((ck.now - ck.t0) / ck.step);
        paradeNextBeat = Math.max(curBeat + 1, 1);
      } else {
        paradeNextBeat = 0;
      }
      paradeEndAt = 0;
    }

    function haltSound() { if (opts.onStop) opts.onStop(); }
    function stopAuto() {
      if (mode !== "auto") return;
      haltSound();
      var s = curSong();
      mode = "play";
      // continue by tapping from where the play-through stopped
      stepIdx = Math.min(paradeStep, s.steps.length);
      if (stepIdx >= s.steps.length) stepIdx = 0;
      scrollTarget = stepIdx;
      if (stepIdx === 0) { scrollPos = 0; activeChord = firstChord(s); }
      else activeChord = chordBefore(s, stepIdx);
      paradeStep = 0;
      paradeEndAt = 0;
    }

    function down(x, y) {
      // 0. Play / Stop button (left of the song playbill)
      if (inBox(playBox, x, y, 6)) {
        toggleAuto();
        return;
      }
      // 1. Festival pennant (top-right) -> next song
      if (x >= signBox.x - 8 && x <= signBox.x + signBox.w + 8 &&
          y >= signBox.y - 8 && y <= signBox.y + signBox.h + 8) {
        if (mode === "auto") haltSound();
        resetSong(songIdx + 1);   // switching songs also stops any play-through
        bloomChord(activeChord, null);
        return;
      }
      // 2. Harmony Pinwheel (or Kiko the fox) tapped directly -> spin and hear the chord on its own
      var pb = pinwheelBox.hub;
      if (pb) {
        var dx = x - pb.x, dy = y - pb.y;
        if (dx * dx + dy * dy <= (pb.R * 1.2) * (pb.R * 1.2)) {
          taps++;
          bloomChord(activeChord, null);
          windBoost = Math.max(windBoost, 1.4);
          return;
        }
        var fb = pinwheelBox.fox;
        if (fb && x >= fb.x && x <= fb.x + fb.w && y >= fb.y && y <= fb.y + fb.h) {
          taps++;
          bloomChord(activeChord, null);
          foxHappy = 1.0;
          return;
        }
      }
        var bb = pinwheelBox.ballerina;
        if (bb && x >= bb.x && x <= bb.x + bb.w && y >= bb.y && y <= bb.y + bb.h) {
          taps++;
          bloomChord(activeChord, null);
          foxHappy = 1.0;
          return;
        }
      // 3. Anywhere else (sky, hill, melody kites) -> advance melody + harmony!
      advanceMelody();
    }

    /* Geometry helpers responsive to both portrait (390x844) and landscape (844x390). */
    function portrait() { return H >= W; }
    function breezeY(x) {
      var base = H * (portrait() ? 0.50 : 0.50);
      var amp = Math.min(22, H * 0.028);
      return base + Math.sin((x / W) * Math.PI * 1.4 - 0.3) * amp;
    }
    function kiteSpacing() {
      var vis = W < 500 ? 3.8 : 5.4;
      return Math.max(76, Math.min(148, W / vis));
    }
    function kiteScreenX(idx) {
      var leadX = W * (W < 500 ? 0.25 : 0.22);
      return leadX + (idx - scrollPos) * kiteSpacing();
    }
    function kiteLiftFor(deg) {
      var minH = portrait() ? Math.max(54, H * 0.11) : Math.max(40, H * 0.11);
      var maxH = portrait() ? Math.max(120, H * 0.25) : Math.max(84, H * 0.23);
      return minH + (deg / 6) * (maxH - minH);
    }

    function kiteSize() {
      return portrait() ? Math.max(24, Math.min(34, W * 0.078)) : Math.max(20, Math.min(30, H * 0.07));
    }
    function kiteY(idx, deg) {
      var x = kiteScreenX(idx);
      return breezeY(x) - kiteLiftFor(deg) + Math.sin(time * 1.8 + idx * 0.9) * 4;
    }

    function updateParade() {
      if (mode !== "parade" && mode !== "auto") return;
      var auto = mode === "auto";
      var s = curSong();
      var ck = opts.clock ? opts.clock() : null;
      if (!ck) return;
      var curBeat = (ck.now - ck.t0) / ck.step;
      // v8b: keep the harmony sounding through long notes (re-strike the current chord every 2 beats)
      var guard = 0;
      while (lastChordAt != null && curBeat >= lastChordAt + 2 - 0.15 && curBeat < paradeNextBeat - 0.15 && guard++ < 8) {
        lastChordAt += 2;
        bloomChord(activeChord, lastChordAt);
      }
      if (paradeStep < s.steps.length) {
        if (curBeat >= paradeNextBeat - 0.15) {
          var st = s.steps[paradeStep];
          if (st.rest) {
            // silent rest: stop the ringing melody so the gap is heard
            if (opts.onRest) opts.onRest(paradeNextBeat);
          } else {
            var chordChanged = (st.ch !== activeChord);
            activeChord = st.ch;
            kiteSways[paradeStep] = 0.65;
            kitePulses[paradeStep] = 1.0;
            foxHappy = 1.0;
            windBoost = 1.5;
            if (opts.onMelody) opts.onMelody(st.id, paradeNextBeat, auto ? "autoplay" : "parade");
            if (chordChanged || lastChordAt == null || paradeNextBeat - lastChordAt >= 1.99) {
              bloomChord(st.ch, paradeNextBeat);
              lastChordAt = paradeNextBeat;
            }
          }
          scrollTarget = paradeStep;
          paradeNextBeat += st.b > 0 ? st.b : 0.5;   // v8b: b is in quarter-note beats
          paradeStep++;
          if (paradeStep >= s.steps.length) {
            paradeEndAt = ck.now + 1.5;
          }
        }
      } else if (paradeEndAt && ck.now >= paradeEndAt) {
        if (auto) {
          // Play-through finished: stay on this piece, ready to tap or play again
          resetSong(songIdx);
        } else {
          resetSong(songIdx + 1);
        }
      }
    }
    function stageTop() { return H * (portrait() ? 0.665 : 0.69); }

    function drawSnowflakeDot(x, y, r, a) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1, r * 0.28); ctx.lineCap = "round";
      for (var i = 0; i < 3; i++) {
        var an = i * Math.PI / 3;
        ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * r, y - Math.sin(an) * r); ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); ctx.stroke();
      }
      ctx.restore();
    }

    function drawCurtainSide(side, cw) {
      // side: -1 left, 1 right
      var x0 = side < 0 ? 0 : W;
      ctx.save();
      var g = ctx.createLinearGradient(side < 0 ? 0 : W - cw, 0, side < 0 ? cw : W, 0);
      if (side < 0) { g.addColorStop(0, "#5a0d22"); g.addColorStop(0.5, "#a81f3f"); g.addColorStop(1, "#6d0f28"); }
      else { g.addColorStop(0, "#6d0f28"); g.addColorStop(0.5, "#a81f3f"); g.addColorStop(1, "#5a0d22"); }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 - side * cw, 0);
      var folds = 5;
      // inner scalloped edge
      ctx.lineTo(x0 - side * cw, H * 0.62);
      ctx.quadraticCurveTo(x0 - side * cw * 0.72, H * 0.78, x0 - side * cw * 0.25, H * 0.86);
      ctx.quadraticCurveTo(x0 - side * cw * 0.05, H * 0.9, x0, H * 0.9);
      ctx.closePath();
      ctx.fill();
      // vertical fold shading
      for (var f = 0; f < folds; f++) {
        var fx = side < 0 ? (f + 0.5) * cw / folds : W - (f + 0.5) * cw / folds;
        var fg = ctx.createLinearGradient(fx - cw / folds / 2, 0, fx + cw / folds / 2, 0);
        fg.addColorStop(0, "rgba(40,0,15,0.0)");
        fg.addColorStop(0.5, f % 2 ? "rgba(255,140,160,0.20)" : "rgba(30,0,10,0.28)");
        fg.addColorStop(1, "rgba(40,0,15,0.0)");
        ctx.fillStyle = fg;
        ctx.fillRect(fx - cw / folds / 2, 0, cw / folds, H * 0.9);
      }
      // gold tie-back with tassel
      var ty = H * 0.56;
      ctx.strokeStyle = "#f0c65a"; ctx.lineWidth = Math.max(3, cw * 0.08);
      ctx.beginPath();
      if (side < 0) { ctx.moveTo(0, ty - cw * 0.1); ctx.quadraticCurveTo(cw * 0.55, ty + cw * 0.12, cw * 0.36, ty + cw * 0.42); }
      else { ctx.moveTo(W, ty - cw * 0.1); ctx.quadraticCurveTo(W - cw * 0.55, ty + cw * 0.12, W - cw * 0.36, ty + cw * 0.42); }
      ctx.stroke();
      var tx = side < 0 ? cw * 0.36 : W - cw * 0.36;
      ctx.fillStyle = "#f6d477";
      ctx.beginPath(); ctx.moveTo(tx - cw * 0.07, ty + cw * 0.42); ctx.lineTo(tx + cw * 0.07, ty + cw * 0.42); ctx.lineTo(tx + cw * 0.04, ty + cw * 0.72); ctx.lineTo(tx - cw * 0.04, ty + cw * 0.72); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    function drawValance() {
      var vh = Math.max(26, Math.min(46, H * (portrait() ? 0.05 : 0.09)));
      var g = ctx.createLinearGradient(0, 0, 0, vh);
      g.addColorStop(0, "#7a1230"); g.addColorStop(1, "#a81f3f");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, vh * 0.55);
      var n = Math.max(5, Math.round(W / 70));
      for (var i = n; i > 0; i--) {
        var xa = W * i / n, xb = W * (i - 1) / n;
        ctx.quadraticCurveTo((xa + xb) / 2, vh * 1.35, xb, vh * 0.55);
      }
      ctx.closePath(); ctx.fill();
      // gold trim along scallops
      ctx.strokeStyle = "#f0c65a"; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(W, vh * 0.55);
      for (var j = n; j > 0; j--) {
        var ya = W * j / n, yb = W * (j - 1) / n;
        ctx.quadraticCurveTo((ya + yb) / 2, vh * 1.35, yb, vh * 0.55);
      }
      ctx.stroke();
      // gold tassels at scallop bottoms
      ctx.fillStyle = "#f6d477";
      for (var k = 0; k < n; k++) {
        var tx = W * (k + 0.5) / n;
        ctx.beginPath(); ctx.moveTo(tx - 3, vh * 0.95); ctx.lineTo(tx + 3, vh * 0.95); ctx.lineTo(tx + 2, vh * 1.22); ctx.lineTo(tx - 2, vh * 1.22); ctx.closePath(); ctx.fill();
      }
    }

    function drawBackground(beatPhase) {
      var st = stageTop();
      // Night-blue ballet backdrop with a soft moonlit glow
      var sky = ctx.createLinearGradient(0, 0, 0, st);
      sky.addColorStop(0, "#1a1448");
      sky.addColorStop(0.45, "#2c2a78");
      sky.addColorStop(0.8, "#4a3f9c");
      sky.addColorStop(1, "#6a5ab8");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      var mg = ctx.createRadialGradient(W * 0.5, st * 0.55, 10, W * 0.5, st * 0.55, Math.max(W, st) * 0.7);
      mg.addColorStop(0, "rgba(190, 200, 255, 0.22)");
      mg.addColorStop(1, "rgba(190, 200, 255, 0)");
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, st);

      // Twinkling stars
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = 0.45 + 0.55 * Math.abs(Math.sin(time * s.sp + s.ph));
        ctx.fillStyle = "rgba(255, 246, 210, " + (tw * 0.9).toFixed(2) + ")";
        if (s.big) { star4(ctx, s.x * W, s.y * st, s.r * 2.2, time * 0.3 + s.ph); ctx.fill(); }
        else { ctx.beginPath(); ctx.arc(s.x * W, s.y * st, s.r, 0, TAU); ctx.fill(); }
      }

      // Crescent moon upper area (portrait: right of centre; landscape: far right)
      var mx = W * (portrait() ? 0.86 : 0.93), my = H * (portrait() ? 0.15 : 0.2);
      var mr = Math.max(12, Math.min(24, Math.min(W, H) * 0.04));
      if (portrait() || true) {
        var mgl = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 3);
        mgl.addColorStop(0, "rgba(255, 244, 200, 0.45)"); mgl.addColorStop(1, "rgba(255, 244, 200, 0)");
        ctx.fillStyle = mgl; ctx.beginPath(); ctx.arc(mx, my, mr * 3, 0, TAU); ctx.fill();
        ctx.fillStyle = "#fff3c4";
        ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
        ctx.fillStyle = "#2c2a78";
        ctx.beginPath(); ctx.arc(mx - mr * 0.42, my - mr * 0.18, mr * 0.86, 0, TAU); ctx.fill();
      }

      // Snowy palace silhouette (Sugar Plum kingdom) along the back of the stage
      ctx.fillStyle = "rgba(214, 206, 255, 0.28)";
      var py = st;
      ctx.beginPath();
      ctx.moveTo(0, py);
      var towers = portrait() ? [[0.08, 0.16], [0.2, 0.1], [0.36, 0.2], [0.64, 0.2], [0.8, 0.1], [0.92, 0.16]] : [[0.06, 0.16], [0.16, 0.1], [0.27, 0.2], [0.73, 0.2], [0.84, 0.1], [0.94, 0.16]];
      towers.forEach(function (tw2) {
        var tx = W * tw2[0], th = H * tw2[1] * (portrait() ? 1 : 0.8), tw = W * 0.035;
        ctx.lineTo(tx - tw, py);
        ctx.lineTo(tx - tw, py - th * 0.7);
        ctx.lineTo(tx, py - th);
        ctx.lineTo(tx + tw, py - th * 0.7);
        ctx.lineTo(tx + tw, py);
      });
      ctx.lineTo(W, py); ctx.closePath(); ctx.fill();

      // Falling snow + magic dust
      for (var f = 0; f < flakes.length; f++) {
        var fk = flakes[f];
        var fy = ((fk.y + time * fk.sp) % 1.05) * st;
        var fx = fk.x * W + Math.sin(time * 0.8 + fk.ph) * 12;
        if (fk.dust) {
          var da = 0.4 + 0.6 * Math.abs(Math.sin(time * 2 + fk.ph));
          ctx.fillStyle = "rgba(255, 226, 140, " + (da * 0.9).toFixed(2) + ")";
          star4(ctx, fx, fy, fk.r * 1.6, time + fk.ph); ctx.fill();
        } else {
          drawSnowflakeDot(fx, fy, fk.r, 0.75);
        }
      }

      // Stage floor: polished wood with perspective lines
      var fg2 = ctx.createLinearGradient(0, st, 0, H);
      fg2.addColorStop(0, "#b5773f");
      fg2.addColorStop(0.35, "#9a5f30");
      fg2.addColorStop(1, "#5e351a");
      ctx.fillStyle = fg2;
      ctx.fillRect(0, st, W, H - st);
      ctx.strokeStyle = "rgba(60, 28, 10, 0.28)"; ctx.lineWidth = 1.2;
      for (var p = -6; p <= 6; p++) {
        ctx.beginPath(); ctx.moveTo(W * 0.5 + p * W * 0.05, st); ctx.lineTo(W * 0.5 + p * W * 0.2, H); ctx.stroke();
      }
      for (var q = 1; q < 6; q++) {
        var qy = st + (H - st) * Math.pow(q / 6, 1.5);
        ctx.beginPath(); ctx.moveTo(0, qy); ctx.lineTo(W, qy); ctx.stroke();
      }
      // sheen
      var sh = ctx.createLinearGradient(0, st, 0, st + (H - st) * 0.4);
      sh.addColorStop(0, "rgba(255, 226, 170, 0.28)"); sh.addColorStop(1, "rgba(255, 226, 170, 0)");
      ctx.fillStyle = sh; ctx.fillRect(0, st, W, (H - st) * 0.4);
      // gold stage lip
      ctx.fillStyle = "#f0c65a"; ctx.fillRect(0, st - 3, W, 4);
      ctx.fillStyle = "#9c6d14"; ctx.fillRect(0, st + 1, W, 1.5);

      // Curtains and valance
      var cw = Math.max(26, Math.min(70, W * (portrait() ? 0.11 : 0.07)));
      drawCurtainSide(-1, cw);
      drawCurtainSide(1, cw);
      drawValance();

      // Golden footlights along the front edge
      var flY = H - Math.max(8, H * 0.012);
      var nF = portrait() ? 7 : 11;
      for (var fi = 0; fi < nF; fi++) {
        var fxp = W * (fi + 0.5) / nF;
        var flick = 0.75 + 0.25 * Math.sin(time * 5 + fi * 1.7);
        var rr = Math.max(6, Math.min(11, W * 0.018));
        var lgl = ctx.createRadialGradient(fxp, flY, 1, fxp, flY, rr * 4.2);
        lgl.addColorStop(0, "rgba(255, 226, 130, " + (0.75 * flick).toFixed(2) + ")");
        lgl.addColorStop(1, "rgba(255, 200, 90, 0)");
        ctx.fillStyle = lgl; ctx.beginPath(); ctx.arc(fxp, flY, rr * 4.2, 0, TAU); ctx.fill();
        ctx.fillStyle = "#3a1c10";
        ctx.beginPath(); ctx.arc(fxp, flY, rr * 1.25, Math.PI, TAU); ctx.fill();
        ctx.fillStyle = "#ffe59a";
        ctx.beginPath(); ctx.arc(fxp, flY - rr * 0.2, rr * 0.7, 0, TAU); ctx.fill();
      }
    }
    function drawGarland(beatBob) {
      var s = curSong();
      var ks = kiteSize();
      // Silver garland line that the snowflakes hang on
      ctx.save();
      ctx.strokeStyle = "rgba(255, 236, 180, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var x = 0; x <= W; x += 12) {
        var y = breezeY(x);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      var activeIdx = mode === "parade" ? Math.max(0, paradeStep - 1) : stepIdx - 1;
      var nextIdx = mode === "parade" ? paradeStep : stepIdx;
      // little gold beads between snowflakes
      for (var i = 0; i < s.steps.length; i++) {
        var kxx = kiteScreenX(i);
        if (kxx < -90 || kxx > W + 90) continue;
        var st = s.steps[i];
        var isNext = i === nextIdx;
        var isDone = i < nextIdx;
        if (st.rest) continue;
        var fy = kiteY(i, st.d);
        // thread from garland down to snowflake
        ctx.strokeStyle = "rgba(255, 236, 180, 0.6)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(kxx, breezeY(kxx)); ctx.lineTo(kxx, fy - ks * 1.2); ctx.stroke();
        drawSnowflake(ctx, kxx, fy + (isNext ? -beatBob * 3 : 0), ks * (isNext ? 1.15 : 1), st.d, time, i * 0.8, isNext, isDone, kitePulses[i] || 0);
      }

      // Golden ballet arch at the end of the song
      var stX = kiteScreenX(s.steps.length + 0.4);
      if (stX > -140 && stX < W + 160) {
        drawArch(ctx, stX, breezeY(stX) + ks * 2.6, Math.max(56, Math.min(88, W * 0.15)));
      }
    }

    function layoutChars() {
      var P = portrait();
      var R = P ? Math.max(54, Math.min(86, Math.min(W * 0.2, H * 0.1))) : Math.max(38, Math.min(54, H * 0.13));
      var floor = H * (P ? 0.93 : 0.9);
      var L = {};
      L.R = R;
      if (P) {
        L.px = W * 0.5; L.py = floor - R * 1.6;
        L.ns = R * 1.25; L.nx = W * 0.17; L.ny = floor - L.ns * 0.95;
        L.bs = R * 1.3; L.bx = W * 0.84; L.by = floor - L.bs * 0.9;
      } else {
        L.px = W * 0.5; L.py = floor - R * 1.45;
        L.ns = R * 1.25; L.nx = W * 0.27; L.ny = floor - L.ns * 0.95;
        L.bs = R * 1.3; L.bx = W * 0.73; L.by = floor - L.bs * 0.9;
      }
      L.floor = floor;
      return L;
    }

    function drawPerformers(beatBob) {
      var ch = CHORDS[activeChord] || CHORDS.C;
      var L = layoutChars();
      var R = L.R;
      var dancing = mode === "parade";
      var happyN = Math.max(foxHappy, dancing ? 0.7 : 0);
      // shadows
      ctx.fillStyle = "rgba(30, 8, 16, 0.3)";
      ctx.beginPath(); ctx.ellipse(L.nx, L.floor + 2, L.ns * 0.42, L.ns * 0.08, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(L.bx, L.floor + 2, L.bs * 0.45, L.bs * 0.08, 0, 0, TAU); ctx.fill();

      drawNutcracker(ctx, L.nx, L.ny, L.ns, time, happyN, dancing ? 1 : windBoost * 0.5);
      drawBallerina(ctx, L.bx, L.by, L.bs, time, Math.max(foxHappy, dancing ? 0.8 : 0), dancing ? 1 : 0);
      drawMusicBox(ctx, L.px, L.py - beatBob * 2, R, ch.degs, pinAngle, chordGlow, time);

      pinwheelBox = [];
      pinwheelBox.hub = { x: L.px, y: L.py, R: R * 1.2 };
      pinwheelBox.fox = { x: L.nx - L.ns * 0.55, y: L.ny - L.ns * 1.6, w: L.ns * 1.1, h: L.ns * 2.6 };
      pinwheelBox.ballerina = { x: L.bx - L.bs * 0.65, y: L.by - L.bs * 0.8, w: L.bs * 1.3, h: L.bs * 1.8 };
    }

    function drawHUD() {
      var s = curSong();
      // Top-right golden playbill (song switcher), safe from top-left exit button
      var pad = 12;
      var sh = 40;
      var sw = Math.min(214, Math.max(150, W * 0.47));
      var sx = W - sw - pad;
      var sy = portrait() ? 30 : 16;
      signBox = { x: sx, y: sy, w: sw, h: sh };

      ctx.save();
      ctx.fillStyle = "#7a1230";
      ctx.strokeStyle = "#f6d477";
      ctx.lineWidth = 2.2;
      rrect(ctx, sx, sy, sw, sh, 20);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(255, 240, 190, 0.55)"; ctx.lineWidth = 1;
      rrect(ctx, sx + 4, sy + 4, sw - 8, sh - 8, 16); ctx.stroke();

      ctx.font = "800 14px " + FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff4d6";
      var label = (mode === "parade" ? "★ " : "♪ ") + s.title + " ▸";
      ctx.fillText(label, sx + sw * 0.5, sy + sh * 0.5 + 1, sw - 22);
      ctx.restore();

      // Big round gold Play / Stop button right beside the song playbill (jj: play each song through)
      var pd = portrait() ? 54 : 48;
      var px = sx - pd - (portrait() ? 8 : 10);
      var pyb = sy + (sh - pd) * 0.5;
      playBox = { x: px, y: pyb, w: pd, h: pd };
      var isAuto = mode === "auto";
      ctx.save();
      var pcx = px + pd / 2, pcy = pyb + pd / 2;
      var pgl = ctx.createRadialGradient(pcx, pcy, pd * 0.3, pcx, pcy, pd * 0.85);
      pgl.addColorStop(0, isAuto ? "rgba(255, 120, 150, 0.55)" : "rgba(255, 226, 140, 0.6)");
      pgl.addColorStop(1, "rgba(255, 226, 140, 0)");
      ctx.fillStyle = pgl; ctx.beginPath(); ctx.arc(pcx, pcy, pd * 0.85, 0, TAU); ctx.fill();
      var pg = ctx.createRadialGradient(pcx - pd * 0.15, pcy - pd * 0.2, pd * 0.05, pcx, pcy, pd * 0.5);
      if (isAuto) { pg.addColorStop(0, "#ff8aa6"); pg.addColorStop(1, "#c8263a"); }
      else { pg.addColorStop(0, "#fff0b0"); pg.addColorStop(1, "#e0a832"); }
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(pcx, pcy, pd * 0.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = "#fff6dc"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = "#8a5a12"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(pcx, pcy, pd * 0.5 + 1.5, 0, TAU); ctx.stroke();
      if (isAuto) {
        ctx.fillStyle = "#fff8ec";
        rrect(ctx, pcx - pd * 0.17, pcy - pd * 0.17, pd * 0.34, pd * 0.34, pd * 0.06); ctx.fill();
      } else {
        ctx.fillStyle = "#6e1230";
        ctx.beginPath();
        ctx.moveTo(pcx - pd * 0.13, pcy - pd * 0.21);
        ctx.lineTo(pcx + pd * 0.22, pcy);
        ctx.lineTo(pcx - pd * 0.13, pcy + pd * 0.21);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Chord badge
      var ch = CHORDS[activeChord] || CHORDS.C;
      var bw = Math.min(186, Math.max(138, W * 0.36));
      var bh = 34;
      var bx, by;
      if (W > H) {
        bx = Math.max(76, Math.min(sx - bw - 14, (W - bw) * 0.5));
        by = 19;
      } else {
        bx = (W - bw) * 0.5;
        by = 96;
      }
      ctx.save();
      ctx.fillStyle = "rgba(60, 16, 60, 0.82)";
      ctx.strokeStyle = chordGlow > 0.2 ? "#ffe885" : "rgba(246, 212, 119, 0.8)";
      ctx.lineWidth = chordGlow > 0.2 ? 2.5 : 1.5;
      rrect(ctx, bx, by, bw, bh, 17);
      ctx.fill(); ctx.stroke();
      ctx.font = "800 14px " + FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff6e0";
      ctx.fillText("♫ " + ch.label, bx + bw * 0.5, by + bh * 0.5 + 1);
      ctx.restore();

      // Bottom progress dots
      var total = s.steps.length;
      var progY = H - 8;
      var maxW = Math.min(W - 40, 380);
      var startX = (W - maxW) * 0.5;
      var gap = total > 1 ? maxW / (total - 1) : 0;
      var cur = mode === "parade" ? paradeStep : stepIdx;
      for (var i = 0; i < total; i++) {
        var dx = startX + i * gap;
        var done = i < cur;
        var isCur = i === cur;
        ctx.fillStyle = done ? LIGHT[stepDeg(s, i)] : (isCur ? "#fff7d6" : "rgba(255, 230, 180, 0.35)");
        ctx.beginPath();
        ctx.arc(dx, progY, isCur ? 4.5 : 2.8, 0, TAU);
        ctx.fill();
      }
    }

    function drawParticles(dt) {
      // Chord bubbles rising from the Harmony Pinwheel
      for (var i = puffs.length - 1; i >= 0; i--) {
        var p = puffs[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += 14 * dt;
        p.life -= dt * 0.78;
        if (p.life <= 0) { puffs.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        if (p.deg >= 0) {
          ctx.fillStyle = "rgba(255, 252, 240, 0.88)";
          ctx.strokeStyle = COL[p.deg];
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.font = "900 " + Math.round(p.r * 0.95) + "px " + FONT;
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillStyle = DARK[p.deg];
          ctx.fillText(DEGREES[p.deg], p.x, p.y + 1);
        } else {
          ctx.fillStyle = "rgba(255, 249, 232, 0.85)";
          ctx.strokeStyle = "#e09f24";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); ctx.stroke();
          if (p.label) {
            ctx.font = "800 " + Math.round(p.r * 0.65) + "px " + FONT;
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillStyle = "#6e3b18";
            ctx.fillText(p.label, p.x, p.y + 1);
          }
        }
        ctx.restore();
      }
      // Sparkles
      for (var j = sparkles.length - 1; j >= 0; j--) {
        var sp = sparkles[j];
        sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 120 * dt;
        sp.life -= dt * 1.4;
        if (sp.life <= 0) { sparkles.splice(j, 1); continue; }
        ctx.save();
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.col;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // Confetti
      for (var k = confetti.length - 1; k >= 0; k--) {
        var cf = confetti[k];
        cf.x += cf.vx * dt; cf.y += cf.vy * dt; cf.vy += 260 * dt; cf.rot += cf.vrot * dt;
        cf.life -= dt * 0.55;
        if (cf.life <= 0) { confetti.splice(k, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, cf.life * 1.4);
        ctx.translate(cf.x, cf.y); ctx.rotate(cf.rot);
        ctx.fillStyle = cf.col;
        ctx.fillRect(-cf.sz * 0.5, -cf.sz * 0.3, cf.sz, cf.sz * 0.6);
        ctx.restore();
      }
    }

    function tick(ts) {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      time += dt;

      // Sync subtle bounce to the shared 96 BPM beat
      var beatPhase = (time * 96 / 60) % 1;
      var ck = opts.clock ? opts.clock() : null;
      if (ck) {
        beatPhase = (((ck.now - ck.t0) / (ck.step * 2)) % 1 + 1) % 1;
      }
      var beatBob = Math.pow(Math.max(0, 1 - beatPhase * 2.2), 2);

      updateParade();

      // Smooth scrolling & spring decay
      scrollPos += (scrollTarget - scrollPos) * Math.min(1, dt * 7.5);
      windBoost = Math.max(0, windBoost - dt * 2.4);
      pinAngle += dt * (1.2 + windBoost * 5.2 + (mode === "parade" ? 2.4 : 0));
      foxHappy = Math.max(0, foxHappy - dt * 2.0);
      chordGlow = Math.max(0, chordGlow - dt * 1.4);
      for (var i = 0; i < 4; i++) bladeGlows[i] = Math.max(0, bladeGlows[i] - dt * 1.5);
      for (var b = 0; b < kiteSways.length; b++) {
        if (kiteSways[b]) {
          kiteSways[b] = Math.sin(time * 16 + b) * Math.abs(kiteSways[b]) * Math.pow(0.08, dt);
          if (Math.abs(kiteSways[b]) < 0.01) kiteSways[b] = 0;
        }
        if (kitePulses[b]) kitePulses[b] = Math.max(0, kitePulses[b] - dt * 2.2);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBackground(beatPhase);
      drawGarland(beatBob);
      drawPerformers(beatBob);
      drawParticles(dt);
      drawHUD();
    }

    function start() {
      resize();
      if (running) return;
      running = true;
      lastTs = 0;
      raf = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }

    function state() {
      var s = curSong();
      return {
        songId: s.id,
        songTitle: s.title,
        stepIdx: stepIdx,
        totalSteps: s.steps.length,
        activeChord: activeChord,
        mode: mode,
        autoPlaying: mode === "auto",
        autoPlays: autoPlays,
        playButton: { x: Math.round(playBox.x), y: Math.round(playBox.y), w: Math.round(playBox.w), h: Math.round(playBox.h) },
        taps: taps,
        chordsPlayed: chordsPlayed,
        songsFinished: songsFinished
      };
    }

    return {
      start: start, stop: stop, reset: reset, resize: resize, down: down,
      advance: advanceMelody,
      nextSong: function () { if (mode === "auto") haltSound(); resetSong(songIdx + 1); },
      bloom: function () { bloomChord(activeChord, null); },
      togglePlay: toggleAuto,
      state: state
    };
  }

  /* ---------- Mode-picker card preview canvas ---------- */
  function preview(canvas) {
    if (!canvas) return;
    var r = canvas.getBoundingClientRect();
    var W = Math.max(120, r.width || 240), H = Math.max(60, r.height || 84);
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    var c = canvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#1a1448"); sky.addColorStop(1, "#5a4aa8");
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    c.fillStyle = "#9a5f30"; c.fillRect(0, H * 0.76, W, H * 0.24);
    c.fillStyle = "#f0c65a"; c.fillRect(0, H * 0.75, W, 2);
    c.fillStyle = "#a81f3f";
    c.fillRect(0, 0, W * 0.08, H); c.fillRect(W * 0.92, 0, W * 0.08, H);
    c.fillStyle = "#8e1a38"; c.fillRect(0, 0, W, H * 0.1);
    var ks = H * 0.12;
    drawSnowflake(c, W * 0.2, H * 0.36, ks, 0, 0.3, 0, false, false, 0);
    drawSnowflake(c, W * 0.37, H * 0.27, ks, 2, 0.3, 1, false, false, 0);
    drawSnowflake(c, W * 0.54, H * 0.36, ks, 4, 0.3, 2, true, false, 0);
    drawNutcracker(c, W * 0.72, H * 0.62, H * 0.3, 0.3, 0.6, 0);
    drawMusicBox(c, W * 0.87, H * 0.62, H * 0.17, [0, 2, 4], 0.4, 0.5, 0);
  }

  window.NutcrackerBallet = { create: create, preview: preview, SONGS: SONGS, CHORDS: CHORDS };
})();

# Ladoo Factory

Place-value game: ten ones make one ten. Open `index.html` in a browser — no build step, no server required.

## Structure

    index.html        markup: screens, panels, the packing box, narrator banner
    css/game.css      fonts, resets, keyframes (element layout is inline in index.html)
    js/game.js        game logic — levels, drag-and-drop, transformation sequence, audio, narrator script
    js/support.js     rendering runtime (do not edit)
    assets/           art
      bg.png          factory table background
      cover.jpg       title screen
      startbtn.png    START button
      ladoo.png       one loose ladoo = 1 one
      box.png         closed sweet box = 1 ten
      tray.png        source tray of loose ones
      plate.png       TENS MADE shelf
      narrator.png    narrator banner template

## Where to change things

| Change | Where |
| --- | --- |
| Level list, targets, recap text | `LEVELS` at the top of `js/game.js` |
| Narrator lines (English) | the `say(...)` calls in `js/game.js` |
| Narrator lines (Hindi) | the `HI` map in `js/game.js` |
| Board geometry (tray, box, plate, shelves) | the geometry constants at the top of `js/game.js` |
| Transformation timing | `tenSequence()` in `js/game.js` |
| Sound design | `sfx()` / `tone()` / `noise()` in `js/game.js` |

## Options

Set on the root element as props: `language` (English | Hindi), `voiceOn`, `captions`, `tutorial`, `showCounter`, `soundOn`, `dropAssist`.

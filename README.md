# tapexd

A realistic cassette deck in your browser. The door swings open, the reels turn,
the needles follow the sound, and you can record your own voice on a blank tape.

![A silver cassette deck with walnut sides, playing a tape called Desert Evening. The needles of its two meters are up, and two blank tapes wait on a shelf below.](docs/screenshot.png)

## Run it

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 and press Play.

## Try it

1. Press Play to hear Desert Evening, a sample made for this project.
2. Drag the Echo knob up while it plays.
3. Press Eject, then click the cassette to lift it out.
4. Click Blank Tape A, press Record and say something.
5. Press Rewind, wait for the counter to reach 0, then press Play.

A blank tape holds 5 minutes. Nothing is saved or uploaded: recordings and the
songs you add are gone once you close the page.

## Controls

| To do this                   | Use                                           |
| ---------------------------- | --------------------------------------------- |
| Change the tape              | Click one on the shelf                        |
| Play your own music          | Add your own songs                            |
| Take the tape out            | Press Eject, then click the cassette          |
| Record your voice            | Put in a blank tape and press Record          |
| Set the record level first   | Press Pause, then Record, then Pause to start |
| Keep hum out of a recording  | Turn Low cut on before you record             |
| Come back to a spot          | Reset the counter there, turn Memory stop on  |
| Turn a knob                  | Drag it up or down, scroll, or use arrow keys |
| Put a knob back where it was | Double-click it                               |
| Shape the sound              | Bass, Treble, Warmth and Tape type            |
| Put the sound in a hall      | Echo                                          |
| Play a tape again            | Repeat on One                                 |
| Play every tape in turn      | Repeat on All. It skips empty tapes           |
| Hear the tape hiss           | Turn Noise reduction off                      |

Built with [Solid](https://solidjs.com) and [ui-sdk](https://ui-sdk.dev).

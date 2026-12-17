# Drawing Shikake FM

The station pairs Dragon Ball characters (*Goku, Vegeta, Gohan, Piccolo, Future Trunks, and Lord Beerus*) with tactile paper-cut mechanics. The useful constraint is that the user can tell what powered up or changed even with the volume off.

![Twelve controls in motion](../../site/gallery/title.jpg)

## Cut two prints

Every base sheet is paired with its transformed sheet (Super Saiyan, Gohan Beast, Orange Piccolo, or battle-glove state) while keeping the exact eye line and head angle. Compare the [base fighters](../../site/assets/voices.webp) and the [powered-up fighters](../../site/assets/masks.webp). In [Close Up](../../src/engine/studio.js), the portrait at either edge matches the fighter arriving in the middle.

The base art and transformed bust grid were generated with AI assistance, and the sprite sheets in [assets](../../site/assets/) were post-processed in Python to match exact grid registration and alpha transparency.

## Give the paper a path

The red strip in [the first six controls](../../src/engine/elements.js) follows one fold at a time. Splitting the strip across two layers lets it pass behind a head and return in front. Paper Jam takes that idea literally. Five clips of the same ticket move past the rollers at different rates. The crank reads the same motion backwards.

## Put the sound on the gesture

[The cue generator](../../src/tools/synthesize.py) builds the beat and all 24 sound effects purely from oscillators and seeded noise. The record deck synthesizes its own layers and [reads the buffers](../../src/engine/platter.js) in either direction. In the queue the claw lifts, clicks into a slot and drops with a kick. The rating uses one pitched hit per star. The live controls make no audio service requests. The microphone records a local preview only.

## Pack one file

[The build](../../src/tools/build.mjs) selects the code, pictures, fonts and sounds each control needs. It writes a classic script with the license notices inside. The gallery loads those exact files. [The test](../../src/tools/test.mjs) checks a value change on each host, then opens each demo separately at 320 pixels wide.

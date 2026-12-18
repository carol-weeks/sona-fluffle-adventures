# Sona Fluffle Adventures

Raise your own Fluffle, a round, fluffy, big-eyed pet from Bloomvale, a world of
wildflower meadows. Feed it, play with it, teach it, dress it, and watch it grow,
like the pocket virtual pets of the 1990s, with a story to follow. For blind and
sighted players.

Every screen and story page is read aloud with its numbered choices, every
choice is a button, and nothing is timed. Fluffles and Bloomvale are original
characters and places.

## Your Fluffle

- Choose a name, a girl or a boy, and one of six kinds: Daisy, Bluebell, Poppy,
  Lavender, Sunflower or Clover. Each kind has its own look, favorite food,
  favorite game, and a house of its own (Daisy Cottage, Bluebell Burrow, Poppy
  Treehouse, Lavender Windmill, Sunflower Farmhouse, Clover Mushroom House).
- Start with a baby and raise it into a child, a teen and an adult, or start
  with a grown-up.
- Choose whether your Fluffle travels the world or stays in Bloomvale. You can
  change it later.
- Each player can raise up to 6 Fluffles.

## Taking care

- Watch five things: full, happy, clean, energy and health. Your Fluffle
  chirps, yawns, rumbles and sneezes to tell you what it needs.
- Feed it (15 foods, with treats for sometimes), cuddle and tickle it, give it
  baths, brush its teeth, take naps, and do a bedtime routine with a story and
  prayers.
- Each day has a morning, midday, afternoon and evening, with weather and
  seasons. Come back after a while and your Fluffle missed you.

## Teaching and growing

- Talk: Fluffles speak Fluffle speak. Teach 20 words and your Fluffle starts
  saying them in English too.
- Little Sprouts Nursery, Bloomvale School, and Meadow Chapel (Bible stories,
  the choir, prayers, and a Sunday service).
- Classes: Grandma Bramble's dressing class (learn to dress yourself: what goes
  on first, buttons, zippers, shoelaces, dressing for the weather), healthy
  habits, manners, cooking, music, garden club and safety.
- 67 lessons in all, each with a question.

## Clothes, house, work and travel

- A wardrobe with 34 pieces of clothing. Dress for the weather, or ask your
  Fluffle to dress itself once it has learned how.
- Buy 12 pieces of furniture for your house: a bookshelf to read together, a
  piano, a garden with free vegetables, a stove, a mirror to practice dressing,
  a tea set and more.
- Grown-ups pick one of 7 jobs (baker, mail carrier, beekeeper, librarian,
  nurse helper, teacher's helper, designer) and can be promoted. Younger
  Fluffles earn coins with chores.
- Explore 6 places in Bloomvale, or fly the Bloomvale Balloon to 10 real places
  in the world, with facts and souvenirs.

## Meadow Town: collect and battle

Meadow Town plays like voice pet games such as Gacha Pets, with original
buddies and places:

- The Hatchery: hatch Bloom Eggs into 25 Meadow Buddies, common, uncommon,
  rare, legendary or mythic. A mythic is promised within 40 eggs.
- Your Fluffle leads a team of up to 3 buddies. Battles play by themselves:
  you hear the result, and can hear the whole battle move by move. Bloom beats
  water, water beats sun, sun beats wind, and wind beats bloom.
- The Endless Root Tunnels go down floor by floor, with a boss every 5 floors.
- The Clover Arena has 10 rival trainers to beat, one match a day.
- The Dewdrop Spa heals the team. Buddy Daycare grows buddies overnight.
- Lily Pond Docks: listen for a tug and reel in fish, or the rare Goldfin Koi.
- Grow vegetables on the farm and cook buddy treats. Give buddies treats,
  elixirs and charms, and evolve six of them at level 10.
- Eggs only come from playing: a free egg every day, the tunnels, the arena,
  the daycare and fishing. Nothing costs real money.

## Mini games

- Hide and seek: listen in stereo for where Pip giggles, left, middle or right.
- Echo song: sing back 3 notes.
- Catch butterflies: is the flutter high or low?
- Count the chimes, and play ball.

## The story: The Fading Meadow

The Heartbloom in the middle of the meadow has lost its seven Color Petals, and
Bloomvale is losing its colors. Nine chapters open as your Fluffle is loved,
learns, goes to church, learns to dress itself, helps, explores and grows up.

## Sound and music

Every sound and the 14 upbeat original tunes are made by the game itself, in
24-bit, 48,000 Hz stereo. The speech, sound and story reading come from Thunder
Ridge Heroes and Sona Finance. People have their own voices: Grandma Bramble,
Miss Hazel, Pastor Robin, Chef Bun, Pip the bee, Doctor Hoppins and Mayor Mole.

## Keys

Tab and the arrow keys move; Enter or Space chooses; 1 to 9 choose a numbered
button; R repeats the screen; Escape goes back. F1 help, F2 voice, F3 sound
effects, F4 music.

## Sign in and saving

Make a player with your name and an optional password, or play as a guest. The
game saves after every choice.

## Play it

- Install on any Linux:

      curl -fsSL https://raw.githubusercontent.com/sona-groop/sona-fluffle-adventures/main/scripts/build-linux.sh | bash

- With Nix: `nix-build` and run `result/bin/sona-fluffle-adventures`.
- Windows: SonaFluffleAdventures-Setup.exe on the release page.
- Android: SonaFluffleAdventures.apk on the release page.
- iPhone, iPad or any web browser: https://sona-groop.github.io/sona-fluffle-adventures/

## Build and test

- Tests: `node tests/test_fluffle.js` (a careful player raises a baby and a
  grown-up of every kind to the end of the story; a random player presses
  45,000 buttons; sounds are checked to be 24-bit 48 kHz stereo).
- Web test: `electron tests/web_smoke.js` on a hidden display.
- Linux self test: `SONA_FLUFFLE_SELFTEST=1 SONA_FLUFFLE_SILENT=1 sona-fluffle-adventures`
  on a hidden display prints SELFTEST OK.
- Windows: `nix-shell -p curl unzip zip nsis librsvg imagemagick python3 --run windows/build.sh`
- Android: `cd mobile/android && nix-shell sdk.nix --run ./build.sh`

## License

Sona Fluffle Adventures. Copyright (C) 2026 Carol and Josh (jhdrummer3).

Free software under the GNU Affero General Public License, version 3 or later.
See LICENSE.

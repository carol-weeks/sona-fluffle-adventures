// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Fluffle Adventures: the world of Bloomvale, a land of wildflower meadows.
// Copyright (C) 2026 Carol and Josh (jhdrummer3). Every pet, place, person,
// song and story here is original.
// In story text: {name} is your Fluffle's name; {sub} he or she, {obj} him or her,
// {pos} his or her, {self} himself or herself ({Sub} and {Pos} start with a capital).
"use strict";
var GAME_NAME = "Sona Fluffle Adventures";
var PET = "Fluffle";

// People speak with their own voice: pitch -100 deep to 100 high, rate 1 normal.
var PEOPLE = {
  narrator: { name: "The storyteller", pitch: 10, rate: 1 },
  pet: { name: "Your Fluffle", pitch: 85, rate: 1.1 },
  bramble: { name: "Grandma Bramble", pitch: -10, rate: 0.9 },
  hazel: { name: "Miss Hazel", pitch: 25, rate: 1 },
  robin: { name: "Pastor Robin", pitch: -25, rate: 0.95 },
  bun: { name: "Chef Bun", pitch: 40, rate: 1.1 },
  pip: { name: "Pip the bee", pitch: 70, rate: 1.25 },
  hoppins: { name: "Doctor Hoppins", pitch: 0, rate: 1 },
  mole: { name: "Mayor Mole", pitch: -45, rate: 0.95 },
  boss: { name: "Your boss", pitch: -15, rate: 1 }
};

// ---- Six kinds of Fluffle, each with a house of their own ----------------------------------
// color, belly and tuft are red, green, blue from 0 to 1, for the pictures.
var KINDS = {
  daisy: { name: "Daisy Fluffle", color: [0.97, 0.96, 0.92], belly: [1, 0.93, 0.5], tuft: [1, 0.82, 0.1], pitch: 0,
    about: "snowy white fur with a sunny yellow tuft. Cheerful and loves to giggle.",
    house: "Daisy Cottage", houseAbout: "a little white cottage with a straw roof, in the middle of a field of daisies. The door is painted yellow and there is a swing on the porch.",
    food: "honey", fun: "hide" },
  bluebell: { name: "Bluebell Fluffle", color: [0.55, 0.72, 0.98], belly: [0.85, 0.92, 1], tuft: [0.3, 0.4, 0.9], pitch: 10,
    about: "sky blue fur with a deep blue tuft. Gentle, dreamy, and loves music.",
    house: "Bluebell Burrow", houseAbout: "a cozy burrow in a grassy hill, with a round blue door, round windows, and bluebells nodding over the roof.",
    food: "berry", fun: "echo" },
  poppy: { name: "Poppy Fluffle", color: [0.95, 0.35, 0.3], belly: [1, 0.78, 0.7], tuft: [0.2, 0.2, 0.2], pitch: -5,
    about: "bright red fur with a black tuft. Brave, bouncy, and loves adventure.",
    house: "Poppy Treehouse", houseAbout: "a treehouse high in an old oak tree, with a rope ladder, a lookout deck, and red poppies all around the roots.",
    food: "pancake", fun: "butterfly" },
  lavender: { name: "Lavender Fluffle", color: [0.75, 0.6, 0.92], belly: [0.93, 0.87, 1], tuft: [0.5, 0.3, 0.7], pitch: 5,
    about: "soft purple fur with a plum tuft. Calm, thoughtful, and loves books.",
    house: "Lavender Windmill", houseAbout: "a tall windmill whose sails turn slowly in the breeze. Inside are round rooms stacked like a cake, and it smells of lavender.",
    food: "soup", fun: "count" },
  sunflower: { name: "Sunflower Fluffle", color: [1, 0.78, 0.2], belly: [1, 0.92, 0.65], tuft: [0.45, 0.28, 0.1], pitch: -10,
    about: "golden fur with a brown tuft. Sunny, helpful, and loves to cook.",
    house: "Sunflower Farmhouse", houseAbout: "a red farmhouse with a big kitchen, a porch with rocking chairs, and sunflowers taller than the roof.",
    food: "muffin", fun: "ball" },
  clover: { name: "Clover Fluffle", color: [0.45, 0.8, 0.45], belly: [0.82, 0.96, 0.78], tuft: [0.15, 0.5, 0.2], pitch: 15,
    about: "leafy green fur with a dark green tuft. Lucky, curious, and loves gardening.",
    house: "Clover Mushroom House", houseAbout: "a giant spotted mushroom with a door in its stem, a mossy garden, and four-leaf clovers along the path.",
    food: "salad", fun: "hide" }
};
var KIND_IDS = ["daisy", "bluebell", "poppy", "lavender", "sunflower", "clover"];
var STAGES = ["baby", "child", "teen", "adult"];
var SLOTS = ["morning", "midday", "afternoon", "evening"];
var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
var SEASONS = [["spring", ["sunny", "rainy", "windy", "sunny"]], ["summer", ["sunny", "hot", "hot", "rainy"]], ["fall", ["windy", "rainy", "cool", "sunny"]], ["winter", ["cold", "snowy", "cold", "sunny"]]];
var WEATHER = {
  sunny: { say: "sunny and bright", need: [], good: ["sun"] },
  hot: { say: "hot and sunny", need: ["sun"], good: ["sun"], bad: ["warm"] },
  rainy: { say: "rainy", need: ["rain"], good: ["rain"] },
  windy: { say: "windy", need: ["wind"], good: ["wind", "warm"] },
  cool: { say: "cool and cloudy", need: ["wind"], good: ["wind", "warm"] },
  cold: { say: "cold and frosty", need: ["warm"], good: ["warm"], bad: ["sun"] },
  snowy: { say: "snowy", need: ["warm"], good: ["warm"], bad: ["sun"] }
};

// ---- Food: [id, name, price, fullness, happiness, health, tag] -----------------------------
// tag: baby (only for babies), treat (sweet: a little is fine), free (always at home).
var FOODS = [
  ["milk", "a bottle of warm nectar milk", 0, 30, 5, 3, "baby"],
  ["mash", "mashed berries", 1, 25, 8, 3, "baby"],
  ["water", "a cup of cool spring water", 0, 5, 2, 4, "free"],
  ["toast", "honey toast", 3, 25, 8, 2, "honey"],
  ["salad", "a crunchy clover salad", 3, 20, 4, 8, "salad"],
  ["soup", "dandelion soup", 4, 30, 5, 6, "soup"],
  ["muffin", "a sunflower seed muffin", 4, 25, 8, 3, "muffin"],
  ["apple", "apple slices", 2, 15, 5, 6, ""],
  ["carrot", "carrot sticks", 2, 15, 3, 7, ""],
  ["fruit", "a rainbow fruit cup", 5, 25, 9, 7, "berry"],
  ["pancake", "pancakes with syrup", 5, 35, 10, 1, "pancake"],
  ["pie", "a meadow veggie pie", 6, 40, 6, 8, ""],
  ["cocoa", "a mug of warm cocoa", 3, 10, 8, 0, "treat"],
  ["cupcake", "a pink frosted cupcake", 4, 15, 14, -3, "treat"],
  ["candy", "a cloud of cotton candy", 3, 8, 14, -5, "treat"]
];

// ---- Clothes: [id, name, slot, price, tags] --------------------------------------------------
// Slots: hat, top, bottom, shoes, coat, extra. A "whole" outfit (onesie, dress,
// overalls) is worn as top and bottom together. Tags: warm, rain, sun, wind, fancy, school.
var CLOTHES = [
  ["bonnet", "a soft baby bonnet", "hat", 0, "warm"], ["sunhat", "a straw sun hat", "hat", 6, "sun"], ["beanie", "a wool beanie", "hat", 6, "warm"],
  ["rainhat", "a yellow rain hat", "hat", 5, "rain"], ["crown", "a flower crown", "hat", 8, "fancy"], ["cap", "a baseball cap", "hat", 5, "sun"], ["bow", "a big ribbon bow", "hat", 4, "fancy"],
  ["onesie", "a fuzzy onesie", "whole", 0, "warm"], ["tshirt", "a striped T-shirt", "top", 0, "sun"], ["sweater", "a cozy sweater", "top", 9, "warm"],
  ["shirt", "a button-up shirt", "top", 8, "fancy school"], ["hoodie", "a hoodie", "top", 9, "warm wind"], ["dress", "a twirly party dress", "whole", 14, "fancy"],
  ["overalls", "denim overalls", "whole", 10, "school"], ["suit", "a smart little suit", "whole", 16, "fancy"],
  ["pants", "comfy pants", "bottom", 0, "school"], ["shorts", "play shorts", "bottom", 5, "sun"], ["skirt", "a flowery skirt", "bottom", 6, "fancy sun"], ["jeans", "warm jeans", "bottom", 8, "warm school"],
  ["booties", "knitted baby booties", "shoes", 0, "warm"], ["sneakers", "sneakers", "shoes", 0, "school"], ["boots", "rain boots", "shoes", 7, "rain"],
  ["sandals", "sandals", "shoes", 5, "sun"], ["snowboots", "snow boots", "shoes", 9, "warm"], ["shiny", "shiny shoes", "shoes", 9, "fancy"],
  ["jacket", "a light jacket", "coat", 0, "wind"], ["raincoat", "a raincoat", "coat", 8, "rain wind"], ["wintercoat", "a puffy winter coat", "coat", 14, "warm wind"],
  ["scarf", "a long scarf", "extra", 4, "warm"], ["mittens", "mittens", "extra", 4, "warm"], ["sunglasses", "sunglasses", "extra", 5, "sun"],
  ["umbrella", "an umbrella", "extra", 6, "rain"], ["backpack", "a school backpack", "extra", 6, "school"], ["necklace", "a daisy chain necklace", "extra", 5, "fancy"]
];
var SLOT_NAMES = { hat: "hat", top: "top", bottom: "bottoms", shoes: "shoes", coat: "coat", extra: "extra" };
var SLOT_IDS = ["hat", "top", "bottom", "shoes", "coat", "extra"];
// Colors of each piece of clothing in the pictures.
var CLOTH_COLORS = { bonnet: [1, 0.8, 0.9], sunhat: [0.93, 0.8, 0.45], beanie: [0.3, 0.5, 0.85], rainhat: [1, 0.85, 0.1], crown: [1, 0.5, 0.7], cap: [0.9, 0.2, 0.2], bow: [1, 0.4, 0.6],
  onesie: [0.8, 0.9, 1], tshirt: [0.3, 0.7, 0.9], sweater: [0.85, 0.35, 0.35], shirt: [0.95, 0.95, 1], hoodie: [0.45, 0.45, 0.55], dress: [1, 0.55, 0.75], overalls: [0.3, 0.45, 0.75], suit: [0.2, 0.25, 0.4],
  pants: [0.4, 0.5, 0.65], shorts: [0.95, 0.6, 0.2], skirt: [0.95, 0.6, 0.8], jeans: [0.25, 0.35, 0.6], booties: [1, 0.85, 0.9], sneakers: [0.95, 0.95, 0.95], boots: [1, 0.85, 0.1], sandals: [0.7, 0.5, 0.3],
  snowboots: [0.5, 0.3, 0.2], shiny: [0.1, 0.1, 0.1], jacket: [0.4, 0.65, 0.4], raincoat: [1, 0.85, 0.1], wintercoat: [0.6, 0.2, 0.5], scarf: [0.9, 0.2, 0.3], mittens: [0.9, 0.2, 0.3],
  sunglasses: [0.1, 0.1, 0.1], umbrella: [0.3, 0.6, 0.95], backpack: [0.95, 0.5, 0.2], necklace: [1, 1, 0.6] };

// ---- Furniture for your house: [id, name, price, what it adds] ------------------------------
var FURNITURE = [
  ["bed", "a cozy cloud bed", 15, "Sleep gives more energy."],
  ["tub", "a bubble bathtub", 12, "Baths are more fun and get your Fluffle cleaner."],
  ["books", "a bookshelf full of stories", 14, "Read a book together at home, to grow smarter."],
  ["toys", "a toy chest", 10, "Play time makes your Fluffle happier."],
  ["piano", "a little piano", 25, "Play the piano at home."],
  ["garden", "a vegetable garden", 18, "Pick free vegetables to eat."],
  ["stove", "a kitchen stove", 20, "Cook a warm meal at home for 1 coin."],
  ["mirror", "a big wardrobe mirror", 12, "Practice dressing in the mirror."],
  ["tea", "a tea party set", 10, "Have a tea party to practice manners."],
  ["lamp", "a star night light", 6, "Your Fluffle sleeps better without being scared of the dark."],
  ["rug", "a rainbow rug", 8, "A cheerful rug. Your Fluffle feels at home."],
  ["swing", "a garden swing", 12, "Swing outside for fun."]
];

// ---- Words your Fluffle can learn: [English, Fluffle speak] ---------------------------------
var WORDS = [["hello", "loo-bee"], ["friend", "pom-pom"], ["happy", "yay-ba"], ["love", "moo-wah"], ["thank you", "tee-koo"], ["please", "plee-boo"],
  ["flower", "fleeby"], ["sun", "shiny-oo"], ["hungry", "nom-nom"], ["sleepy", "doze-doo"], ["sorry", "soo-ree-bo"], ["yes", "yah-yah"], ["no", "nuh-boo"],
  ["play", "pa-pay"], ["home", "hum-bee"], ["water", "wa-wa-loo"], ["music", "la-la-bee"], ["bee", "bzz-bee"], ["goodnight", "noo-noo-bah"], ["family", "fam-fam-loo"]];

// ---- Lessons at school, church and classes ------------------------------------------------
// {id, place, who, title, teach, q, opts, ans (index of the right answer), skill, min (youngest stage), why}
// skill: smarts, manners, faith, dress or care. place: school, nursery, church, dressing,
// cooking, health, manners, music, garden, safety.
var LESSONS = [
  // Nursery: for babies.
  { id: "n1", place: "nursery", who: "hazel", title: "Clap your hands", teach: "Miss Hazel claps her wings. Clap, clap, clap! Babies learn by copying.", q: "How many claps did Miss Hazel make?", opts: ["Three", "Ten"], ans: 0, skill: "smarts", min: 0, max: 0 },
  { id: "n2", place: "nursery", who: "hazel", title: "Peekaboo", teach: "When something hides, it is still there. Peekaboo! There it is again.", q: "When Miss Hazel hides behind her wings, is she still there?", opts: ["Yes, she is just hiding", "No, she is gone forever"], ans: 0, skill: "smarts", min: 0, max: 0 },
  { id: "n3", place: "nursery", who: "hazel", title: "Gentle hands", teach: "We touch our friends gently, like a soft feather.", q: "How should we touch a friend?", opts: ["Gently", "Very hard"], ans: 0, skill: "manners", min: 0, max: 0 },
  { id: "n4", place: "nursery", who: "hazel", title: "Big and little", teach: "A sunflower is big. A daisy is little.", q: "Which one is big?", opts: ["A sunflower", "A daisy"], ans: 0, skill: "smarts", min: 0, max: 0 },
  { id: "n5", place: "nursery", who: "hazel", title: "Night night", teach: "When the sky gets dark, it is time to rest. Sleep helps babies grow.", q: "What helps babies grow?", opts: ["Sleep", "Staying up all night"], ans: 0, skill: "care", min: 0, max: 0 },
  // School.
  { id: "s1", place: "school", who: "hazel", title: "The letter A", teach: "A is the first letter of the alphabet. Apple starts with A.", q: "Which word starts with the letter A?", opts: ["Apple", "Bee", "Sun"], ans: 0, skill: "smarts", min: 1 },
  { id: "s2", place: "school", who: "hazel", title: "Counting to ten", teach: "We count one, two, three, four, five, six, seven, eight, nine, ten.", q: "What number comes after seven?", opts: ["Eight", "Six", "Ten"], ans: 0, skill: "smarts", min: 1 },
  { id: "s3", place: "school", who: "hazel", title: "Colors of the rainbow", teach: "The rainbow goes red, orange, yellow, green, blue, indigo and violet.", q: "Which color comes right after red in a rainbow?", opts: ["Orange", "Blue", "Green"], ans: 0, skill: "smarts", min: 1 },
  { id: "s4", place: "school", who: "hazel", title: "Shapes", teach: "A triangle has three sides. A square has four sides that are all the same. A circle is round.", q: "How many sides does a triangle have?", opts: ["Three", "Four", "None"], ans: 0, skill: "smarts", min: 1 },
  { id: "s5", place: "school", who: "hazel", title: "How bees help flowers", teach: "Bees carry pollen from flower to flower. That helps flowers make seeds, and new flowers grow.", q: "What do bees carry from flower to flower?", opts: ["Pollen", "Pebbles", "Rain"], ans: 0, skill: "smarts", min: 1 },
  { id: "s6", place: "school", who: "hazel", title: "Adding", teach: "When you put things together, you add. Two flowers and two more flowers make four flowers.", q: "What is three plus two?", opts: ["Five", "Six", "Four"], ans: 0, skill: "smarts", min: 1 },
  { id: "s7", place: "school", who: "hazel", title: "The four seasons", teach: "The year has four seasons: spring, summer, fall and winter. Flowers bloom in spring.", q: "In which season do most flowers bloom?", opts: ["Spring", "Winter", "Fall"], ans: 0, skill: "smarts", min: 1 },
  { id: "s8", place: "school", who: "hazel", title: "What plants need", teach: "Plants need sunlight, water, air, and good soil to grow.", q: "Which of these does a plant need?", opts: ["Sunlight and water", "Candy", "Loud music"], ans: 0, skill: "smarts", min: 1 },
  { id: "s9", place: "school", who: "hazel", title: "Reading a sentence", teach: "A sentence starts with a capital letter and ends with a period, a question mark, or an exclamation mark.", q: "What does a sentence start with?", opts: ["A capital letter", "A period", "A number"], ans: 0, skill: "smarts", min: 1 },
  { id: "s10", place: "school", who: "hazel", title: "Taking away", teach: "When some go away, you subtract. Five butterflies, and two fly off, leaves three.", q: "What is six take away four?", opts: ["Two", "Ten", "Three"], ans: 0, skill: "smarts", min: 1 },
  { id: "s11", place: "school", who: "hazel", title: "The water cycle", teach: "The sun warms water so it rises into the sky as vapor. It cools into clouds, then falls as rain, and the water starts again.", q: "What falls from clouds?", opts: ["Rain", "Sand", "Leaves"], ans: 0, skill: "smarts", min: 2 },
  { id: "s12", place: "school", who: "hazel", title: "Telling time", teach: "A clock has an hour hand and a minute hand. When the long hand points to twelve, it is right on the hour.", q: "Which hand is longer on most clocks?", opts: ["The minute hand", "The hour hand"], ans: 0, skill: "smarts", min: 2 },
  { id: "s13", place: "school", who: "hazel", title: "Multiplying", teach: "Multiplying is quick adding. Three groups of two flowers is three times two, which is six.", q: "What is four times two?", opts: ["Eight", "Six", "Twelve"], ans: 0, skill: "smarts", min: 2 },
  { id: "s14", place: "school", who: "hazel", title: "The planets", teach: "Earth goes around the sun. It takes one whole year to go around once.", q: "How long does Earth take to go around the sun?", opts: ["One year", "One day", "One week"], ans: 0, skill: "smarts", min: 2 },
  { id: "s15", place: "school", who: "hazel", title: "Money and change", teach: "If something costs 3 coins and you pay 5, you get 2 coins back. That is called change.", q: "You pay 10 coins for a 7 coin book. How much change?", opts: ["Three coins", "Seven coins", "Two coins"], ans: 0, skill: "smarts", min: 2 },
  { id: "s16", place: "school", who: "hazel", title: "Writing a letter", teach: "A friendly letter starts with a greeting, like Dear Pip, and ends with a closing, like Your friend, and your name.", q: "How does a friendly letter start?", opts: ["With a greeting", "With your name", "With a picture"], ans: 0, skill: "smarts", min: 2 },
  // Church.
  { id: "c1", place: "church", who: "robin", title: "God made the world", teach: "The Bible tells us that in the beginning God made the heavens and the earth: light, sky, seas, plants, animals and people. And God saw that it was good.", q: "What did God say about everything He made?", opts: ["It was good", "It was boring"], ans: 0, skill: "faith", min: 0 },
  { id: "c2", place: "church", who: "robin", title: "Noah and the rainbow", teach: "Noah trusted God and built a big boat. After the flood, God put a rainbow in the sky as a promise.", q: "What did God put in the sky as a promise?", opts: ["A rainbow", "A kite", "A moon"], ans: 0, skill: "faith", min: 0 },
  { id: "c3", place: "church", who: "robin", title: "Jesus loves the children", teach: "When children came to Jesus, some grown-ups tried to send them away. But Jesus said, let the little children come to me.", q: "What did Jesus do when the children came?", opts: ["He welcomed them", "He sent them away"], ans: 0, skill: "faith", min: 0 },
  { id: "c4", place: "church", who: "robin", title: "David and Goliath", teach: "David was a young shepherd. He was not big, but he trusted God, and he was brave against the giant Goliath.", q: "Why was David brave?", opts: ["He trusted God", "He was the biggest"], ans: 0, skill: "faith", min: 1 },
  { id: "c5", place: "church", who: "robin", title: "The lost sheep", teach: "Jesus told of a shepherd with one hundred sheep. When one was lost, he searched until he found it, and he was full of joy. God cares for every one of us.", q: "How many sheep did the shepherd go looking for?", opts: ["The one that was lost", "None of them"], ans: 0, skill: "faith", min: 1 },
  { id: "c6", place: "church", who: "robin", title: "The good neighbor", teach: "Jesus told of a man hurt by the road. Others walked by, but a Samaritan stopped, cared for him and paid for his rest. Jesus said, go and do the same.", q: "Who was the good neighbor?", opts: ["The one who stopped to help", "The ones who walked by"], ans: 0, skill: "faith", min: 1 },
  { id: "c7", place: "church", who: "robin", title: "Sharing lunch", teach: "A boy shared five small loaves and two fish. Jesus blessed them, and there was enough for thousands of people.", q: "What did the boy share?", opts: ["Five loaves and two fish", "A cake"], ans: 0, skill: "faith", min: 1 },
  { id: "c8", place: "church", who: "robin", title: "Saying thank you to God", teach: "We can pray any time, in our own words. A thank you prayer can be as simple as: thank You, God, for my family, my food and my friends.", q: "When can we pray?", opts: ["Any time", "Only on Tuesdays"], ans: 0, skill: "faith", min: 0 },
  { id: "c9", place: "church", who: "robin", title: "The golden rule", teach: "Jesus taught: do to others what you would want them to do to you.", q: "What is the golden rule?", opts: ["Treat others the way you want to be treated", "Always go first"], ans: 0, skill: "faith", min: 1 },
  { id: "c10", place: "church", who: "robin", title: "Daniel and the lions", teach: "Daniel kept praying to God even when it was not allowed. He was put with the lions, but God kept him safe.", q: "Who kept Daniel safe?", opts: ["God", "A soldier"], ans: 0, skill: "faith", min: 2 },
  { id: "c11", place: "church", who: "robin", title: "Joseph forgives", teach: "Joseph's brothers were mean to him, but years later he forgave them and helped his whole family.", q: "What did Joseph do?", opts: ["He forgave his brothers", "He stayed angry forever"], ans: 0, skill: "faith", min: 2 },
  { id: "c12", place: "church", who: "robin", title: "Love is patient", teach: "The Bible says love is patient and love is kind. It is not proud and it does not keep a list of wrongs.", q: "The Bible says love is patient and love is what?", opts: ["Kind", "Loud", "Bossy"], ans: 0, skill: "faith", min: 2 },
  // Dressing class with Grandma Bramble: learning to dress yourself.
  { id: "d1", place: "dressing", who: "bramble", title: "What goes on first", teach: "We dress from the inside out. First underwear, then a shirt and pants, then socks, then shoes, and last a coat.", q: "What goes on before your shoes?", opts: ["Socks", "A coat", "A hat"], ans: 0, skill: "dress", min: 1 },
  { id: "d2", place: "dressing", who: "bramble", title: "Front and back", teach: "The tag on a shirt usually goes in the back. Pictures on a shirt usually go in the front.", q: "Where does the tag of a shirt usually go?", opts: ["In the back", "In the front", "On your head"], ans: 0, skill: "dress", min: 1 },
  { id: "d3", place: "dressing", who: "bramble", title: "Left shoe, right shoe", teach: "Shoes curve like your feet. If the toes point away from each other, they are on the wrong feet. Swap them!", q: "Your shoe toes point away from each other. What should you do?", opts: ["Swap the shoes", "Keep walking"], ans: 0, skill: "dress", min: 1 },
  { id: "d4", place: "dressing", who: "bramble", title: "Buttons", teach: "Start with the bottom button and its bottom hole, then go up one at a time. Then nothing ends up crooked.", q: "Which button should you start with?", opts: ["The bottom one", "Any one at all"], ans: 0, skill: "dress", min: 1 },
  { id: "d5", place: "dressing", who: "bramble", title: "Zippers", teach: "Push the little pin all the way into the zipper box, hold the bottom, and pull the tab up slowly.", q: "What do you do before you pull a zipper up?", opts: ["Push the pin all the way in", "Pull as hard as you can"], ans: 0, skill: "dress", min: 1 },
  { id: "d6", place: "dressing", who: "bramble", title: "Bunny ears laces", teach: "Make two loops like bunny ears, cross them, tuck one under, and pull tight. Now your laces are tied!", q: "What do the two loops look like?", opts: ["Bunny ears", "Elephant trunks"], ans: 0, skill: "dress", min: 1 },
  { id: "d7", place: "dressing", who: "bramble", title: "Dress for the weather", teach: "When it is cold, wear a warm coat, a hat and mittens. When it rains, wear a raincoat and boots. When it is hot, wear light clothes and a sun hat.", q: "It is raining. What should you wear?", opts: ["A raincoat and boots", "Sandals and sunglasses"], ans: 0, skill: "dress", min: 1 },
  { id: "d8", place: "dressing", who: "bramble", title: "Dressing up for special days", teach: "For church, a wedding or a party, we can wear our nicest clothes, like a dress or a smart shirt and shiny shoes.", q: "Which is good for a special day?", opts: ["Your nicest clothes", "Muddy play clothes"], ans: 0, skill: "dress", min: 1 },
  { id: "d9", place: "dressing", who: "bramble", title: "Putting clothes away", teach: "Clean clothes get folded or hung up. Dirty clothes go in the laundry basket, not on the floor.", q: "Where do dirty clothes go?", opts: ["In the laundry basket", "Under the bed"], ans: 0, skill: "dress", min: 1 },
  // Health and hygiene with Doctor Hoppins.
  { id: "h1", place: "health", who: "hoppins", title: "Washing hands", teach: "Wash with soap and water for as long as it takes to sing Happy Birthday twice. Scrub between your fingers too.", q: "How long should you wash your hands?", opts: ["About twenty seconds", "One second"], ans: 0, skill: "care", min: 1 },
  { id: "h2", place: "health", who: "hoppins", title: "Brushing teeth", teach: "Brush your teeth in the morning and before bed, for two minutes, with a small dab of toothpaste.", q: "How many times a day should you brush?", opts: ["Two times", "Never"], ans: 0, skill: "care", min: 1 },
  { id: "h3", place: "health", who: "hoppins", title: "Healthy plates", teach: "A healthy plate has fruits, vegetables, grains like bread, a protein, and a drink of milk or water. Treats are for sometimes.", q: "Which food is a sometimes food?", opts: ["Cotton candy", "Carrots", "Apples"], ans: 0, skill: "care", min: 1 },
  { id: "h4", place: "health", who: "hoppins", title: "Covering a sneeze", teach: "Sneeze or cough into your elbow, not your hands. That keeps germs off the things you touch.", q: "Where should you sneeze?", opts: ["Into your elbow", "On a friend"], ans: 0, skill: "care", min: 1 },
  { id: "h5", place: "health", who: "hoppins", title: "Sleep and rest", teach: "Growing bodies need lots of sleep. A bedtime at the same time every night helps.", q: "What helps you sleep well?", opts: ["The same bedtime each night", "Playing games all night"], ans: 0, skill: "care", min: 1 },
  // Manners and tea party with Grandma Bramble.
  { id: "m1", place: "manners", who: "bramble", title: "Please and thank you", teach: "We say please when we ask for something, and thank you when we get it.", q: "Pip passes you the honey. What do you say?", opts: ["Thank you", "Give me more"], ans: 0, skill: "manners", min: 1 },
  { id: "m2", place: "manners", who: "bramble", title: "Taking turns", teach: "When we share a swing or a game, we take turns. Everyone gets a go.", q: "Two friends want the same swing. What is fair?", opts: ["Take turns", "Push the other one off"], ans: 0, skill: "manners", min: 1 },
  { id: "m3", place: "manners", who: "bramble", title: "Saying sorry", teach: "If we hurt someone, even by accident, we say sorry and try to make it right.", q: "You bump into a friend by accident. What do you say?", opts: ["I'm sorry, are you okay?", "Nothing"], ans: 0, skill: "manners", min: 1 },
  { id: "m4", place: "manners", who: "bramble", title: "Table manners", teach: "At the table we chew with our mouth closed, use a napkin, and wait until everyone has food before we start.", q: "How should you chew?", opts: ["With your mouth closed", "With your mouth wide open"], ans: 0, skill: "manners", min: 1 },
  { id: "m5", place: "manners", who: "bramble", title: "Listening", teach: "Good listeners look at the one who is talking, wait their turn, and do not interrupt.", q: "Someone is talking to you. What do you do?", opts: ["Listen and wait my turn", "Talk over them"], ans: 0, skill: "manners", min: 1 },
  // Cooking class with Chef Bun.
  { id: "k1", place: "cooking", who: "bun", title: "Wash first", teach: "Before we cook, we wash our hands, and we wash fruits and vegetables too.", q: "What do we do before we cook?", opts: ["Wash our hands", "Lick the spoon"], ans: 0, skill: "care", min: 1 },
  { id: "k2", place: "cooking", who: "bun", title: "Hot stove safety", teach: "The stove and oven get very hot. Only cook with a grown-up, and use oven mitts.", q: "What do we use to hold hot pans?", opts: ["Oven mitts", "Bare paws"], ans: 0, skill: "care", min: 1 },
  { id: "k3", place: "cooking", who: "bun", title: "Measuring", teach: "Recipes use cups and spoons to measure. Two half cups make one whole cup.", q: "How many half cups make one cup?", opts: ["Two", "Five"], ans: 0, skill: "smarts", min: 1 },
  { id: "k4", place: "cooking", who: "bun", title: "Making a sandwich", teach: "Bread first, then the filling, then bread on top. Then cut it in half.", q: "What goes on top of a sandwich?", opts: ["Another slice of bread", "A shoe"], ans: 0, skill: "care", min: 1 },
  // Music class with Pip.
  { id: "u1", place: "music", who: "pip", title: "High and low", teach: "A bird's tweet is a high sound. A drum's boom is a low sound.", q: "Is a big drum high or low?", opts: ["Low", "High"], ans: 0, skill: "smarts", min: 0 },
  { id: "u2", place: "music", who: "pip", title: "Keeping the beat", teach: "The beat is the steady pulse in music, like a heartbeat. Clap along: one, two, three, four.", q: "What is the beat like?", opts: ["A steady heartbeat", "A sudden sneeze"], ans: 0, skill: "smarts", min: 1 },
  { id: "u3", place: "music", who: "pip", title: "Do re mi", teach: "The notes of a scale go do, re, mi, fa, sol, la, ti, and do again.", q: "Which note comes after do?", opts: ["Re", "Fa", "La"], ans: 0, skill: "smarts", min: 1 },
  // Garden club.
  { id: "g1", place: "garden", who: "bramble", title: "Planting a seed", teach: "Dig a little hole, drop in the seed, cover it with soil, and water it. Then wait for the sun to help it sprout.", q: "What do you do after you cover a seed with soil?", opts: ["Water it", "Stomp on it"], ans: 0, skill: "smarts", min: 1 },
  { id: "g2", place: "garden", who: "bramble", title: "Friendly garden bugs", teach: "Ladybugs eat the tiny bugs that hurt plants, and earthworms make the soil rich. They are garden friends.", q: "Which bug is a garden friend?", opts: ["A ladybug", "None of them"], ans: 0, skill: "smarts", min: 1 },
  { id: "g3", place: "garden", who: "bramble", title: "Wildflowers", teach: "Wildflowers grow on their own in meadows. Bees and butterflies love them. Please do not pick too many, so others can enjoy them.", q: "Who loves wildflowers?", opts: ["Bees and butterflies", "Nobody"], ans: 0, skill: "smarts", min: 1 },
  // Safety with Mayor Mole.
  { id: "y1", place: "safety", who: "mole", title: "Crossing the road", teach: "Stop at the curb. Look left, look right, and look left again. Hold a grown-up's hand.", q: "What do you do before you cross?", opts: ["Stop and look both ways", "Run across fast"], ans: 0, skill: "care", min: 1 },
  { id: "y2", place: "safety", who: "mole", title: "Strangers", teach: "If someone you don't know asks you to go with them, say no, get away, and tell a grown-up you trust.", q: "A stranger says come with me. What do you do?", opts: ["Say no and tell a trusted grown-up", "Go with them"], ans: 0, skill: "care", min: 1 },
  { id: "y3", place: "safety", who: "mole", title: "Fire safety", teach: "If your clothes ever catch fire: stop, drop to the ground, and roll. If there is smoke, stay low and get out.", q: "What are the three words for clothes on fire?", opts: ["Stop, drop and roll", "Run, jump and shout"], ans: 0, skill: "care", min: 1 },
  { id: "y4", place: "safety", who: "mole", title: "Your address", teach: "Learn your full name, your address, and a grown-up's phone number, so you can get help if you are ever lost.", q: "What is good to know if you get lost?", opts: ["Your address and a phone number", "Your favorite color"], ans: 0, skill: "care", min: 1 },
  { id: "y5", place: "safety", who: "mole", title: "Water safety", teach: "Only swim when a grown-up is watching, and never run near the pond.", q: "When can you swim?", opts: ["When a grown-up is watching", "Any time alone"], ans: 0, skill: "care", min: 1 }
];
// The places for classes, and who teaches there.
var PLACES = {
  nursery: { name: "Little Sprouts Nursery", who: "hazel", music: "school", sound: "bell_school" },
  school: { name: "Bloomvale School", who: "hazel", music: "school", sound: "bell_school" },
  church: { name: "Meadow Chapel", who: "robin", music: "church", sound: "bell_church" },
  dressing: { name: "Grandma Bramble's dressing class", who: "bramble", music: "school", sound: "rustle" },
  health: { name: "Doctor Hoppins' healthy habits class", who: "hoppins", music: "school", sound: "chime" },
  manners: { name: "the tea party manners class", who: "bramble", music: "school", sound: "clink" },
  cooking: { name: "Chef Bun's cooking class", who: "bun", music: "school", sound: "sizzle" },
  music: { name: "Pip's music and dance class", who: "pip", music: "play", sound: "note_c" },
  garden: { name: "the garden club", who: "bramble", music: "meadow", sound: "rustle" },
  safety: { name: "Mayor Mole's safety class", who: "mole", music: "school", sound: "knock" }
};
var CLASS_IDS = ["dressing", "health", "manners", "cooking", "music", "garden", "safety"];

// ---- Jobs for grown-up Fluffles ------------------------------------------------------------
// tasks: [question, [options], right index]. pay: coins for a shift.
var JOBS = {
  baker: { name: "baker at the Petal Bakery", boss: "Chef Bun", pay: 20, sound: "oven", tasks: [
    ["A customer wants something sweet for breakfast. What do you offer?", ["A honey muffin", "A bag of nails", "A raw potato"], 0],
    ["The recipe needs 2 cups of flour. You have added 1 cup. How many more?", ["1 more cup", "3 more cups", "None"], 0],
    ["The bread smells done. What do you put on before you take it out?", ["Oven mitts", "Sunglasses", "Nothing"], 0],
    ["Which goes in the oven to bake?", ["Cake batter", "Ice cream", "A salad"], 0],
    ["A child has a nut allergy. Which treat is safe?", ["The one with no nuts", "The almond cookie", "Any of them"], 0]] },
  mail: { name: "mail carrier at the Meadow Post Office", boss: "Mayor Mole", pay: 18, sound: "paper", tasks: [
    ["A letter is for house number 12. Which house do you go to?", ["Number 12", "Number 21", "Number 2"], 0],
    ["It is raining. How do you keep the letters dry?", ["Put them in a waterproof bag", "Hold them up to the rain", "Leave them on the grass"], 0],
    ["A dog barks at the gate. What do you do?", ["Stay calm and leave the mail in the box", "Bark back", "Climb over the fence"], 0],
    ["Which letter goes first in alphabet order: Bee, Ant, or Cat street?", ["Ant street", "Bee street", "Cat street"], 0],
    ["A package says fragile. How do you carry it?", ["Gently, right side up", "Throw it", "Sit on it"], 0]] },
  bees: { name: "beekeeper at the Honey Hive", boss: "Pip the bee", pay: 22, sound: "buzz", tasks: [
    ["What do bees make?", ["Honey", "Milk", "Bread"], 0],
    ["How should you move near the hive?", ["Slowly and calmly", "Flap your arms fast", "Shout"], 0],
    ["What do you wear to visit the hive?", ["A bee suit and veil", "Swim shorts", "Nothing"], 0],
    ["The bees need flowers. What can you plant?", ["Wildflowers", "Plastic flowers", "Rocks"], 0],
    ["You have 3 jars and fill 2 more. How many now?", ["Five jars", "Four jars", "One jar"], 0]] },
  library: { name: "librarian at the Bloomvale Library", boss: "Miss Hazel", pay: 19, sound: "page", tasks: [
    ["Books on a shelf are in alphabet order. Where does Daisy go?", ["After Clover, before Ivy", "At the very start", "On the floor"], 0],
    ["A child asks for a story about the sea. Where do you look?", ["The ocean books", "The cookbooks", "The garden tools"], 0],
    ["The library is quiet. How do you talk?", ["Softly", "As loud as I can", "Not at all, ever"], 0],
    ["A book is returned with a torn page. What do you do?", ["Fix it with tape", "Throw it away", "Hide it"], 0],
    ["Story time is at 3 o'clock. It is 2 o'clock. How long to wait?", ["One hour", "Three hours", "No time"], 0]] },
  nurse: { name: "nurse helper at the Meadow Clinic", boss: "Doctor Hoppins", pay: 24, sound: "chime", tasks: [
    ["A little one scraped a knee. What comes first?", ["Wash it gently", "Ignore it", "Put dirt on it"], 0],
    ["Before you help a patient, you...", ["Wash your hands", "Eat a snack", "Run in circles"], 0],
    ["A patient is scared. What do you say?", ["You are safe, I am here to help", "Stop crying", "Nothing"], 0],
    ["Someone has a fever. What helps?", ["Rest and drinks of water", "Running a race", "A cold bath in the snow"], 0],
    ["Medicine should be taken...", ["Only as the doctor says", "As much as you like", "Like candy"], 0]] },
  teacher: { name: "teacher's helper at Little Sprouts", boss: "Miss Hazel", pay: 20, sound: "bell_school", tasks: [
    ["Two little ones want the same crayon. What do you suggest?", ["Take turns", "Break it", "Hide it"], 0],
    ["A child spells cat as k a t. What is right?", ["C a t", "K a t", "Q a t"], 0],
    ["It is time to go outside. Before that, you help everyone...", ["Put on their coats", "Take off their shoes", "Lie down"], 0],
    ["A child is sad and alone. What do you do?", ["Invite them to play", "Walk away", "Laugh"], 0],
    ["How many legs do two ladybugs have, with six each?", ["Twelve", "Eight", "Six"], 0]] },
  fashion: { name: "designer at the Petal Fashion Shop", boss: "Grandma Bramble", pay: 21, sound: "rustle", tasks: [
    ["A customer is going out in the snow. What do you suggest?", ["A puffy winter coat", "Sandals", "Sunglasses"], 0],
    ["Which colors are in a rainbow scarf?", ["Red, orange, yellow, green, blue, indigo, violet", "Only black", "Only gray"], 0],
    ["A dress is too long. What do you do?", ["Hem it shorter", "Cut it in half", "Paint it"], 0],
    ["What do you sew a button on with?", ["A needle and thread", "Glue", "A spoon"], 0],
    ["A customer wants something for church. What do you show?", ["A smart outfit", "Muddy boots", "Pajamas"], 0]] }
};
var JOB_IDS = ["baker", "mail", "bees", "library", "nurse", "teacher", "fashion"];
// Chores at home, for younger Fluffles to earn coins.
var CHORES = [["tidy up the toys", 4, "rustle"], ["water the flowers", 4, "splash"], ["fold the laundry", 5, "rustle"], ["feed the birds", 4, "tweet"],
  ["sweep the porch", 5, "rustle"], ["help set the table", 4, "clink"], ["pull the garden weeds", 6, "rustle"], ["wash the dishes", 5, "bubble"]];

// ---- Explore Bloomvale, and travel the world --------------------------------------------------
// [id, name, cost, what you find, fact, souvenir clothing or furniture id or ""]
var LOCAL = [
  ["buttercup", "Buttercup Hill", 0, "You roll down the hill through a sea of yellow buttercups and laugh all the way to the bottom.", "Buttercups shine because their petals have a glossy layer that reflects sunlight.", ""],
  ["firefly", "Firefly Forest", 0, "At the edge of the forest, tiny lights blink on and off between the trees like stars that came down to play.", "Fireflies make light with their bodies. Each kind blinks its own pattern.", ""],
  ["rainbowfalls", "Rainbow Falls", 2, "Water tumbles over the rocks, and in the mist a rainbow shimmers. Everyone gets a little bit splashed.", "Rainbows appear when sunlight shines through tiny drops of water.", "raincoat"],
  ["lilypond", "Lily Pond", 0, "Frogs hop from lily pad to lily pad, and dragonflies zip over the water.", "A frog starts life as a tadpole that swims with a tail.", ""],
  ["honeycomb", "Honeycomb Hollow", 2, "Pip shows you around the Honey Hive, where thousands of bees hum and work together.", "A honeybee visits up to a hundred flowers on one trip.", ""],
  ["moonpetal", "Moonpetal Mountain", 4, "You climb a gentle trail to the top, where white moonpetal flowers open only at sunset.", "Some flowers open at night so moths can visit them.", "scarf"]
];
var WORLD = [
  ["holland", "the tulip fields of the Netherlands", 15, "Stripes of red, pink and yellow tulips stretch as far as you can see, and old windmills turn in the wind.", "The Netherlands grows billions of tulip bulbs every year. Many people there ride bicycles everywhere.", "crown"],
  ["japan", "the cherry blossoms of Japan", 20, "Pink cherry blossoms drift down like snow. Families sit under the trees for picnics.", "In Japan, watching the cherry blossoms is called hanami. The blossoms last only about two weeks.", "umbrella"],
  ["france", "the lavender fields of France", 18, "Rows of purple lavender fill the hills of Provence, and the air smells sweet and calm.", "Lavender is used to make soaps and oils because of its gentle smell.", "necklace"],
  ["brazil", "the rainforest of Brazil", 22, "Tall trees, bright parrots, and a river wider than you can believe. It rains a little almost every day.", "The Amazon rainforest is home to millions of kinds of plants and animals.", "raincoat"],
  ["kenya", "the savanna of Kenya", 22, "Giraffes nibble the tops of acacia trees, and zebras gallop across the golden grass.", "A giraffe's tongue can be as long as your arm, and it is dark purple.", "sunhat"],
  ["norway", "the northern lights of Norway", 24, "In the snowy night sky, green and purple lights ripple like ribbons.", "The northern lights happen when particles from the sun meet the air high above the earth.", "wintercoat"],
  ["australia", "the Great Barrier Reef of Australia", 25, "You peek through a glass-bottom boat at coral of every color and fish in stripes and spots.", "The Great Barrier Reef is so big it can be seen from space.", "sunglasses"],
  ["egypt", "the pyramids of Egypt", 24, "Giant stone pyramids rise from the desert sand, and a camel gives a sleepy grunt.", "The Great Pyramid was the tallest building in the world for thousands of years.", "sandals"],
  ["canyon", "the Grand Canyon in America", 20, "The canyon is so deep and wide that the river at the bottom looks like a ribbon.", "The Colorado River carved the Grand Canyon over millions of years.", "cap"],
  ["india", "the flower markets of India", 20, "Mountains of orange marigolds and garlands of jasmine fill the busy market with color and sweet smells.", "Marigold garlands are used in India for weddings and festivals.", "necklace"]
];

// ---- The story: The Fading Meadow ------------------------------------------------------------
// Each chapter opens when the one before is read and its goal is met.
// need(g) says if the goal is met; hint tells the player what to do.
var STORY = [
  { title: "A Bud in the Meadow", who: "bramble", need: g => true, hint: "", pages: [
    "Far beyond the edge of every map, there is a land called Bloomvale, where wildflower meadows roll on and on like a soft, sweet-smelling sea. Bees hum, brooks giggle over their stones, and every morning the flowers open their faces to the sun.",
    "In the very middle of the meadow grows the Heartbloom, a flower as tall as a tree. Its petals hold all seven colors of the rainbow, and its colors flow out into every flower in Bloomvale. But lately, something is wrong. The Heartbloom is drooping, and the meadows are growing pale.",
    "One spring morning, Grandma Bramble the hedgehog was out picking chamomile when she heard a tiny sound. A flower bud beside the path was wiggling. Pop! Out tumbled a round, fluffy little Fluffle, blinking big, shining eyes at the world.",
    "\"Well, bless my prickles,\" said Grandma Bramble softly. \"A Fluffle! You must be {name}. Fluffles are born from the meadow itself, and they only come when the meadow needs help. Welcome home, little one.\"",
    "{name} gave a happy trill. Grandma Bramble smiled and told {obj} a secret. \"The Heartbloom has lost its seven Color Petals. They have scattered across Bloomvale. They say only a Fluffle who grows up with a loving heart can find them. And I think, my dear, that might be you.\"",
    "And so {name} came home to {house}. There was so much to learn: how to eat and sleep, how to dress, how to be kind, and how to grow. But {sub} would not be alone. {Sub} had you."
  ] },
  { title: "The Red Petal of Love", who: "bramble", need: g => g.daysCared >= 1, hint: "Take care of your Fluffle for a whole day, then put {obj} to bed.", pages: [
    "After a full day of meals and cuddles, {name} snuggled into bed. Just as {pos} eyes were closing, something glowed softly under the pillow.",
    "It was a petal, red as a strawberry and warm as a hug. Grandma Bramble peeked in at the window and gasped. \"The Red Petal of Love! It came because you were cared for, little one. Love is where every good thing starts.\"",
    "{name} held the petal close and whispered a new word: \"{word}.\" Far away, in the middle of the meadow, one of the Heartbloom's leaves lifted just a little."
  ] },
  { title: "The Orange Petal of Learning", who: "hazel", need: g => g.lessonsDone >= 3, hint: "Learn 3 lessons at school, church, the nursery, or a class.", pages: [
    "Miss Hazel the owl tapped her pointer on the chalkboard. \"Class, today we celebrate. {name} has been learning so well!\"",
    "When {name} opened {pos} lesson book, an orange petal fluttered out like a little flame. \"The Orange Petal of Learning,\" hooted Miss Hazel. \"Each new thing you learn makes the world a little brighter.\"",
    "That afternoon, the poppies along the school path turned orange again, and the children cheered."
  ] },
  { title: "The Yellow Petal of Joy", who: "robin", need: g => g.church >= 2, hint: "Go to Meadow Chapel 2 times.", pages: [
    "The bells of Meadow Chapel rang out across the hills, ding dong, ding dong. Pastor Robin stood at the door, welcoming everyone with a big smile.",
    "{name} sang with the choir: songs about thankfulness, and about how much God loves every creature, great and small. {Pos} little voice rose up with the others, and {pos} heart felt full.",
    "When the song ended, a beam of sunlight came through the round window, and a golden yellow petal floated down into {name}'s paws. \"The Yellow Petal of Joy,\" said Pastor Robin. \"Joy grows when we are thankful and share our hearts.\""
  ] },
  { title: "The Green Petal of Growing", who: "bramble", need: g => g.selfDressed >= 1, hint: "Teach your Fluffle to dress {self} (go to the dressing class), then ask {obj} to dress {self} in the wardrobe.", pages: [
    "\"Look, Grandma Bramble! I did it all by myself!\" {name} twirled in the doorway, dressed from hat to shoes, all by {self}.",
    "Grandma Bramble clapped her paws. \"Every day you can do a little more on your own. That is what growing up is.\"",
    "In {name}'s pocket was something that had not been there before: a petal as green as new spring grass. The Green Petal of Growing! Out in the meadow, the stems of the wildflowers stood up tall."
  ] },
  { title: "The Blue Petal of Helping", who: "mole", need: g => g.shifts + g.choresDone >= 3, hint: "Do 3 chores at home or work 3 shifts at a job.", pages: [
    "Mayor Mole adjusted his tiny spectacles. \"Bloomvale has noticed, {name}. You've been helping, again and again, without being asked twice.\"",
    "He held out a petal as blue as a summer sky. \"This was found in the town well this morning. The Blue Petal of Helping. When we help each other, everyone's load gets lighter.\"",
    "That night, the bluebells along Lily Pond shone like little lanterns."
  ] },
  { title: "The Indigo Petal of Wonder", who: "pip", need: g => g.trips + g.explored >= 2, hint: "Explore Bloomvale or travel the world 2 times.", pages: [
    "\"Bzz bzz! {name}, wait for me!\" Pip the bee zoomed along beside {obj}. \"You've seen so many amazing places. Did you know the world is full of wonders?\"",
    "As they watched the sun set together, the sky turned a deep indigo, and one star seemed to fall right into {name}'s paws. It wasn't a star at all. It was a petal, deep blue-purple like the evening sky.",
    "\"The Indigo Petal of Wonder!\" buzzed Pip. \"It comes to those who look at the world with wide, curious eyes.\""
  ] },
  { title: "The Violet Petal of Friendship", who: "bramble", need: g => g.stage >= 3 && g.day >= 8, hint: "Help your Fluffle grow up into an adult, and live at least 8 days.", pages: [
    "{name} was all grown up now. One morning {sub} invited everyone in Bloomvale to a party in the meadow: Grandma Bramble, Miss Hazel, Pastor Robin, Chef Bun, Doctor Hoppins, Mayor Mole, and of course Pip.",
    "Chef Bun baked a honey cake with seven candles. Pip led a dance. Everyone told a story about a time {name} had been kind to them. There were a lot of stories.",
    "When the candles were blown out, all of {name}'s friends held paws in a circle, and in the middle of the circle a violet petal appeared, soft as velvet. \"The Violet Petal of Friendship,\" whispered Grandma Bramble. \"The last one. Now, let us go to the Heartbloom.\""
  ] },
  { title: "The Heartbloom Wakes", who: "narrator", need: g => g.petals >= 7, hint: "", pages: [
    "Together they walked to the middle of the meadow, where the Heartbloom drooped, pale and tired. {name} stepped forward and held out all seven petals: red, orange, yellow, green, blue, indigo and violet.",
    "The petals rose into the air, swirled like a rainbow, and settled gently onto the great flower. The Heartbloom lifted its face. Its stem stood straight. And then, with a sound like a thousand tiny bells, it bloomed.",
    "Color rushed out across Bloomvale in a great happy wave. The daisies turned white as snow, the poppies red, the bluebells blue, the sunflowers gold. The bees danced. The brook laughed. Every creature cheered.",
    "Grandma Bramble wiped a happy tear. \"You did it, {name}. And you did it with your friend, the one who fed you, taught you, dressed you and loved you from the very first day.\"",
    "{name} smiled at you and said, \"{word}.\" And in Bloomvale, the meadows stayed full of wildflowers ever after. But {name}'s adventures were only beginning. The end of the story, and the start of many more days."
  ] }
];
var PETAL_COLORS = ["red", "orange", "yellow", "green", "blue", "indigo", "violet"];

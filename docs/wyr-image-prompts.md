# Image prompts: Christmas Would You Rather (iOS edition)

Every choice gets one PNG in `public/wyr/`, named `<questionId>_<letter>.png` (a = left card, b = right card, c = third card on the 3-choice round). 101 images in total. Run `npm run check:images` to see what is still missing.

## Specs

- The picture is the main part of the card and is shown wide. Two-choice cards: 16:9 landscape, 1920x1080 px. The 3-choice round (b1): 6:5, 1200x1000 px. Keep the subject in the middle 60% because the card crops to fill.
- Full background, no transparency: the picture sits in a rounded glass frame.
- No text inside the image. The label is shown under it.

## Style block (add to the end of every prompt so all 101 images match)

```
soft 3D clay-render illustration, glossy rounded shapes, gentle subsurface glow, warm Christmas-night palette (cranberry red, pine green, gold, ice blue, cream), cozy fairy-light bokeh background, tiny snow sparkles, shallow depth of field, single centered hero object, soft studio lighting, clean uncluttered composition, no text, no letters, no watermark
```

## Prompt template

```
[SUBJECT], single hero object, [STYLE BLOCK], 16:9 landscape
```

Use the subject for each file below. For b1_a, b1_b, b1_c use 6:5 instead of 16:9.

## Level: Cozy Picks

- `q1_a.png`: Real tree
- `q1_b.png`: Fake tree
- `q2_a.png`: Home Alone
- `q2_b.png`: Elf
- `q3_a.png`: Hot cocoa
- `q3_b.png`: Eggnog
- `q4_a.png`: Okay
- `q4_b.png`: Never
- `q5_a.png`: White lights
- `q5_b.png`: Colored lights
- `q6_a.png`: Turkey
- `q6_b.png`: Ham
- `q7_a.png`: Sugar cookies
- `q7_b.png`: Chocolate chip
- `q8_a.png`: Christmas Eve
- `q8_b.png`: Christmas morning
- `b1_a.png`: Stocking
- `b1_b.png`: Gift box
- `b1_c.png`: Gift bag
- `q9_a.png`: Gingerbread
- `q9_b.png`: Candy canes
- `q10_a.png`: Fireplace
- `q10_b.png`: Fuzzy blanket
- `q11_a.png`: Pumpkin pie
- `q11_b.png`: Apple pie
- `q12_a.png`: Go all out
- `q12_b.png`: Keep it simple
- `q13_a.png`: Christmas morning chaos
- `q13_b.png`: Christmas night calm
- `q14_a.png`: Open 1 gift now
- `q14_b.png`: Wait for 2 on Christmas morning
- `q15_a.png`: Socks
- `q15_b.png`: A gift card
- `b2_a.png`: Sour milk
- `b2_b.png`: Burnt cookies

## Level: Snow Day and Family Fights

- `q16_a.png`: Snowball fight
- `q16_b.png`: Building a snowman
- `q17_a.png`: Sledding
- `q17_b.png`: Ice skating
- `q18_a.png`: White Christmas
- `q18_b.png`: 75° and sunny
- `q19_a.png`: Shoveling snow
- `q19_b.png`: Scraping ice off the car
- `q20_a.png`: Snow day off
- `q20_b.png`: Extra week of vacation
- `q21_a.png`: In the face
- `q21_b.png`: Down your back
- `q22_a.png`: Fun
- `q22_b.png`: Creepy
- `q23_a.png`: Travel for Christmas
- `q23_b.png`: Stay home
- `b3_a.png`: Elf
- `b3_b.png`: Reindeer
- `q24_a.png`: Matching family pajamas
- `q24_b.png`: Ugly sweaters
- `q25_a.png`: Dunk cookies in milk
- `q25_b.png`: Eat them plain
- `q26_a.png`: Christmas movie marathon
- `q26_b.png`: Board games
- `q27_a.png`: Day after Thanksgiving
- `q27_b.png`: Wait until December
- `q28_a.png`: Shop in stores
- `q28_b.png`: Shop online
- `q29_a.png`: Host the party
- `q29_b.png`: Be a guest
- `q30_a.png`: Open gifts slowly
- `q30_b.png`: Rip the paper
- `b4_a.png`: His beard
- `b4_b.png`: His red suit

## Level: Impossible Choices

- `q31_a.png`: No presents
- `q31_b.png`: No Christmas dinner
- `q32_a.png`: No tree
- `q32_b.png`: No lights
- `q33_a.png`: Wrap 1,000 gifts
- `q33_b.png`: Bake 1,000 cookies
- `q34_a.png`: Snow all year
- `q34_b.png`: Christmas lights all year
- `q35_a.png`: One huge gift
- `q35_b.png`: Ten small ones
- `q36_a.png`: Wrap gifts all night
- `q36_b.png`: Ship everything late
- `q37_a.png`: Christmas monthly
- `q37_b.png`: Mega Christmas every 5 years
- `q38_a.png`: See all your gifts early
- `q38_b.png`: Wait until New Year's
- `q39_a.png`: Leftovers for a week
- `q39_b.png`: Never again
- `q40_a.png`: No phone
- `q40_b.png`: No dessert
- `q41_a.png`: No Christmas music
- `q41_b.png`: No Christmas movies
- `q42_a.png`: All sweet
- `q42_b.png`: All savory
- `q43_a.png`: Relatives stay a week
- `q43_b.png`: Spend Christmas alone
- `q44_a.png`: Never get another gift
- `q44_b.png`: Never give another gift
- `q45_a.png`: Snowed-in cabin
- `q45_b.png`: Crowded airport
- `b5_a.png`: Naughty list with gifts
- `b5_b.png`: Nice list without them

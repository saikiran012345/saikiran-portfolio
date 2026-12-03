# Image and video prompts for the portfolio

Prompts for **Nano Banana** (images) and **Google Flow** (video). Each one matches the site's look so the
generated media blends in instead of looking pasted on.

## Shared style rules (already written into every prompt below)

| Item | Value |
|---|---|
| Background | Near-black graphite `#08090B`, never pure black, with very soft film grain |
| Main accent | Mint `#7CF5D0` |
| Second accent | Periwinkle blue `#8EA2FF` |
| Warm accent (use sparingly) | Amber `#FFB86B` |
| Mood | Calm, precise, premium technology. Think high-end product film, not sci-fi action |
| Never include | Logos, watermarks, random text, robots, humanoid AI faces, glowing brains, stock-photo handshakes |

**Positions** use a 3 x 3 grid: columns left / centre / right, rows top / middle / bottom.
"Left 55%" means the left 55% of the frame width.

---

## Where each file goes

| File | Save as | Turn it on |
|---|---|---|
| V1 hero loop | `public/media/hero-loop.mp4` | In `lib/site.ts`, set `heroVideo: "/media/hero-loop.mp4"` |
| I1 social share image | `public/og.jpg` | Tell me and I'll add it to the page metadata |
| I3 agent cards | `public/media/agent-orders.jpg`, `agent-collections.jpg`, `agent-leads.jpg` | Tell me and I'll place them in the agent tabs |
| I2 portrait | `public/images/saikiran.jpg` (replace) | Works immediately |
| V2, V3 | Not on the site | For LinkedIn, Instagram and outreach emails |

Keep each website video under about 4 MB: 1080p, 8 seconds, no audio track.

---

# IMAGES (Nano Banana)

## I1. Social share image (shows when your link is posted on LinkedIn or WhatsApp)

**Aspect ratio:** 1.91:1, output 1200 x 630 px.

```
A premium dark technology banner, 1200 x 630 pixels, aspect ratio 1.91:1.

Background: deep graphite #08090B with a very faint grid of thin lines (1 px, 6% white opacity, 72 px squares) that fades out toward the edges, plus subtle film grain.

Right side (centred in the right 45% of the frame, vertically centred): a glowing sphere made of thousands of tiny luminous dots arranged on a sphere surface, dots coloured mint #7CF5D0 blending into periwinkle #8EA2FF toward the lower right. Two thin tilted orbit rings of dots circle the sphere, one tilted about 30 degrees, one about -20 degrees. Soft mint glow behind the sphere, fading to darkness. The sphere is about 70% of the image height.

Left side (left 55% of the frame, left-aligned with a 72 px margin): three lines of crisp text.
Line 1, small, monospace, uppercase, letter-spaced, grey #9099A4: "AI FULL STACK DEVELOPER · AI AUTOMATION ENGINEER"
Line 2, large, clean modern sans-serif, white #ECEEF1, tight letter spacing: "Palle Saikiran Reddy"
Line 3, elegant italic serif, mint #7CF5D0: "I build AI agents that run business processes."
Below the text, a small pill-shaped tag with a mint dot and the text "Live voice agent demo".

Style: minimal, high-end SaaS launch banner, sharp, lots of negative space, no other text, no logos, no people.
```

## I2. Portrait upgrade (upload your current photo as the reference)

**Aspect ratio:** 4:5, output 1122 x 1402 px (same as now, so it drops straight in).

```
Edit the uploaded photo. Keep the person exactly the same: same face, same features, same skin tone, same hair, same beard, same sunglasses, same black suit and shirt, same pose and hand position. Do not beautify, slim, age or change the face in any way.

Change only the background and light:
- Replace the background with a dark graphite studio wall #0E1013 with a very soft gradient, slightly lighter behind the head.
- Add a thin mint #7CF5D0 rim light along the left edge of the hair, shoulder and arm, and a faint periwinkle #8EA2FF rim light on the right shoulder.
- Keep the main face light soft and natural, from the front-left.
- Add a subtle out-of-focus bokeh of 3 to 5 small mint and warm dots in the upper right background.

Framing: person centred horizontally, top of hair about 8% from the top edge, crop at mid-thigh at the bottom. Aspect ratio 4:5.
Photorealistic, editorial business portrait, shallow depth of field, no text, no logos.
```

## I3. Agent illustration cards (make three, one per agent)

**Aspect ratio:** 4:3, output 1600 x 1200 px. Use the same prompt and change only the OBJECT line.

```
A single premium 3D object floating in the centre of a dark scene, aspect ratio 4:3.

Background: graphite #08090B, a soft circular mint #7CF5D0 glow (very low intensity) directly behind the object, faint film grain. Empty space around the object: the object fills about 45% of the frame width, centred, slightly above the vertical middle.

OBJECT: [see list below]

Material: frosted glass and brushed dark metal, with edges that catch thin mint #7CF5D0 light and a secondary periwinkle #8EA2FF reflection on the lower right. Soft shadow below on an invisible floor. Studio product lighting, top-left key light.

Style: clean, minimal, Apple-keynote-level product render, 3D, high detail, no text or numbers anywhere, no logos, no people.
```

OBJECT lines:
- **agent-orders.jpg:** "A chat message bubble on the left turning into a crisp paper invoice on the right, connected by a thin glowing line of small mint dots flowing from bubble to invoice."
- **agent-collections.jpg:** "A rupee coin standing on its edge beside a small smartphone showing a glowing tick, with a thin circular arrow of mint dots looping around both."
- **agent-leads.jpg:** "A smartphone with soft sound waves coming out of it, and beside it a small calendar block with one day highlighted in mint."

## I4. LinkedIn banner

**Aspect ratio:** 4:1, output 1584 x 396 px.

```
A LinkedIn profile banner, 1584 x 396 pixels, aspect ratio 4:1.

Keep the left 25% of the frame visually quiet and dark (the profile photo covers the lower left), graphite #08090B with faint grain.

Centre to right (from 35% to 95% of the width): a horizontal flowing ribbon of thousands of tiny luminous dots, mint #7CF5D0 shifting to periwinkle #8EA2FF, moving like a wave from left to right, with three small glowing nodes along it connected by thin lines, like a workflow.

Text, right-aligned, in the right 40%, vertically centred:
Line 1, modern sans-serif, white #ECEEF1: "AI Full Stack Developer · AI Automation Engineer"
Line 2, smaller, grey #9099A4: "Voice agents · n8n workflows · Next.js platforms"

Minimal, premium, no other text, no logos, no people.
```

---

# VIDEOS (Google Flow)

General Flow settings:
- Pick 1080p if offered. Set the duration to 8 seconds where the model allows it.
- Turn audio off for website clips, or ask for "no music, no dialogue, no sound effects".
- For seamless loops, use the frames-to-video option if your model has it: give the same image as the first and last frame. Generate that image first with Nano Banana from the "Frame" description.

## V1. Hero loop (behind the 3D orb at the top of the site)

**Aspect ratio:** 16:9. **Duration:** 8 s. **Loop:** seamless. **Audio:** none.

**Frame (generate with Nano Banana first, use as both start and end frame):**
```
Wide 16:9 abstract technology background. Deep graphite #08090B. In the right 45% of the frame, centred vertically, a soft cloud of thousands of tiny luminous mint #7CF5D0 and periwinkle #8EA2FF dots arranged in loose flowing ribbons that curve around an empty circular area (the empty area is where the website places its own 3D sphere, so it must stay dark, about 40% of the frame height, centred at 70% across and 45% down). Left 55% of the frame: almost empty, only very faint drifting dust particles, dark enough for white text to stay readable. Faint grid lines fading toward the edges. Film grain. No text, no logos.
```

**Video prompt:**
```
Seamless 8-second looping background video, 16:9, cinematic, extremely slow and calm.

Scene: the dark graphite #08090B space from the reference frame. On the right side, ribbons of tiny luminous mint #7CF5D0 and periwinkle #8EA2FF particles flow slowly in a clockwise orbit around an empty dark circle centred at 70% across and 45% down. The circle itself stays empty and dark the whole time.

Timing:
0-2 s: particles drift clockwise; a soft mint glow behind the empty circle slowly brightens by about 20%.
2-5 s: a faint wave of brighter particles travels along the ribbons from the lower right toward the top, like data flowing.
5-8 s: glow returns to its starting brightness; particles end exactly where they began so the clip loops without a jump.

Left 55% of the frame: stays dark and nearly still, only a few tiny dust particles drifting very slowly upward. Nothing bright ever enters this area.

Camera: locked off, no zoom, no pan, no shake.
Lighting: no lens flares, no flashes, no sudden brightness changes.
Style: premium product launch film, subtle, elegant. No text, no logos, no people, no objects.
Audio: none.
```

## V2. 30-second product story for LinkedIn and outreach (four 8 s shots)

**Aspect ratio:** 16:9. Generate each shot separately with the same style line, then join them in Flow's scene builder.

Style line to add at the end of every shot:
```
Style: cinematic, shallow depth of field, dark graphite #08090B environment, mint #7CF5D0 and periwinkle #8EA2FF accent light, soft film grain, smooth slow camera, premium tech brand film. No logos, no readable brand names, no gibberish text on screens.
```

**Shot 1, the problem (0-8 s):**
```
Medium close-up of a cluttered office desk at night under a single warm desk lamp (amber #FFB86B). Frame layout: desk fills the bottom two-thirds; a stack of paper invoices sits in the left third; a phone with several missed-call notification glows in the centre; a laptop with a messy spreadsheet sits in the right third, slightly out of focus. 0-3 s: slow push-in toward the phone. 3-6 s: the phone buzzes and lights up again; a sticky note falls off the laptop. 6-8 s: the lamp light flickers slightly, mood tired and overloaded. No people visible, only an out-of-focus hand reaching in from the right edge at 6 s.
```

**Shot 2, the agent wakes up (8-16 s):**
```
Same desk, same angle as the previous shot. 0-2 s: the room light dims. 2-5 s: tiny mint particles rise from the paper invoices on the left and from the phone in the centre, drifting upward and gathering above the centre of the desk. 5-8 s: the particles form a calm glowing sphere of dots, about one-fifth of the frame height, hovering at the centre, 35% down from the top, with two thin orbit rings. The desk lamp light is now replaced by soft mint light from the sphere.
```

**Shot 3, the work gets done (16-24 s):**
```
Close-up of a dark glass dashboard floating in space, centred, filling 70% of the frame. Three horizontal rows of rounded glass cards, stacked vertically. 0-2 s: the top card slides in from the left and a mint check mark draws itself on its right end. 2-4 s: the middle card slides in and gets its check. 4-6 s: the bottom card slides in and gets its check. 6-8 s: slow camera orbit 10 degrees to the right, the glowing sphere from the previous shot visible small in the upper right background, out of focus. Cards show only abstract shapes and lines, no readable text.
```

**Shot 4, the result (24-32 s):**
```
Wide shot of the same desk, now tidy: papers neatly stacked in the left third, phone face-down and quiet in the centre, laptop in the right third showing a simple calm chart rising gently. Morning light comes in from the left as warm soft daylight, mixed with faint mint light from a small glowing sphere of dots hovering above the laptop. 0-8 s: very slow pull-back, the feeling is calm and under control. Leave the top-left third of the frame empty and slightly dark for a title to be added later in editing.
```

Add this text yourself in an editor (not in the prompt) over shot 4: "AI agents that run your business processes · Palle Saikiran Reddy".

## V3. Vertical personal intro for Instagram Reels and LinkedIn (three 8 s shots)

**Aspect ratio:** 9:16. Upload your portrait (I2) as the character or ingredient reference so your face stays the same.

```
Keep the person exactly as in the reference image: same face, hair, beard, sunglasses, and black suit with black shirt. Do not change the face.
```
Add that line at the start of every shot.

**Shot 1 (0-8 s):**
```
Vertical 9:16. A dark modern corridor with graphite walls #0E1013 and thin vertical mint #7CF5D0 light strips on both sides. The person walks slowly toward the camera from the far end, centred horizontally, confident and relaxed. 0-6 s: he walks from 30% of frame height to filling 70% of the height. 6-8 s: he stops, adjusts his jacket button with his right hand and looks into the lens. Camera: slow steady backward dolly, eye level. Shallow depth of field, cinematic.
```

**Shot 2 (8-16 s):**
```
Vertical 9:16. Medium shot of the same person, waist up, centred, standing in the same dark corridor. Three translucent floating glass panels appear one by one beside him at chest height: 0-2 s a panel on his left showing an abstract waveform, 2-4 s a panel on his right showing an abstract flowchart of connected dots, 4-6 s a small glowing sphere of mint dots appears in front of his open right palm. 6-8 s: he looks at the sphere and gives a slight confident smile. Panels contain no readable text. Mint and periwinkle light on his face from the panels.
```

**Shot 3 (16-24 s):**
```
Vertical 9:16. Close-up, chest up, centred. The person faces the camera, glowing sphere of dots slowly orbiting his shoulder from left to right. 0-8 s: very slow push-in, background goes softly out of focus into dark graphite with mint bokeh. Leave the bottom 30% of the frame darker and clean for captions. Calm, premium, cinematic.
```

Captions to add yourself in an editor:
- Shot 1: "I build AI agents for businesses."
- Shot 2: "Voice agents. Workflow automation. Full-stack platforms."
- Shot 3: "AI Full Stack Developer · AI Automation Engineer. Link in bio."

---

## If a result is not right

- **Text comes out garbled:** remove the text from the prompt and add it later in an editor. Image models still misspell sometimes.
- **The face changes in V3:** shorten the shot, keep the person further from the camera, and repeat the "keep the person exactly" line.
- **The loop jumps:** use frames-to-video with the identical first and last frame, and keep the camera locked.
- **Too busy behind the website text:** say "left 60% almost completely dark" and "particles 50% dimmer".

---

## Regenerate, 3 December 2026 (site palette now matches the videos)

Palette for every prompt: background green-black #0B1112, mint glow #7FDCC7, periwinkle #879BD8, soft white #E4EEEA, optional warm lamp amber #E8B46A.

### R1. Name banner (replaces "AI developer technology banner"), Nano Banana, 16:9, 2752x1536
Wide 16:9 banner on a deep green-black background (#0B1112) with a very faint grid. On the right third, a glowing sphere made of tiny mint (#7FDCC7) dots with two thin periwinkle (#879BD8) orbit rings, soft light only around the sphere. The left two thirds are empty dark space for text. No text, no letters, no logos, no italic writing, no symbols. Calm, premium, photographic depth of field, subtle film grain.

R1 with text (only if you want the text baked in): add "On the left, three lines of text in a clean upright grotesk sans-serif like Schibsted Grotesk, no serif, no italics: small soft-white line 'AI full stack developer · Hyderabad', large semibold soft-white line 'Palle Saikiran Reddy', medium soft-white line 'I build AI agents for the work your team repeats every day.' Left-aligned, generous spacing, all text perfectly spelled."

### R2. Role banner (replaces "AI Full Stack Developer banner"), Nano Banana, 16:9, 2752x1536
Wide 16:9 banner, deep green-black background (#0B1112). A single smooth flowing ribbon made of thousands of fine dots runs from the bottom left to the right edge, coloured from mint (#7FDCC7) into periwinkle (#879BD8), with three small bright nodes along it. The top half stays empty and dark. No text, no letters, no logos. Minimal, premium, soft glow only on the ribbon.

R2 with text: add "Top right, right-aligned, in an upright grotesk sans-serif like Hanken Grotesk, no serif, no italics: semibold soft-white line 'AI full stack and automation', below it a smaller muted line 'Voice agents · n8n workflows · Next.js'. Perfect spelling."

### R3. Scene 1 video (replaces "Phone glowing on office desk"), Google Flow, 16:9, 8 s
Static locked-off shot. A dark wooden office desk at night in a green-black room, lit by one warm desk lamp (#E8B46A) from the top left. A tall messy stack of printed invoices on the left, a smartphone lying flat in the centre with its screen glowing soft mint (#7FDCC7), blurred, no readable text, and an open laptop on the right showing a blurred spreadsheet. Very slow push-in. Nothing moves except a faint flicker of the phone screen. No people, no hands, no flying or falling objects, no new papers appearing. Moody, realistic, shallow depth of field.

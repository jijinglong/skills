# Orthogonal Mapping and Prompt Templates

Use these modular mappings and templates to assemble consistent prompts across voice library entries.

## Default Base Template (Photorealistic Dark Studio)

`Studio half-body portrait against a solid dark charcoal-gray seamless backdrop (#18181A), chest-up framing, body angled 45 degrees with head turned toward camera. {age_gender}, {category_outfit}, {timbre_texture_style}. Shot on Hasselblad medium format, 85mm f/1.4 lens, subtle rim light separating subject from dark background, realistic skin texture, high contrast, editorial dark mode aesthetic.`

## Stylized Fallback Base (Non-Photorealistic / Character Voices)

`Stylized 3D character half-body portrait against a dark charcoal-gray backdrop (#18181A), chest-up framing, body angled 45 degrees with head turned toward camera. {age_gender}, {category_outfit}, {timbre_texture_style}. Clean studio rim lighting, expressive face, detailed materials, cohesive dark-mode character card aesthetic.`

## Age and Demographic Anchors

* `儿童` (Child, ~7 yrs): `7-year-old {demographic} child, bright curious eyes, soft youthful features`
* `少年` (Teen, ~15 yrs): `15-year-old {demographic} teenager, youthful features, alert expression`
* `青年` (Young adult, ~26 yrs): `26-year-old {demographic} adult, sharp modern features, confident presence`
* `中年` (Middle-aged, ~42 yrs): `42-year-old {demographic} adult, composed mature features, subtle natural lines`
* `老年` (Senior, ~65 yrs): `65-year-old {demographic} senior, silver-streaked hair, gentle weathered skin, warm eyes`

Replace `{demographic}` using language or accent cues when relevant (for example `East Asian` for Mandarin/Cantonese, `British` for UK English, or `American` for US English).

## Category to Wardrobe Mapping

* News / finance / business: `wearing a tailored dark navy blazer over a crisp collared shirt`
* Audiobooks / radio / storytelling: `wearing a cozy textured oatmeal knit sweater`
* Assistant / explainer / tutorial: `wearing a minimalist matte-black mock-neck top`
* Drama / roleplay / character voice: `wearing an understated dark olive overshirt`
* Commercial / promo / high-energy: `wearing a clean dark jacket over a casual t-shirt`
* Documentary / history / culture: `wearing a classic dark charcoal wool knit`

## Timbre and Texture to Expression and Lighting

* Bright / sweet / clear: `warm open smile, bright catchlights in eyes, clean softbox key lighting`
* Deep / resonant / magnetic: `calm composed expression with a subtle smile, deep Rembrandt lighting shadows`
* Raspy / gritty / textured: `thoughtful grounded gaze, pronounced natural skin texture, warm rim light, subtle film grain`
* Gentle / soothing / airy: `gentle empathetic gaze, slightly tilted head, soft warm diffused lighting`
* Crisp / sharp / authoritative: `direct steady gaze into camera, composed posture, cool crisp studio lighting`
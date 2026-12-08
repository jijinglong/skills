---
name: voice-avatar-prompt
description: Generate standardized dark-mode studio portrait prompts and optional voice library avatar images from voice metadata attributes (language, accent, gender, age, category, timbre, texture). Use when creating prompts or portraits for voice libraries, TTS voice catalogs, character voice profiles, or batch voice avatar generation.
---

# voice-avatar-prompt

Build visually cohesive portrait prompts and optional avatar images for voice catalogs using a single dark-mode studio base and orthogonal attribute mapping.

## When to Use

* Generate standardized portrait prompts for one or many voice profiles in a voice library.
* Map voice metadata tags such as language, accent, gender, age, category, timbre, and texture into portrait descriptions.
* Produce matching dark-mode studio portraits for voice library cards or character voice listings.
* Convert a list or table of voices into batch prompts or structured JSON/table outputs.

## Steps

Read [references/mapping.md](references/mapping.md) before assembling prompts. Use its base templates and attribute mappings.

1. **Lock the base visual aesthetic**: Use a dark charcoal-gray studio background (`#18181A`), chest-up framing, 45-degree body angle with head turned toward the camera, 85mm f/1.4 medium-format portrait look, subtle rim light, and realistic skin texture so cards in a dark UI look cohesive. Switch to a stylized 3D or illustration base only when the user explicitly requests non-photorealistic or stylized characters.
2. **Map age and gender to visual anchors**: Translate age groups (`儿童`, `少年`, `青年`, `中年`, `老年`, or equivalent age ranges) and gender/region cues into concrete facial age cues, hair, and demographic phrasing without stereotypes.
3. **Map category to wardrobe**: Translate voice categories (such as news/business, audiobooks/radio, assistant/explainer, character/drama, commercial/energetic, or documentary) into appropriate outfits so users can scan role context at a glance.
4. **Map timbre and texture to expression and lighting**: Translate auditory qualities (such as bright/sweet, deep/magnetic, raspy/textured, gentle/soothing, or crisp/authoritative) into facial expression, gaze, and studio lighting contrast.
5. **Assemble and deliver output**:
   * Output standardized prompts (single prompt, table, or JSON) by default when prompt generation is requested.
   * Generate up to 4 images per turn when the user explicitly asks to generate images or preview avatars, keeping visual consistency across the batch.

## Gotchas

* Avoid overly dramatic or uneven shadows that obscure facial features or ear/eye clarity in profile cards.
* Keep framing consistent (`chest-up` or `waist-up` with clear headroom) so avatars crop cleanly into UI cards or circles.
* Do not invent extra metadata tags that conflict with explicit attributes provided by the user.

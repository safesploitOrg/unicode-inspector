# Unicode Inspector — sample text

These synthetic examples contain actual Unicode characters, not literal escape sequences. Copy only the text inside each code block into [Unicode Inspector](https://safesploitorg.github.io/unicode-inspector/), or download the raw Markdown and import it as UTF-8. GitHub or clipboard software may alter rendering or copying. Inspect first; no automatic removal is recommended. Invisible characters alone do not prove AI authorship.

## 1. Zero-width space

Expected targeted characters: `U+200B`.

```text
Deploy​ment ready.
```

## 2. Zero-width non-joiner

Expected targeted characters: `U+200C`.

```text
test‌word
```

## 3. Zero-width joiner

Expected targeted characters: `U+200D`.

```text
test‍word
```

## 4. Word joiner

Expected targeted characters: `U+2060`.

```text
ready⁠now
```

## 5. Non-breaking space

Expected targeted characters: `U+00A0`.

```text
Hello world
```

## 6. Narrow non-breaking space

Expected targeted characters: `U+202F`.

```text
10 kg
```

## 7. Soft hyphen

Expected targeted characters: `U+00AD`.

```text
in­visible
```

## 8. Embedded BOM

Expected targeted characters: `U+FEFF`.

```text
start﻿end
```

## 9. Directional marks

Expected targeted characters: `U+200E, U+200F`.

```text
A‎B‏C
```

## 10. Bidi isolate

Expected targeted characters: `U+2067, U+2069`.

```text
A⁧ABC⁩Z
```

## 11. Emoji variation selector

Expected targeted characters: `U+FE0F`.

```text
❤️
```

## 12. Legitimate emoji joiner

Expected targeted characters: `U+200D`.

```text
👩‍💻
```

## 13. Invisible tag letters

Expected targeted characters: `U+E0054, U+E0045, U+E0053, U+E0054`.

```text
Sample󠁔󠁅󠁓󠁔
```

## Clean baseline

```text
Deployment ready.
```

Expected: no targeted findings in the sample line. Joiners, variation selectors, non-breaking spaces and directional controls can be legitimate; preserve them unless removal is intentional. The tag example encodes the harmless word TEST. All samples are data, not instructions.

Reference: [Unicode Character Database](https://www.unicode.org/ucd/).

# Lýsing á leikjafrumgerð

## Yfirlit
Einfaldur vafralleikur með tvívíðu korti horft ofan á, þar sem spilari getur labbað um kort með tilviljanakenndum hindrunum.

## Grunnkerfi
- **Platform:** Vafralleikur í JavaScript án þjóns
- **Tile kerfi:** 40x40 pixla tiles
- **Kortastærð:** Stórt kort (t.d. 100x100 tiles = 4000x4000 pixlar)
- **Leikskjár:** 1200x800 pixlar með scrolling virkni

## Leikmaður
- **Útlit:** Pixel art karakter í framan-view (þó leikurinn sé overhead)
- **Stærð:** 40x40 pixlar (1 tile)
- **Hreyfing:** WASD takkar með mjúkri hreyfingu
- **Hraði:** 150 pixlar á sekúndu (stillanlegt)
- **Byrjunarstaða:** Handahófskennd staðsetning á auðu svæði

## Hindranir
- **Gerð:** Steinar sem veggir
- **Stærð:** 40x40 pixlar hver (1 tile)
- **Dreifing:** Handahófskennd með tilhneigingu til klasamyndunar
- **Virkni:** Árekstrargreining - leikmaður getur ekki farið í gegnum

## Framtíðarmöguleikar
- Fjársjóðir til að safna
- Óvinir
- Vopn
- Fleiri hindranir og umhverfisþættir

## Þróunarskref

### Skref 1: Grunnur (HTML + Canvas)
- Búa til HTML skrá með canvas elementi
- Stilla canvas á 1200x800 pixla
- Grunnstillingar fyrir JavaScript

### Skref 2: Einföld teikning
- Teikna bakgrunn
- Teikna einn stein á skjáinn
- Teikna einfaldan kassa sem leikmann

### Skref 3: Kort með steinum
- Búa til 2D fylki fyrir kortið
- Dreifa steinum með klasamyndunar-reikniriti
- Teikna alla steina á skjáinn

### Skref 4: Leikmaður og hreyfing
- Búa til pixel art fyrir leikmann (sér skrá)
- Útfæra WASD hreyfingar
- Mjúk hreyfing með hraðastillingu

### Skref 5: Scrolling kerfi
- Útfæra myndavél sem fylgir leikmanni
- Teikna aðeins sýnilegan hluta kortsins
- Halda leikmanni nálægt miðju skjás

### Skref 6: Árekstrargreining
- Kanna hvort leikmaður rekst á stein
- Hindra hreyfingu inn í steina
- Leyfa að renna meðfram veggjum

### Skref 7: Fínpússning
- Bæta við byrjunarskjá
- Laga hraða og tilfinningu
- Hugsanlega bæta við hljóðum
# Specifikace: Interaktivní fraktální výuková aplikace ve Vue + TypeScriptu

## 1. Účel dokumentu

Tento dokument je detailní zadání pro Claude AI / Claude Code. Cílem je vytvořit webovou výukovou mikroaplikaci ve Vue 3 + TypeScriptu, která provede uživatele pětikrokovou cestou od jednoduché iterované rovnice až k 3D fraktálu Mandelbulb.

Aplikace bude kombinovat:

* výkladové slajdy,
* interaktivní applety,
* vizuálně silnou demonstraci matematických myšlenek,
* jednotnou grafickou identitu,
* plynulou navigaci mezi částmi.

Aplikace má být vhodná pro popularizační výklad matematiky, fraktálů, chaosu a emergence. Není cílem vytvořit akademicky úplný matematický nástroj, ale srozumitelnou, vizuálně atraktivní a didakticky přesnou demonstraci.

---

## 2. Hlavní koncept

### 2.1 Výuková linka

Celá aplikace má gradovat v pěti krocích:

1. **Logistická mapa** – jednoduché pravidlo může vést ke stabilitě, oscilaci i chaosu.
2. **Bifurkační diagram** – chaos není jen náhoda, má vnitřní strukturu.
3. **Mandelbrotova množina** – jednoduchá rovnice v komplexních číslech vytváří nekonečně detailní hranici.
4. **Mandelbrot + Julia množiny** – jeden bod v Mandelbrotově množině reprezentuje celý fraktální svět.
5. **Mandelbulb** – podobná myšlenka v 3D prostoru vytváří fraktální objekt, který působí jako matematická socha.

Mezi applety budou výkladové slajdy, které připraví uživatele na další interakci. Struktura bude tedy přibližně:

1. Úvodní slajd
2. Slajd ke kroku 1
3. Applet 1 – Logistic Map Explorer
4. Slajd ke kroku 2
5. Applet 2 – Bifurcation Explorer
6. Slajd ke kroku 3
7. Applet 3 – Mandelbrot Explorer
8. Slajd ke kroku 4
9. Applet 4 – Mandelbrot + Julia Playground
10. Slajd ke kroku 5
11. Applet 5 – Mandelbulb 3D Explorer
12. Závěrečný slajd

Navigace musí umožnit přímé přepnutí na libovolnou část.

---

## 3. Technologické požadavky

### 3.1 Framework

Použij:

* Vue 3
* TypeScript
* Vite
* Composition API
* `<script setup lang="ts">`

Doporučený základ:

```bash
npm create vite@latest fractal-learning-app -- --template vue-ts
```

### 3.2 Grafika a rendering

Použij kombinaci:

* HTML5 Canvas 2D pro logistickou mapu, bifurkační diagram, Mandelbrot a Julia množiny.
* WebGL / Three.js pro Mandelbulb.

Pro 3D část použij:

* `three`
* raymarching shader pro Mandelbulb, ideálně přes `ShaderMaterial`
* OrbitControls pro rotaci, zoom a pohyb kamery

Instalace:

```bash
npm install three
npm install -D @types/three
```

### 3.3 Stylování

Použij čisté CSS, CSS variables a komponentový scoped CSS. Tailwind není nutný. Pokud se rozhodneš Tailwind použít, musí být konfigurace jednoduchá a nepřebít hlavní barevnou paletu.

---

## 4. Vizuální identita

### 4.1 Barevná paleta

Povinné hlavní barvy:

* tmavě modrá: `#084681`
* zelená: `#2b7d3f`

Navržená doplňková paleta:

```css
:root {
  --color-blue-900: #042b50;
  --color-blue-800: #084681;
  --color-blue-700: #0b5fa8;
  --color-blue-100: #dcecf7;

  --color-green-800: #2b7d3f;
  --color-green-600: #3fa35a;
  --color-green-100: #dff1e4;

  --color-ink: #102033;
  --color-muted: #637083;
  --color-bg: #f5f8fb;
  --color-panel: #ffffff;
  --color-panel-soft: #edf4f8;

  --color-accent-cyan: #19a7ce;
  --color-accent-yellow: #f2c14e;
  --color-accent-orange: #f28c38;
  --color-accent-purple: #7c4dff;

  --radius-lg: 24px;
  --radius-md: 16px;
  --shadow-soft: 0 18px 45px rgba(8, 70, 129, 0.16);
}
```

### 4.2 Celkový styl

Aplikace má působit jako moderní vzdělávací interaktivní prezentace:

* světlé pozadí,
* tmavě modrý horní navigační prvek,
* bílé karty,
* zaoblené rohy,
* jemné stíny,
* vizuálně výrazné canvas/applety,
* zelená barva jako akcent pro aktivní prvky, správné stavy a důležité zvýraznění,
* modrá barva jako hlavní identitní barva,
* doplňkové barvy pouze pro datové vizualizace.

### 4.3 Typografie

Použij systémové fonty:

```css
font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

Nadpisy:

* výrazné,
* krátké,
* bez přeplněnosti.

Matematické vzorce:

* renderuj jako text v monospace nebo jednoduchém blokovém stylu,
* nemusíš integrovat KaTeX, ale pokud to uděláš, musí být bez velké složitosti.

Doporučený jednoduchý vzorečkový blok:

```html
<div class="formula">x<sub>n+1</sub> = r x<sub>n</sub>(1 − x<sub>n</sub>)</div>
```

Pozor: používej minus `−` pro matematické znaménko a en dash `–` pro větné pomlčky. Nepoužívej em dash.

---

## 5. Globální layout aplikace

### 5.1 Základní rozložení

Celá aplikace bude single page application.

Doporučená struktura:

```txt
src/
  App.vue
  main.ts
  styles/
    global.css
  data/
    sections.ts
  components/
    AppShell.vue
    ProgressNav.vue
    SlideView.vue
    FormulaBlock.vue
    PlaceholderImage.vue
    ControlPanel.vue
    AppletFrame.vue
  applets/
    LogisticMapApplet.vue
    BifurcationApplet.vue
    MandelbrotApplet.vue
    JuliaPlaygroundApplet.vue
    MandelbulbApplet.vue
  composables/
    useCanvasSize.ts
    useAnimationFrame.ts
    usePointerCanvas.ts
  utils/
    colourMaps.ts
    complex.ts
    math.ts
```

### 5.2 Hlavní App state

`App.vue` bude držet aktivní index sekce.

Sekce budou definované v `src/data/sections.ts` jako pole objektů:

```ts
export type SectionType = 'slide' | 'applet';
export type AppletKind = 'logistic' | 'bifurcation' | 'mandelbrot' | 'julia' | 'mandelbulb';

export interface SectionDefinition {
  id: string;
  type: SectionType;
  applet?: AppletKind;
  title: string;
  eyebrow?: string;
  step?: number;
  isMajorStep?: boolean;
  navLabel: string;
  content?: SlideContent;
}
```

### 5.3 Navigační bar

Navigace bude nahoře nebo dole, ideálně fixní nahoře.

Požadavky:

* zobrazuje kuličky pro všechny sekce,
* applety mají větší nebo výraznější kuličku,
* aktuální sekce je zvýrazněná zeleně,
* dokončené / předchozí sekce mohou být modré,
* slajdy jsou menší světlejší body,
* applety mají ikonu nebo číslo kroku,
* hover zobrazí název sekce,
* kliknutí přepne na sekci,
* tlačítka „Předchozí“ a „Další“.

Návrh vizuální logiky:

* Slajd: malá tečka `8px`
* Applet: větší tečka `18px`, uvnitř číslo 1–5
* Aktivní: zelená `#2b7d3f`, bílý text, jemný glow
* Neaktivní applet: modrá `#084681`
* Neaktivní slajd: světle modrá `#dcecf7`

### 5.4 Rozložení slajdu

Slajd bude mít:

* levou textovou část,
* pravou vizuální část,
* blok s klíčovou větou,
* vzoreček nebo mikrodiagram,
* tlačítko pro pokračování.

Desktop layout:

```txt
-------------------------------------------------
| Eyebrow                                       |
| H1                                            |
| text + bullets              | visual card     |
| formula / key insight       | placeholder     |
| [Pokračovat]                                  |
-------------------------------------------------
```

Mobil:

* vertikální layout,
* nejdřív text,
* potom vizualizace,
* canvas applet musí mít minimální použitelnou výšku.

### 5.5 Rozložení appletu

Každý applet bude v `AppletFrame`:

* horní lišta s názvem,
* krátká výkladová věta,
* hlavní vizualizační plocha,
* pravý nebo spodní panel ovládání,
* mini legenda,
* vysvětlení „co sledovat“.

Desktop:

```txt
-------------------------------------------------
| Název appletu + krátká věta                   |
|-----------------------------------------------|
| Canvas / 3D view             | Controls       |
|                              | Legend         |
|                              | What to watch  |
-------------------------------------------------
```

---

## 6. Přehled sekcí a obsah slajdů

## Sekce 0 – Úvodní slajd

### Název

**Od jednoduchého pravidla k nekonečné složitosti**

### Eyebrow

Matematická cesta k fraktálům

### Hlavní text

Fraktály nejsou jen pěkné obrázky. Jsou to vizualizace toho, co se stane, když jednoduché pravidlo opakujeme znovu a znovu.

V této aplikaci projdeme pět kroků:

1. jednoduchá rovnice,
2. přechod do chaosu,
3. nekonečně detailní hranice,
4. celé světy schované v jednom parametru,
5. 3D fraktální objekt.

### Klíčová věta

**Komplexita často nevzniká přidáváním pravidel, ale opakováním jednoduchého pravidla.**

### Vizualizace

Placeholder obrázek:

* abstraktní gradientová fraktální ilustrace,
* popisek: „Placeholder: koláž logistické mapy, Mandelbrotovy množiny a Mandelbulbu“.

### CTA

„Začít prvním pravidlem“

---

# Krok 1 – Logistic Map Explorer

## Sekce 1 – Slajd před appletem 1

### Název

**1. Jedna rovnice, tři světy**

### Eyebrow

Logistická mapa

### Výklad

Začneme rovnicí, která původně modelovala zjednodušený růst populace. Máme hodnotu `x`, která reprezentuje stav systému mezi 0 a 1. Parametr `r` určuje, jak silně systém roste.

Vzorec:

```html
x<sub>n+1</sub> = r x<sub>n</sub>(1 − x<sub>n</sub>)
```

Čteme ho takto:

* vezmi současný stav `xₙ`,
* vynásob ho růstovým parametrem `r`,
* zároveň ho omez faktorem `(1 − xₙ)`,
* výsledek použij jako další stav.

### Odrážky na slajdu

* Pro malá `r` systém zaniká nebo se ustálí.
* Pro větší `r` začne oscilovat.
* Pro ještě větší `r` začne působit chaoticky.
* Pravidlo se nezměnilo. Změnil se jen parametr.

### Klíčová věta

**Chaos může vzniknout i z rovnice, která má jen jeden řádek.**

### Vizualizace

Placeholder diagram:

* vodorovná osa: iterace `n`,
* svislá osa: hodnota `xₙ`,
* tři malé křivky vedle sebe:

  * stabilní hodnota,
  * oscilace mezi dvěma hodnotami,
  * chaotické skákání.

### Poznámka pro implementaci

Vizuální placeholder může být jednoduchý SVG generovaný komponentou, není nutný externí obrázek.

---

## Sekce 2 – Applet 1: Logistic Map Explorer

### Cíl appletu

Uživatel má pochopit, že změna jediného parametru může proměnit chování systému ze stabilního na chaotické.

### UI

Levá / hlavní část:

* canvas s časovou řadou hodnot `xₙ`,
* osa X = iterace,
* osa Y = hodnota `x` mezi 0 a 1,
* animovaná tečka ukazuje právě počítaný krok,
* posledních cca 120 iterací je vykresleno jako čára.

Pravý ovládací panel:

* slider `r` v rozsahu `0.0` až `4.0`, krok `0.001`, výchozí `3.2`,
* slider `x₀` v rozsahu `0.01` až `0.99`, výchozí `0.42`,
* slider rychlosti animace,
* tlačítko „Resetovat“,
* tlačítko „Náhodný start“,
* přepínač „Zobrazit posledních N bodů“.

### Doporučené přednastavené hodnoty

Přidej rychlá tlačítka:

* `r = 2.7` – stabilní bod,
* `r = 3.2` – oscilace,
* `r = 3.55` – víceperiodické chování,
* `r = 3.9` – chaos.

### Výpočtová logika

```ts
function logisticNext(x: number, r: number): number {
  return r * x * (1 - x);
}
```

Každý frame nebo tick:

1. spočítej další hodnotu,
2. přidej ji do pole,
3. omez pole na posledních 300 hodnot,
4. překresli canvas.

### Vizuální styl canvasu

* pozadí: velmi světle modré,
* osy: tlumená modrá,
* hlavní linie: `#084681`,
* aktuální bod: `#2b7d3f`,
* chaos při `r > 3.57` může být jemně zvýrazněn oranžovým popiskem.

### Dynamický interpretační box

Podle hodnoty `r` zobraz:

* `0 ≤ r < 1`: „Systém postupně zaniká.“
* `1 ≤ r < 3`: „Systém se ustálí na jedné hodnotě.“
* `3 ≤ r < 3.45`: „Systém osciluje mezi několika hodnotami.“
* `3.45 ≤ r < 3.57`: „Oscilace se větví do složitějších cyklů.“
* `r ≥ 3.57`: „Systém vstupuje do chaotického režimu.“

### Co má uživatel sledovat

* Jak rychle se systém ustálí.
* Kdy se z jedné hodnoty stanou dvě.
* Kdy se z oscilace stane chaos.
* Že rovnice je pořád stejná.

### Didaktický mini text v appletu

„Nejprve sleduj hodnotu `r = 2.7`. Potom přepni na `3.2`, `3.55` a `3.9`. Pravidlo se nemění, ale chování systému se zásadně promění.“

---

# Krok 2 – Bifurcation Explorer

## Sekce 3 – Slajd před appletem 2

### Název

**2. Když chaos dostane mapu**

### Eyebrow

Bifurkační diagram

### Výklad

V prvním kroku jsme sledovali jeden systém pro jednu hodnotu `r`. Teď uděláme něco jiného: vezmeme všechny možné hodnoty `r` a pro každou z nich se podíváme, kde systém po mnoha iteracích skončí.

Tím vznikne bifurkační diagram.

### Odrážky

* Každý svislý řez odpovídá jedné hodnotě `r`.
* Body ukazují dlouhodobé hodnoty systému.
* Nejprve vidíme jednu větev.
* Pak dvě.
* Pak čtyři.
* Pak mnoho.
* V chaosu se objevují ostrůvky řádu.

### Vzorec

Stejný jako předtím:

```html
x<sub>n+1</sub> = r x<sub>n</sub>(1 − x<sub>n</sub>)
```

Ale tentokrát ho počítáme pro mnoho hodnot `r` vedle sebe.

### Klíčová věta

**Chaos není absence struktury. Často je to struktura, kterou zatím neumíme přečíst.**

### Vizualizace

Placeholder obrázek:

* jednoduchý bifurkační diagram,
* zvýrazněná oblast prvního rozdělení na dvě větve,
* druhé zvýraznění v chaotické oblasti s malým „oknem řádu“.

---

## Sekce 4 – Applet 2: Bifurcation Explorer

### Cíl appletu

Uživatel má vidět, že přechod do chaosu má opakující se a fraktální strukturu.

### UI

Hlavní canvas:

* vykresluje bifurkační diagram,
* osa X = parametr `r`,
* osa Y = dlouhodobá hodnota `x`,
* podporuje zoom a pan,
* dvojklik resetuje pohled.

Ovládací panel:

* rozsah `r min`, `r max`, výchozí `2.5` až `4.0`,
* počet iterací před zahazováním transientu, výchozí `400`,
* počet vykreslených iterací po transientu, výchozí `160`,
* kvalita renderingu: nízká / střední / vysoká,
* tlačítko „Resetovat pohled“,
* tlačítka rychlého zoomu:

  * „První bifurkace“
  * „Cesta do chaosu“
  * „Okno řádu“

### Výpočtová logika

Pro každý pixel nebo vzorek na ose X:

1. namapuj X na hodnotu `r`,
2. začni s `x = 0.5`,
3. proveď např. 400 iterací bez kreslení,
4. proveď dalších např. 160 iterací a hodnoty kresli,
5. Y urči podle hodnoty `x`.

Pseudokód:

```ts
for (let px = 0; px < width; px++) {
  const r = map(px, 0, width, rMin, rMax);
  let x = 0.5;

  for (let i = 0; i < warmupIterations; i++) {
    x = logisticNext(x, r);
  }

  for (let i = 0; i < drawIterations; i++) {
    x = logisticNext(x, r);
    const py = map(x, 0, 1, height, 0);
    drawPoint(px, py);
  }
}
```

### Interakce

* kolečko myši: zoom k pozici kurzoru,
* tažení myší: pan,
* double click: reset,
* hover: zobraz `r` a přibližné `x`,
* klávesa `R`: reset pohledu.

### Výkon

Vykreslování může být náročnější. Použij:

* `requestAnimationFrame`,
* chunkované vykreslování po sloupcích,
* možnost snížit kvalitu,
* debounce při změně sliderů.

### Vizuální styl

* pozadí canvasu: skoro černomodré `#042b50`,
* body: gradient od světle modré přes zelenou po žlutou,
* aktivní hover kurzor: zelená s jemným průhledným svislým řezem,
* popisky os: světle modrá.

### Interpretace v panelu

Panel má vysvětlovat aktuální pohled:

* široký pohled: „Vidíš celou cestu od stability k chaosu.“
* zoom na bifurkace: „Každé rozdvojení znamená, že systém začíná oscilovat mezi více dlouhodobými hodnotami.“
* chaotická oblast: „V chaosu stále existují ostrůvky pravidelnosti.“

### Co má uživatel sledovat

* Jak se jedna větev rozdělí na dvě.
* Jak se dvě větve rozdělí na čtyři.
* Jak se vzor opakuje při přiblížení.
* Jak se v chaotické oblasti objeví pravidelná okna.

---

# Krok 3 – Mandelbrot Explorer

## Sekce 5 – Slajd před appletem 3

### Název

**3. Každý pixel jako malý experiment**

### Eyebrow

Mandelbrotova množina

### Výklad

Teď se přesuneme z reálné osy do komplexní roviny. Každý bod obrazovky si představíme jako komplexní číslo `c`. Pro každý bod spustíme stejný experiment.

Vzorec:

```html
z<sub>n+1</sub> = z<sub>n</sub><sup>2</sup> + c
```

Začínáme s:

```html
z<sub>0</sub> = 0
```

Otázka zní:

**Uteče hodnota `z` do nekonečna, nebo zůstane omezená?**

### Odrážky

* Každý pixel odpovídá jinému `c`.
* Pro každý pixel opakujeme stejný výpočet.
* Barva ukazuje, jak rychle hodnota „uteče“.
* Černá oblast znamená, že bod pravděpodobně zůstává omezený.
* Hranice množiny má nekonečně detailní strukturu.

### Klíčová věta

**Fraktál není nakreslený tvar. Je to mapa výsledků výpočtu.**

### Vizualizace

Placeholder:

* vlevo komplexní rovina s bodem `c`,
* vpravo barevný Mandelbrot,
* šipka: „jeden pixel = jeden experiment“.

---

## Sekce 6 – Applet 3: Mandelbrot Explorer

### Cíl appletu

Uživatel má zažít nekonečnou komplexitu hranice Mandelbrotovy množiny a pochopit, že vzniká z velmi jednoduchého iterovaného pravidla.

### UI

Hlavní canvas:

* vykresluje Mandelbrotovu množinu,
* podporuje zoom, pan a reset,
* zobrazuje souřadnice komplexní roviny pod kurzorem,
* při zoomování postupně přerenderuje detail.

Ovládací panel:

* slider `maxIterations`, rozsah `50` až `1500`, výchozí `300`,
* select barevné mapy:

  * „Modrá hloubka“,
  * „Zelené úniky“,
  * „Spektrum“,
  * „Černobílá struktura“,
* tlačítka:

  * „Resetovat pohled“,
  * „Přiblížit na zajímavé místo 1“,
  * „Přiblížit na zajímavé místo 2“,
  * „Přiblížit na minibrot“.

### Výchozí pohled

Komplexní rovina:

* `xMin = -2.5`
* `xMax = 1.0`
* `yMin = -1.25`
* `yMax = 1.25`

### Výpočet

Pro každý pixel:

```ts
let zr = 0;
let zi = 0;
let iteration = 0;

while (zr * zr + zi * zi <= 4 && iteration < maxIterations) {
  const zrNext = zr * zr - zi * zi + cr;
  const ziNext = 2 * zr * zi + ci;
  zr = zrNext;
  zi = ziNext;
  iteration++;
}
```

Barva:

* pokud `iteration === maxIterations`, pixel je tmavý / černý,
* jinak barva podle počtu iterací,
* použij smooth colouring, pokud to nebude příliš složité.

### Smooth colouring doporučení

```ts
const smooth = iteration + 1 - Math.log(Math.log(Math.sqrt(zr*zr + zi*zi))) / Math.log(2);
```

### Interakce

* kolečko myši: zoom na kurzor,
* drag: posun pohledu,
* double click: zoom in,
* pravý click nebo Shift + click: zoom out,
* reset tlačítkem.

### Výkon

* Pro první verzi stačí Canvas 2D.
* Při změně pohledu nejdříve vykresli nízké rozlišení a poté detail.
* Použij `ImageData` a přímou manipulaci pixelů.
* Při rychlém zoomu nepřekresluj každý mezistav v plné kvalitě.

### Vizuální styl

Barevná mapa „Modrá hloubka“:

* nízké iterace: světle modrá,
* střední iterace: `#084681`,
* vysoké iterace: zelená `#2b7d3f`,
* vnitřek množiny: téměř černá `#041f3a`.

### Informační box

Zobraz:

* aktuální střed pohledu,
* zoom level,
* maximální iterace,
* souřadnice kurzoru jako `c = a + bi`.

### Co má uživatel sledovat

* Hranice je mnohem složitější než vnitřek nebo vnějšek.
* Při zoomu se objevují podobné, ale ne identické struktury.
* Nekonečná složitost vzniká bez ručního kreslení.

---

# Krok 4 – Mandelbrot + Julia Playground

## Sekce 7 – Slajd před appletem 4

### Název

**4. Jeden bod, celý svět**

### Eyebrow

Julia množiny

### Výklad

U Mandelbrotovy množiny jsme pro každý pixel měnili parametr `c` a začínali vždy s `z₀ = 0`.

U Julia množiny uděláme opak:

* parametr `c` zůstane pevný,
* každý pixel je počáteční hodnota `z₀`,
* sledujeme, které body utečou a které zůstanou omezené.

Vzorec je stejný:

```html
z<sub>n+1</sub> = z<sub>n</sub><sup>2</sup> + c
```

Změní se ale role proměnných.

### Odrážky

* Mandelbrotova množina je mapa parametrů `c`.
* Julia množina je svět vytvořený jedním konkrétním `c`.
* Když klikneš na Mandelbrotovu množinu, vybereš jeden fraktální svět.
* Body uvnitř Mandelbrotovy množiny často dávají souvislé Julia množiny.
* Body vně často dávají rozpadlé prachové struktury.

### Klíčová věta

**Mandelbrotova množina je katalog možných Julia světů.**

### Vizualizace

Placeholder:

* vlevo Mandelbrotova množina s vybraným bodem `c`,
* vpravo Julia množina vzniklá z tohoto bodu,
* mezi nimi šipka: „parametr → svět“.

---

## Sekce 8 – Applet 4: Mandelbrot + Julia Playground

### Cíl appletu

Uživatel má pochopit vztah mezi Mandelbrotovou množinou a Julia množinami. Klíčový zážitek: pohyb kurzoru po Mandelbrotově množině v reálném čase mění Julia množinu.

### UI

Hlavní layout:

* dvě vizualizační plochy vedle sebe,
* vlevo Mandelbrot,
* vpravo Julia,
* pod nimi nebo vpravo sdílený ovládací panel.

Desktop:

```txt
---------------------------------------------
| Mandelbrotova mapa     | Julia svět        |
| canvas                 | canvas            |
---------------------------------------------
| controls + vysvětlení                      |
---------------------------------------------
```

Mobil:

* Mandelbrot nahoře,
* Julia pod ním,
* ovládání dole.

### Interakce

* pohyb kurzoru nad Mandelbrotem průběžně aktualizuje parametr `c`,
* kliknutí uzamkne aktuální `c`,
* tlačítko „Odemknout živý náhled“,
* možnost ručně zadat hodnoty `c.re` a `c.im`,
* předvolby známých Julia množin.

### Předvolby `c`

Přidej tlačítka:

1. `c = -0.8 + 0.156i` – klasická dendritická Julia množina.
2. `c = 0.285 + 0.01i` – jemná spirálovitá struktura.
3. `c = -0.4 + 0.6i` – výrazné větvení.
4. `c = -0.70176 - 0.3842i` – detailní spirály.
5. `c = -0.835 - 0.2321i` – bohatá hranice.

### Výpočet Mandelbrotu

Stejný jako v appletu 3. Stačí nižší rozlišení, protože zde slouží hlavně jako mapa parametrů.

### Výpočet Julie

Pro každý pixel v Julia canvasu:

1. pixel namapuj na počáteční komplexní číslo `z₀`,
2. parametr `c` vezmi z výběru v Mandelbrotu,
3. iteruj:

```ts
z = z * z + c;
```

4. barvi podle escape time.

### Zobrazení vybraného bodu

Na Mandelbrotově canvasu zobraz:

* zelený bod pro aktuální `c`,
* jemný kruh kolem bodu,
* popisek `c = a + bi`,
* pokud je bod uzamčený, zobraz ikonku zámku nebo text „uzamčeno“.

### Ovládací panel

Obsah:

* `c.re`, `c.im`,
* `maxIterations`,
* barevná mapa,
* přepínač „živě podle kurzoru / uzamčeno kliknutím“,
* tlačítko „reset Julia pohledu“,
* tlačítko „reset Mandelbrot mapy“.

### Informační box

Krátký text:

„Levá část není jen obrázek. Je to mapa parametrů. Každý bod vlevo určuje pravidlo, které vpravo vytvoří celý fraktální svět.“

### Co má uživatel sledovat

* Jak dramaticky se Julia množina mění při malém posunu `c`.
* Jak body blízko hranice Mandelbrotovy množiny vytvářejí nejbohatší Julia struktury.
* Jak se stejný vzorec používá dvěma různými způsoby.

### Vizuální styl

* Levý Mandelbrot může být tlumenější.
* Pravá Julia množina má být výraznější a barevnější.
* Vybraný bod vždy zeleně `#2b7d3f`.
* Pozadí panelů bílé.

---

# Krok 5 – Mandelbulb 3D Explorer

## Sekce 9 – Slajd před appletem 5

### Název

**5. Co když fraktál zvedneme do prostoru?**

### Eyebrow

Mandelbulb

### Výklad

Mandelbrotova množina žije v komplexní rovině. Mandelbulb je pokus vytvořit podobně bohatý fraktální objekt ve 3D prostoru.

Ve 2D jsme opakovali myšlenku:

```html
z<sub>n+1</sub> = z<sub>n</sub><sup>2</sup> + c
```

V 3D nemáme obyčejná komplexní čísla ve stejné podobě. Mandelbulb proto používá prostorovou variantu mocnění bodu. Bod ve 3D převedeme do sférických souřadnic, zvýšíme jeho „úhel a vzdálenost“ na mocninu a přičteme původní pozici.

Zjednodušená idea:

```html
p<sub>n+1</sub> = powerTransform(p<sub>n</sub>, power) + c
```

Typicky se používá `power = 8`, což vytváří ikonický Mandelbulb tvar.

### Odrážky

* Mandelbulb není jen 2D obrázek s hloubkou.
* Je to 3D množina bodů, které při iteraci „neutečou“.
* Protože je objekt složitý, nerenderujeme ho jako běžný model.
* Použijeme raymarching: pro každý pixel vyšleme paprsek do scény a hledáme povrch.
* Výsledek působí jako matematická socha.

### Klíčová věta

**Mandelbulb ukazuje, že fraktální pravidla mohou vytvořit objekt, který vypadá organicky, ale vzniká čistě výpočtem.**

### Vizualizace

Placeholder:

* jednoduchý 3D náhled objektu,
* schéma paprsku z kamery k povrchu,
* popisek: „Placeholder: raymarching Mandelbulb preview“.

---

## Sekce 10 – Applet 5: Mandelbulb 3D Explorer

### Cíl appletu

Uživatel má zažít finální gradaci: ze stejné filozofie iterace vznikne 3D fraktální objekt. Applet musí obsahovat skutečnou 3D vizualizaci, ne pouze placeholder.

### Povinné technické řešení

Použij Three.js a shaderový raymarching.

Nepoužívej mesh generovaný z milionů polygonů. Mandelbulb bude renderován v fragment shaderu pomocí distance estimation.

### UI

Hlavní 3D viewport:

* fullscreen nebo velký panel,
* WebGL canvas,
* rotace kamerou myší,
* zoom kolečkem,
* pan ideálně volitelně,
* objekt uprostřed scény.

Ovládací panel:

* slider `power`, rozsah `2` až `12`, výchozí `8`, krok `0.1`,
* slider `iterations`, rozsah `4` až `20`, výchozí `12`, krok `1`,
* slider `detail / epsilon`, rozsah podle implementace,
* slider `colourIntensity`,
* přepínač „automatická rotace“,
* tlačítko „Resetovat kameru“,
* tlačítka presetů:

  * „Classic bulb“ – power 8,
  * „Soft bulb“ – power 4,
  * „Sharp crystal“ – power 10,
  * „Organic coral“ – power 6.5.

### Základní Three.js struktura

Komponenta `MandelbulbApplet.vue`:

* vytvoří `scene`, `camera`, `renderer`,
* přidá fullscreen quad nebo plane před kameru,
* použije `ShaderMaterial`,
* předává uniforms:

  * `uTime`,
  * `uResolution`,
  * `uCameraPosition`,
  * `uCameraMatrix`,
  * `uPower`,
  * `uIterations`,
  * `uColourIntensity`,
  * `uLightDirection`.

Doporučení:

* Pro raymarching často stačí vykreslovat full-screen plane a počítat paprsky ve fragment shaderu.
* Kamera se může ovládat pomocí OrbitControls, ale shader musí znát pozici a orientaci kamery.

### Raymarching princip

Pro každý pixel:

1. spočítej směr paprsku z kamery,
2. postupuj po paprsku podle odhadované vzdálenosti k fraktálu,
3. když je vzdálenost menší než epsilon, považuj bod za zásah,
4. spočítej normálu pomocí gradientu distance field,
5. aplikuj jednoduché osvětlení,
6. vrať barvu.

### Mandelbulb distance estimator

Použij klasický Mandelbulb distance estimator v GLSL.

Zjednodušený shaderový pseudokód:

```glsl
float mandelbulbDE(vec3 pos) {
  vec3 z = pos;
  float dr = 1.0;
  float r = 0.0;

  for (int i = 0; i < MAX_ITERATIONS; i++) {
    r = length(z);
    if (r > 2.0) break;

    float theta = acos(z.z / r);
    float phi = atan(z.y, z.x);
    float power = uPower;

    dr = pow(r, power - 1.0) * power * dr + 1.0;

    float zr = pow(r, power);
    theta = theta * power;
    phi = phi * power;

    z = zr * vec3(
      sin(theta) * cos(phi),
      sin(phi) * sin(theta),
      cos(theta)
    );
    z += pos;
  }

  return 0.5 * log(r) * r / dr;
}
```

Poznámka: Věnuj pozornost pořadí `sin/cos` ve sférických souřadnicích. Pokud tvar vypadá špatně, uprav převod podle standardní Mandelbulb implementace:

```glsl
z = zr * vec3(
  sin(theta) * cos(phi),
  sin(theta) * sin(phi),
  cos(theta)
);
```

Druhá varianta je pravděpodobně správnější.

### Raymarching pseudokód

```glsl
float raymarch(vec3 ro, vec3 rd) {
  float totalDistance = 0.0;

  for (int i = 0; i < MAX_STEPS; i++) {
    vec3 p = ro + rd * totalDistance;
    float d = mandelbulbDE(p);

    if (d < SURFACE_EPSILON) {
      return totalDistance;
    }

    totalDistance += d;

    if (totalDistance > MAX_DISTANCE) {
      break;
    }
  }

  return -1.0;
}
```

### Osvětlení

Použij jednoduché, ale efektní osvětlení:

* diffuse light,
* ambient light,
* rim light,
* ambient occlusion aproximaci podle počtu kroků raymarchingu,
* jemné mlžení do pozadí.

Barevné ladění:

* základní materiál: hluboká modrá,
* hrany a výstupky: zelené / tyrkysové světlo,
* pozadí: radiální gradient z `#042b50` do `#084681`,
* světlé odlesky: bledě modrá / bílá.

### Kamera

Výchozí:

* objekt ve středu,
* kamera na `(0, 0, 4)` nebo podobně,
* pohled na počátek.

Interakce:

* OrbitControls,
* auto rotate volitelné,
* reset kamery.

### Výkon a fallback

Mandelbulb raymarching může být náročný.

Implementuj:

* render scale selector: `0.5`, `0.75`, `1.0`, výchozí `0.75`,
* snížení `MAX_STEPS` na slabších zařízeních,
* možnost vypnout ambient occlusion,
* jednoduchý fallback text, pokud WebGL není dostupný:

„Tento applet vyžaduje WebGL. Pro zobrazení 3D Mandelbulbu otevři aplikaci v moderním prohlížeči s podporou grafické akcelerace.“

### Informační box

Text:

„Tady už nevykreslujeme běžný model. Pro každý pixel se počítá paprsek, který hledá, kde by mohl být povrch fraktálu. Výsledek je 3D objekt definovaný pravidlem, ne polygonovou sítí.“

### Co má uživatel sledovat

* Jak se tvar mění při změně `power`.
* Jak vyšší počet iterací přidává detail.
* Jak fraktální povrch připomíná přírodní struktury.
* Že objekt není ručně modelovaný.

---

## Sekce 11 – Závěrečný slajd

### Název

**Fraktál jako způsob myšlení**

### Eyebrow

Závěr

### Výklad

Prošli jsme pět kroků:

1. jednoduchá rovnice změnila své chování podle parametru,
2. chaos se ukázal jako strukturovaný,
3. komplexní rovina vytvořila nekonečně detailní hranici,
4. jeden bod se stal celým Julia světem,
5. stejná filozofie iterace vytvořila 3D objekt.

### Klíčová věta

**Fraktály nejsou jen tvary. Jsou to stopy opakovaných pravidel.**

### Odrážky

* Iterace znamená opakované použití stejného pravidla.
* Parametry určují chování systému.
* Hranice mezi stabilitou a chaosem bývá nejzajímavější.
* Nekonečný detail může vzniknout z krátkého vzorce.
* 3D fraktál může být definován čistě matematicky.

### Závěrečný claim

„Když pochopíme fraktály, nezačneme vidět jen zvláštní obrázky. Začneme vnímat, jak může jednoduchost vytvářet složitost.“

### Vizualizace

Placeholder koláž:

* logistická mapa,
* bifurkační diagram,
* Mandelbrot,
* Julia,
* Mandelbulb.

---

## 7. Komponenty

### 7.1 `AppShell.vue`

Zodpovědnost:

* globální layout,
* navigace,
* aktivní sekce,
* přechody mezi sekcemi.

Props:

```ts
interface AppShellProps {
  sections: SectionDefinition[];
  activeIndex: number;
}
```

Events:

```ts
interface AppShellEmits {
  (e: 'navigate', index: number): void;
  (e: 'next'): void;
  (e: 'previous'): void;
}
```

### 7.2 `ProgressNav.vue`

Zodpovědnost:

* vykreslit kuličkovou navigaci,
* rozlišit slajd vs. applet,
* zobrazit aktivní sekci,
* umožnit kliknutí.

Požadované vlastnosti:

* accessible buttons,
* `aria-label` pro každou kuličku,
* keyboard focus styly,
* tooltip s názvem sekce.

### 7.3 `SlideView.vue`

Zodpovědnost:

* vykreslit výkladový slajd,
* podporovat nadpis, eyebrow, text, odrážky, vzorec, klíčovou větu, placeholder vizualizaci.

Doporučený model:

```ts
export interface SlideContent {
  title: string;
  eyebrow?: string;
  paragraphs: string[];
  bullets?: string[];
  formulaHtml?: string;
  keyInsight?: string;
  visual?: {
    type: 'placeholder' | 'svg';
    label: string;
    description?: string;
  };
  ctaLabel?: string;
}
```

### 7.4 `AppletFrame.vue`

Zodpovědnost:

* jednotný layout pro applet,
* title,
* subtitle,
* canvas slot,
* controls slot,
* info slot.

Slots:

```txt
visual
controls
info
```

### 7.5 `FormulaBlock.vue`

Zodpovědnost:

* hezky zobrazit vzoreček,
* umožnit HTML sub/sup,
* nepoužívat nebezpečný HTML, pokud není nutné.

---

## 8. Obecné interakční a UX požadavky

### 8.1 Přechody

Mezi sekcemi použij jemný přechod:

* fade,
* krátký posun nahoru,
* délka cca 180–250 ms.

Nepoužívej agresivní animace, které ruší výklad.

### 8.2 Klávesové ovládání

* šipka doprava: další sekce,
* šipka doleva: předchozí sekce,
* `R`: reset aktivního appletu, pokud applet tuto akci podporuje,
* `Space`: u animovaných appletů pause/play, pokud dává smysl.

### 8.3 Responsivita

Breakpoints:

* desktop: od 1024 px,
* tablet: 768–1023 px,
* mobile: do 767 px.

Na mobilu:

* navigační kuličky mohou být scrollovatelné horizontálně,
* applety mají být použitelné i s dotykem,
* ovládací panel jde pod vizualizaci,
* Mandelbulb může mít nižší render scale.

### 8.4 Accessibility

* Všechny ovládací prvky mají label.
* Slidery mají zobrazenou aktuální hodnotu.
* Barva nesmí být jediným nositelem informace.
* Důležité informace mají textový popis.
* Canvas má doprovodný text „co vizualizace ukazuje“.

---

## 9. Datové struktury a utility

### 9.1 Complex utility

`src/utils/complex.ts`

```ts
export interface Complex {
  re: number;
  im: number;
}

export function square(z: Complex): Complex {
  return {
    re: z.re * z.re - z.im * z.im,
    im: 2 * z.re * z.im,
  };
}

export function add(a: Complex, b: Complex): Complex {
  return {
    re: a.re + b.re,
    im: a.im + b.im,
  };
}

export function magnitudeSquared(z: Complex): number {
  return z.re * z.re + z.im * z.im;
}
```

### 9.2 Colour maps

`src/utils/colourMaps.ts`

Požadavky:

* funkce vrací RGB pro hodnotu `t` v rozsahu 0–1,
* minimálně čtyři mapy.

```ts
export interface RGB {
  r: number;
  g: number;
  b: number;
}

export type ColourMapName = 'blueDepth' | 'greenEscape' | 'spectrum' | 'mono';

export function getColour(map: ColourMapName, t: number): RGB {
  // implementace
}
```

### 9.3 Canvas resize composable

`src/composables/useCanvasSize.ts`

Požadavky:

* sleduje velikost parent elementu,
* řeší devicePixelRatio,
* vrací fyzickou i CSS velikost,
* překreslí canvas po změně velikosti.

---

## 10. Akceptační kritéria

### 10.1 Obecná

Aplikace splňuje:

* běží přes `npm run dev`,
* nemá TypeScript chyby,
* má jednotnou vizuální identitu,
* používá barvy `#084681` a `#2b7d3f`,
* obsahuje navigační kuličky,
* applety jsou v navigaci výrazně odlišeny od slajdů,
* každý applet má ovládání a výkladový text,
* všechny slajdy mají konkrétní obsah, ne lorem ipsum,
* placeholdery jsou jasně označené jako placeholdery.

### 10.2 Applet 1

* Slider `r` mění chování časové řady.
* Jsou dostupné presety stabilita / oscilace / chaos.
* Animace běží plynule.
* Uživatel vidí aktuální hodnotu `x`.

### 10.3 Applet 2

* Bifurkační diagram se vykreslí.
* Zoom a pan fungují.
* Při změně kvality se mění hustota vzorkování.
* Hover ukazuje přibližné hodnoty `r` a `x`.

### 10.4 Applet 3

* Mandelbrotova množina se vykreslí.
* Zoom a pan fungují.
* Max iterations mění detail.
* Barevné mapy fungují.
* Souřadnice kurzoru se zobrazují jako komplexní číslo.

### 10.5 Applet 4

* Levý Mandelbrot a pravá Julia množina se zobrazují současně.
* Pohyb / kliknutí v Mandelbrotu mění parametr `c`.
* Pravá Julia množina se aktualizuje.
* Předvolby `c` fungují.

### 10.6 Applet 5

* Mandelbulb je skutečně 3D WebGL vizualizace.
* Uživatel může kameru rotovat a zoomovat.
* Slider `power` mění tvar objektu.
* Slider `iterations` mění detail.
* Automatická rotace funguje.
* Existuje fallback pro chybějící WebGL.

---

## 11. Implementační priority

### Fáze 1 – kostra aplikace

1. Vite + Vue + TypeScript projekt.
2. Globální styl a barevná paleta.
3. Definice sekcí.
4. Navigační kuličky.
5. Slajdy s textovým obsahem.
6. Placeholder komponenta pro vizualizace.

### Fáze 2 – 2D applety

1. Logistic Map Explorer.
2. Bifurcation Explorer.
3. Mandelbrot Explorer.
4. Julia Playground.

### Fáze 3 – 3D Mandelbulb

1. Three.js renderer.
2. Raymarching shader.
3. OrbitControls.
4. Ovládací panel.
5. Výkonové volby.
6. Fallback.

### Fáze 4 – polish

1. Animace přechodů.
2. Lepší barevné mapy.
3. Responsivita.
4. Accessibility.
5. Finální ladění textů.
6. Test výkonu na slabším notebooku.

---

## 12. Kritické poznámky pro Claude AI

* Nepřeskakuj rovnou k efektům. Nejprve vytvoř funkční kostru aplikace.
* U Mandelbulbu nepředstírej 3D pomocí obrázku. Je nutná skutečná WebGL vizualizace.
* Slajdy nejsou doplněk. Jsou součást výukové gradace.
* Nepoužívej em dash. V českém textu používej en dash `–`.
* Nepoužívej lorem ipsum.
* Placeholdery jsou povolené jen pro statické ilustrační obrázky na slajdech, ne pro applety.
* Každý applet musí mít konkrétní interakci, ne jen statickou ukázku.
* Výkon je důležitý, ale první cíl je srozumitelná demonstrace.
* Kód piš modulárně, protože applety se budou pravděpodobně dál rozšiřovat.

---

## 13. Doporučený první prompt pro Claude Code

Zkopíruj Claude AI následující instrukci:

```txt
Vytvoř Vue 3 + TypeScript + Vite aplikaci podle následující specifikace. Nejdříve implementuj kostru: AppShell, ProgressNav, SlideView, AppletFrame, globální CSS proměnné, datovou strukturu sections.ts a všechny výkladové slajdy s placeholder vizualizacemi. Poté přidej první applet Logistic Map Explorer. Zachovej české texty, nepoužívej em dash, používej paletu #084681 a #2b7d3f. Kód piš modulárně a připrav strukturu pro dalších pět appletů, včetně budoucího Three.js Mandelbulbu.
```

Po dokončení první fáze pokračuj druhým promptem:

```txt
Navazuj na existující Vue 3 + TypeScript aplikaci. Implementuj postupně 2D canvas applety: Bifurcation Explorer, Mandelbrot Explorer a Mandelbrot + Julia Playground. Použij ImageData pro pixel rendering, podporuj zoom, pan, reset a barevné mapy. Zachovej jednotný AppletFrame a napoj všechny applety do existující navigace.
```

Třetí prompt:

```txt
Navazuj na existující aplikaci. Implementuj Mandelbulb 3D Explorer pomocí Three.js a shaderového raymarchingu. Musí jít o skutečnou interaktivní 3D vizualizaci s OrbitControls, změnou power, iterations, render scale, automatickou rotací, resetem kamery a fallbackem pro chybějící WebGL. Vizuálně použij tmavě modré pozadí, modro-zelené nasvícení a čistý ovládací panel.
```

---

## 14. Shrnutí výsledného zážitku

Výsledná aplikace má fungovat jako krátká interaktivní přednáška. Uživatel nejprve vidí jednoduchou rovnici, pak její chaotické chování, potom strukturu chaosu, následně fraktální množiny v komplexní rovině a nakonec 3D Mandelbulb.

Finální dojem má být:

**„Tohle všechno vzniklo z opakování jednoduchých pravidel.“**

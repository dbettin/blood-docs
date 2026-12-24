# Redlight

Een launcher voor macOS in [Blood](https://github.com/anomalyco/blood): apps en bestanden zoeken, rekenen, eenheden, valuta en datums omrekenen, klembordgeschiedenis, schermafbeeldingen, vensterbeheer en vragen aan Claude.

```bash
./build.sh --install
```

Dit bouwt `dist/Redlight.app`, zet hem in `/Applications` en start hem.

## Taal

Redlight volgt de taalvoorkeur van macOS: Nederlands of Engels, en Engels als geen van beide in je lijst staat. Zoeken en omrekenen verstaan altijd beide talen. Getallen en datums staan in de Nederlandse notatie (1.234,5 en 25-12-2026).

## Toestemmingen

Ze staan onder Systeeminstellingen › Privacy en beveiliging:

- **Toegankelijkheid**: voor vensterbeheer en direct plakken.
- **Volledige schijftoegang**: zonder laat macOS bestanden uit onder meer Downloads, Documenten en iCloud Drive weg uit de zoekresultaten.
- **Automatisering**: voor de prullenmand, schijven uitwerpen, donkere modus, herstarten, uitzetten en uitloggen. macOS vraagt dit de eerste keer zelf.
- **Schermopname**: om schermafbeeldingen te maken en tekst van het scherm te kopiëren.
- **Bluetooth**: om apparaten te verbinden en te verbreken. De lijst bekijken kan zonder.
- **Locatievoorzieningen**: macOS geeft de namen van wifinetwerken alleen aan apps die je locatie mogen weten. Zonder toont Redlight de netwerken die je Mac al kent. De locatie zelf gebruikt Redlight niet.

## Sneltoetsen

⌃⌥Spatie opent Redlight, ⌃⌥V de klembordgeschiedenis, ⌃⌘Spatie de emoji (in plaats van het venster van macOS) en ⌃⌥A een gesprek met Claude. De vensteracties staan in het paneel met hun toets erachter. Wijzigen kan bij Instellingen (⌘, in het paneel).

## Zoeken

Bij het openen staan de laatste vijf apps, bestanden en opdrachten onder Recent. Tijdens het zoeken komt bovenaan wat je vaak en kort geleden opende, als de naam bij je zoektekst past; alleen een naam die precies klopt gaat daar nog voor. Opdrachten van Redlight staan altijd boven de apps van macOS zelf, dus "klok" geeft eerst de klok van Redlight. Bij een typfout ("chroem") zoekt Redlight naar apps en opdrachten die erop lijken; bestanden komen uit Spotlight en moeten wel kloppen. De apps van macOS zijn ook te vinden op andere namen, zoals "notities", "taakbeheer" of "keychain"; de lijst staat in `src/core/synonyms.blood`.

## Rekenen

Naast sommen werken ook `72 f in c`, `100 usd in eur`, `over 3 weken` en `dagen tot kerst`. Alleen als je met valuta rekent, haalt Redlight de dagkoersen op bij de Europese Centrale Bank, hooguit twee keer per dag.

## Vensters

Bij Instellingen › Vensters stel je in hoeveel ruimte er rond en tussen vensters blijft, van geen tot 32 punten. Die geldt voor helften, hoeken, derden en schermvullend; centreren en bewaarde indelingen houden hun eigen maat.

Het paneel zelf veert bij openen en bij groter of kleiner worden; hoe sterk staat in `src/core/spring.blood`.

Een venster glijdt naar zijn nieuwe plek, behalve als Animaties uit staat of macOS "Verminder beweging" gebruikt. Tekent een app te traag, dan springt het venster meteen naar het einde.

## Vensterindelingen

"Vensterindeling bewaren" onthoudt waar alle vensters staan, onder een naam. Die naam is daarna een opdracht en kan bij Instellingen een sneltoets krijgen. Apps die niet open zijn, worden overgeslagen. Er passen er tien.

## Systeemopdrachten

Vergrendelen, slaapstand, beeldscherm uit, schermbeveiliging, herstarten, uitzetten, uitloggen, donkere modus, volume, schijven uitwerpen, prullenmand legen en apps afsluiten. Bij herstarten, uitzetten en uitloggen vraagt macOS zelf om bevestiging; bij de prullenmand, alle apps afsluiten en forceren druk je twee keer. "App afsluiten" toont wat er openstaat: ↩ sluit af, ⌘⌫ forceert.

## Plek en grootte

Versleep het paneel aan de bovenbalk of de onderbalk. Stippellijnen tonen het midden van het scherm en de gewone hoogte; dichtbij klikt het paneel daarop vast, en ook op de randen. Trek aan de zijkanten, de onderkant of een onderhoek voor een andere maat. Pagina's met grafieken hebben hun eigen hoogte. Redlight onthoudt alles; "Plek en grootte van Redlight" in de instellingen zet het terug.

## Activiteit

"Activiteit bekijken" toont de afgelopen minuut van processor, geheugen en netwerk, met eronder wat het meeste gebruikt. Een app en al zijn hulpprocessen zijn samen één regel, en de losse onderdelen van macOS staan bij elkaar. Procenten zijn een deel van de hele Mac: 100% is alle kernen vol, anders dan in Activiteitenweergave, waar 100% één kern is. "Op schijf" is wat niet meer in het geheugen past; dat maakt een Mac traag.

↩ of → klapt een regel met meer processen uit, ← klapt hem weer in. Zolang er iets openstaat, houdt alles zijn plek. De lijst staat op geheugen; ⌘S wisselt naar processor en terug, ⌘⌫ sluit af en ⌥⌘⌫ forceert, voor de hele groep of één proces; beide vragen het nog een keer. De grafieken lopen op de achtergrond door, de lijst alleen als hij openstaat.

## Opslag

"Opslag bekijken" meet je thuismap en de map Apps, en toont alles van groot naar klein terwijl het meten nog loopt. ↩ of → opent een map, ← of esc gaat terug, ⌘↩ toont hem in Finder en ⌘R meet opnieuw. Onder "Kan weg" staan caches, oude downloads en simulators die niet meer werken.

⌘⌫ legt iets in de prullenmand, na een tweede druk; de ruimte komt pas vrij als je die leegt. Alleen onbruikbare simulators gaan meteen voorgoed weg. Je hoofdmappen, `.ssh` en de meeste mappen in Bibliotheek weigert Redlight weg te gooien.

## Klok

Typ in het zoekveld "timer 10 min pasta", "wekker 7:30" of "tijd in Tokio". De pagina "Klok en timers" toont wat er loopt, een stopwatch en de tijd in 56 steden. Een timer gaat af met een geluid en een melding rechtsboven, ook als het paneel dicht is. Slaapt je Mac, dan gaat hij af zodra die wakker wordt; staat Redlight uit, dan gebeurt dat bij de volgende start.

## Bluetooth en wifi

"Bluetooth bekijken" toont gekoppelde apparaten met hun batterij; ↩ verbindt of verbreekt. "Wifi bekijken" toont netwerken; ↩ wisselt. Voor een nieuw netwerk met wachtwoord opent Redlight de wifi-instellingen van macOS.

## Kleuren

"Kleur van het scherm pakken" opent de loep van macOS en zet de kleur als hex op je klembord. Eerdere kleuren blijven bewaard; ⌘↩ kopieert RGB en ⌘L HSL. Typ je een kleur zoals `#FF453A`, dan zie je hem in alle drie de schrijfwijzen.

## Woordenboek

"betekenis fiets" of "define house" zoekt een woord op in de woordenboeken van macOS. Welke dat zijn, kies je in de app Woordenboek.

## Over deze Mac

Model, chip, geheugen, serienummer, accuconditie en IP-adres; ↩ kopieert. Alles komt van je Mac zelf.

## Poorten

"Open poorten bekijken" of "poort 3000" toont welk programma waar luistert. ↩ sluit het af na een tweede druk; stopt het niet, dan kun je het daarna forceren. ⌘↩ opent de poort in je browser.

## Snelkoppelingen

`gh redlight` zoekt op GitHub, `g` op Google, `yt` op YouTube en `gm` op Google Maps. Het zoekwoord alleen opent de site, behalve als het één letter is. Onder andere zoekresultaten staat altijd de eerste zoeklink, standaard Google.

Een eigen link maak je bij "Snelkoppelingen beheren": typ een naam, een zoekwoord en de link, zoals `GitHub gh https://github.com/search?q={query}`. Zonder `{query}` opent hij gewoon. Dezelfde naam vervangt de vorige, ⌘⌫ verwijdert.

## Klembord

De laatste 200 teksten en afbeeldingen (tot 20 MB per stuk) staan onversleuteld in `~/Library/Application Support/Redlight`, alleen leesbaar voor jou. Met ⌘P zet je een item vast; dat telt niet mee en blijft staan als je de geschiedenis wist. Wat een wachtwoordmanager als geheim markeert, wordt niet bewaard.

## Schermafbeeldingen

⌃⌥S toont je recente schermafbeeldingen met een voorbeeld; ↩ plakt de gekozen afbeelding. ⌃⌥4 maakt een nieuwe op het klembord. ⌃⌥R kopieert de tekst uit een deel van het scherm, en ⌘T die uit de gekozen afbeelding. Dat lezen gebeurt op je Mac zelf.

## Claude

⌃⌥A opent een gesprek; in het zoekveld stuurt ⇥ je zoektekst meteen als vraag. ↩ zonder tekst plakt het antwoord, ⌘↩ kopieert het, ⌘N begint opnieuw en esc stopt. Voor gekopieerde tekst zijn er de opdrachten samenvatten, vertalen, herschrijven en uitleggen.

Dit werkt via [Claude Code](https://claude.com/claude-code) op je Mac, met de login die daar al staat, en telt mee voor je gebruik. Er gaat alleen iets naar Anthropic als je zelf een vraag stelt of zo'n opdracht kiest: de vraag, het gesprek tot dan toe en bij een opdracht de gekopieerde tekst. Claude heeft daarbij geen toegang tot je bestanden. Het gesprek staat alleen in het geheugen. Het model kies je bij Instellingen.

## Icoon

`icon/icon.swift` tekent de lagen, `icon/Redlight.icon` voegt ze samen (ook te openen in Icon Composer). Na een wijziging maakt `./icon/build.sh` het icoon opnieuw; daarvoor is Xcode nodig, voor de app zelf niet.

## Ontwikkelen

De code staat in `src/` en bestaat uit twee delen:

- `core/` is de kern: paneel, zoeken naar apps en bestanden, sneltoetsen, instellingen en voorbeeld. De kern kent geen enkele plugin bij naam.
- `plugins/` heeft een map per plugin: `clipboard`, `calculator`, `shots`, `windows`, `claude`, `system`, `activity`, `links`, `emoji`, `confetti`, `storage`, `clock`, `bluetooth`, `wifi`, `color`, `dictionary`, `about` en `ports`. Elke plugin is bij Instellingen › Plugins uit te zetten; zijn opdrachten, sneltoetsen en instellingen verdwijnen dan mee.

Een plugin beschrijft wat er moet staan (regels, een kaart, een voorbeeld, knoppen, instellingen) met de typen uit `core/contract.blood`; de kern tekent en bedient het. Een nieuwe plugin krijgt een eigen map en een regel in `plugins/plugins.blood`. Plugins worden meegebouwd en zijn niet los te installeren.

Het voorbeeld tekent plaatjes op een manier die alleen op Apple-chips klopt (zie `Cg.draw` in `src/core/mac.blood`). `./run.sh` bouwt de app en opent meteen het paneel, `blood test` draait de tests, `blood check` controleert de typen.

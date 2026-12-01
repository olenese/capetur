# capetur.no

Statisk nettside for Cape Town-turen 17. mars – 8. april 2027. Ren HTML/CSS/JS, ingen byggesteg.

## Struktur

```
index.html              sideoppsett
style.css               utseende
app.js                  nedtelling, reiseplan, idébank, dagbok
data/reiseplan.json     dagene i turen (manglende datoer vises som «Åpen dag»)
data/ideer.json         idébanken
data/dagbok.json        dagbokinnlegg (tom liste til turen starter)
data/dagbok.eksempel.json  mal for et innlegg
assets/img/             bilder til dagboka
CNAME                   capetur.no
```

## Redigere innhold

**Reiseplan** – ett objekt per dag:

```json
{ "date": "2027-03-19", "title": "Taffelberget", "where": "Table Mountain", "text": "…", "tags": ["Tur"] }
```

Hemmelig dag – vises som `? ? ?` med stjernehimmel:

```json
{ "date": "2027-03-26", "secret": true }
```

Valgfritt: `"teaser": "Pakk noe varmt til morgenen."` for et lite hint.
Ikke skriv noe annet om hemmelige dager i repoet før de skal avsløres – alt som committes er synlig i et offentlig repo og i git-historikken.

**Idébank** – `id` må være unik. Avkrysning lagres i nettleseren (localStorage), per enhet. Sett `"done": true` i JSON for å krysse av for alle.

**Dagbok** – genereres automatisk fra det private repoet `capetur-bilder` (bilder krympes og GPS fjernes). Ikke rediger `data/dagbok.json` eller `bilder/` for hånd – de overskrives.

## Publisere på GitHub Pages

1. Push til `olenese/capetur` (branch `main`).
2. Repo → **Settings → Pages** → Source: *Deploy from a branch*, `main` / `/ (root)`.
3. Custom domain: `capetur.no` → Save. Huk av **Enforce HTTPS** når sertifikatet er klart (kan ta opptil en time).

### DNS hos domeneleverandøren

| Type  | Navn  | Verdi |
|-------|-------|-------|
| A     | @     | 185.199.108.153 |
| A     | @     | 185.199.109.153 |
| A     | @     | 185.199.110.153 |
| A     | @     | 185.199.111.153 |
| AAAA  | @     | 2606:50c0:8000::153 |
| AAAA  | @     | 2606:50c0:8001::153 |
| AAAA  | @     | 2606:50c0:8002::153 |
| AAAA  | @     | 2606:50c0:8003::153 |
| CNAME | www   | olenese.github.io. |

Anbefalt: verifiser domenet under GitHub → Settings → Pages (konto-nivå) for å hindre domain takeover.

## Teste lokalt

```sh
python3 -m http.server 8000
```

Åpne http://localhost:8000 (fetch av JSON fungerer ikke fra `file://`).

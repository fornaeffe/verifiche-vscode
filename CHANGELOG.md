# Novità

## 0.3.0 — 2026-12-05

- Usa `{{totale_punti}}` nel testo YAML per mostrare il totale della traccia
  nella posizione scelta. Rimosso il totale automatico a fondo verifica.

## 0.2.0 — 2026-12-05

- Serve VS Code desktop 1.147.0 o successivo.
- Tipo **Associazione**: consegna e colonne `## Sinistra` / `## Destra`, con
  template d'esempio, punti di collegamento e spazio centrale per le linee sulla
  stampa. Validazione della struttura e supporto in anteprima, selettore e PDF.
- Stile strutturale di Associazione incluso anche con CSS personali preesistenti,
  senza sovrascrivere i file della cartella dati.
- Nell’anteprima le icone dei riferimenti restano allineate all’inizio di ogni
  esercizio anche con lo zoom. Si nascondono se manca spazio o se si
  sovrapporrebbero, poi ricompaiono quando c’è spazio.
- Per lo sviluppo, TypeScript usa `module: preserve`, la risoluzione dei moduli
  `bundler` e la dichiarazione esplicita dei tipi Node.

## 0.1.6 — 2026-10-22

- Riferimenti ai sorgenti nell’anteprima: occorrenza YAML e variante Markdown,
  riuso delle schede aperte e modalità fissata alla verifica durante la modifica.
  Un’icona sovrapposta al foglio apre un dialog con i due collegamenti.
- CodeLens **Mostra nell’anteprima** per ciascun esercizio YAML, con evidenziazione
  dell’occorrenza e segnalazione delle omissioni nella traccia corrente.

- Aggiornamento di `markdown-it` a 14.3.3 per correggere i rallentamenti quadratici
  nel parsing HTML e dei riferimenti a link.

## 0.1.5 — 2026-10-15

- Gruppi con `ordine_casuale: true`, anche annidati: scelta del riordino durante
  l’export PDF, seme automatico o riutilizzato, copia del seme e nomi PDF distinti
  per generazione. CLI con `--shuffle` e `--seed`.

## 0.1.4 — 2026-10-15

Prima release pubblica.

- Esercizi e verifiche in Markdown/YAML, con cinque tipi di esercizio, varianti,
  tracce differenziate e punteggi.
- Anteprima nell’editor ed esportazione delle tracce in PDF A4 tramite Chromium.
- Manuale d’uso offline con tutorial, guide, riferimento dei formati, comandi e
  impostazioni, risoluzione dei problemi e uso degli agenti sui contenuti.
- Comando **Verifiche: Apri guida**, disponibile anche senza documenti dati aperti.
- Esempi sintetici dei cinque tipi di esercizio e di una verifica completa.
- Supporto tramite Discussions e Issues del repository GitHub.
- Documentazione di sviluppo e distribuzione conservata soltanto nel repository.
- Creazione guidata di una cartella dati nuova o vuota, con Git locale facoltativo,
  stile personalizzabile e supporto alla posizione configurata dei contenuti.
- Stile incluso comune al setup, all’anteprima e all’export, con impaginazione
  dei tipi VF ed Etichettare anche nelle schede delle varianti.

Il changelog inizia dalla prima release pubblica 0.1.4; le precedenti versioni dei
pacchetti locali non sono ricostruite retroattivamente.
[Manuale](docs/README.md) · [Supporto](SUPPORT.md).

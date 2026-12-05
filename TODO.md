# Attività aperte

## Previsioni del piano iniziale ancora parziali

Revisione del 15 ottobre 2026: confronto tra
[PIANO-VSCODE.md](docs/archivio-implementazione/PIANO-VSCODE.md) e sorgenti.
Le checkbox delle fasi non esaurivano tutti i dettagli dei contratti. Queste attività
registrano le differenze; non sono state implementate in questa revisione.

- [ ] **Scansioni cancellabili e risultati obsoleti** (piano §3): completare progresso
  e cancellazione per le scansioni lunghe, in particolare rinomina variante e
  migrazione, e scartare i risultati delle richieste superate. Il controllo globale
  e la ricerca utilizzi hanno già controlli di cancellazione; `enumerate` non riceve
  un token, `renameVariant` e il motore di migrazione non espongono cancellazione,
  il completamento non verifica token/versione dopo le letture asincrone.
- [ ] **Snapshot condiviso tra anteprima ed export** (piano §4.5, F5): completare
  la coerenza dei sorgenti e delle risorse tra quanto mostrato e quanto stampato,
  comprese immagini e stili che cambiano durante l’operazione. L’anteprima conserva
  uno snapshot, ma `pdf` in `src/commands.ts` ne acquisisce uno nuovo e `src/pdf.ts`
  carica successivamente le risorse dal disco. Preservare il supporto ai buffer non salvati.
- [ ] **Cursore sui campi da compilare** (piano §§4.1–4.3, F4): dopo inserimento
  di blocco, creazione esercizio o aggiunta variante portare il cursore al campo
  utile; dopo aggiunta traccia rendere subito modificabile il nuovo ID. Ora i comandi
  aprono il documento, selezionano l’inizio del blocco o lasciano il cursore dov’era.
- [ ] **Cartella contestuale per un nuovo esercizio** (piano §4.2, F4): usare la
  cartella contestuale selezionata se pertinente, altrimenti la radice esercizi.
  `addBlock` propone sempre `esercizi/nuovo-esercizio.md` alla finestra di salvataggio.
- [ ] **Chiudere il selettore passando a un documento estraneo** (piano §4.5, F5):
  annullare la scelta senza applicarla anche quando si attiva un file fuori dai
  contenuti, mantenendo identificabile l’ultima anteprima. `active` in
  `src/extension.ts` chiama `Preview.show` solo per documenti pertinenti e negli
  altri casi lascia aperta la modalità di scelta.

## Collaudi e distribuzione ancora da documentare

Le prove generali di drop esercizi, drop/incolla immagini e annullamento/ripristino,
e il confronto qualitativo di fluidità sono stati confermati dall’utilizzatore.
I casi sotto non hanno ancora un esito specifico registrato; non indicano difetti accertati.
Usare fixture sintetiche e profili isolati per le prove tecniche.

- [ ] **Dialoghi nativi di creazione cartella dati**: registrare la selezione reale
  della cartella genitore/vuota e l'apertura nella nuova finestra, anche su macOS/Linux.
  Creazione, annullamenti dei dialoghi ed errori sono coperti nel vero Extension Host
  con dialoghi iniettati; apertura/annullamento del primo menu provati con CDP.
- [ ] **Finestra nativa di creazione esercizio** (F1/F4): registrare la prova di
  selezione cartella/nome (anche con nome proposto configurato), annullamento senza file o riferimento residuo e recupero
  da errore parziale. La funzionalità è implementata; l’ultimo checkpoint la lasciava
  al collaudo specifico dell’utilizzatore.
- [ ] **Rinomina/spostamento di una cartella da Explorer** (F3): verificare gli
  aggiornamenti degli utilizzi, i documenti non salvati, collisioni e undo multi-file;
  includere lo spostamento fuori dalla radice esercizi e il relativo avviso.
  La prova registrata nell’Extension Host copre la rinomina di un file, non la cartella.
- [ ] **Primo setup Chromium da installazione vuota** (F5): provare il comando
  dell’estensione con cache separata inizialmente vuota, l’export successivo e il
  funzionamento offline dopo il setup. I PDF precedenti usavano Chromium già presente.
- [ ] **Scorciatoia chimica e pacchetto aggiornato**: registrare la prova sulla
  tastiera fisica dell’utilizzatore e su macOS/Linux; installare il VSIX aggiornato
  e verificarlo nel profilo ordinario. Creato il pacchetto 0.1.5 durante la preparazione
  della release; i test Windows con CDP sono riusciti anche sul VSIX estratto,
  senza installazione nel profilo ordinario.

## Completato

- [x] **Preparazione release 0.3.0** (5 dicembre 2026). Manifest, lockfile e
  changelog allineati per il segnaposto `{{totale_punti}}` (`994034a`). Superati
  `npm ci`, controllo documentale, 45 test di dominio, build ed Extension Host
  su VS Code 1.147.0 per Windows, dal checkout e dal VSIX estratto. Nel VSIX
  verificati versione, manuale ed esclusioni. La CLI del pacchetto valida gli
  esempi e ha prodotto tre PDF sintetici con i totali attesi (5 e 3 punti) e
  una traccia senza totale. L’audit di produzione segnala una vulnerabilità
  di gravità bassa in KaTeX. Distribuzione e collaudi manuali restano aperti.

- [x] **Totale dei punti nel testo della verifica**: `{{totale_punti}}` mostra
  il totale della traccia in contenuti, istruzioni e testi differenziati.
  Rimosso il footer automatico. Superati i test di dominio, la build, il controllo
  documentale e la suite Extension Host su VS Code 1.147.0 per Windows.
  Verificato il testo di tre PDF sintetici con e senza segnaposto.

- [x] **Preparazione release 0.2.0** (5 dicembre 2026). Manifest e lockfile
  allineati, changelog datato basato sugli ultimi tre commit. Superati `npm ci`,
  controllo documentale, 43 test di dominio, build ed Extension Host su Windows
  con VS Code 1.147.0, sia dal checkout sia dal VSIX estratto. Nel pacchetto
  verificati versione, manuale ed esclusioni. La CLI distribuita valida gli
  esempi sintetici. L’audit delle dipendenze di produzione segnala una
  vulnerabilità di gravità bassa in KaTeX. Distribuzione e collaudi manuali
  restano aperti.

- [x] **Risoluzione moduli TypeScript** (5 dicembre 2026): configurati
  `module: preserve`, `moduleResolution: bundler` e i tipi di Node espliciti.
  Superati i 43 test di dominio, la build con TypeScript 5.9.3 e il controllo
  dei tipi con TypeScript 6.0.3. Superata la suite Extension Host su VS Code
  1.147.0 per Windows.

- [x] **Tipo Associazione** (10 novembre 2026): consegna e sezioni Markdown
  `## Sinistra` / `## Destra` con elenchi indipendenti, enfasi e formule in linea;
  template con esempi, punti verso il centro e spazio per le linee sulla stampa.
  Diagnostica delle strutture non valide nell'esercizio e nella verifica;
  anteprima, selettore varianti e PDF condividono il rendering. CSS strutturale
  incluso prima dello stile dei dati, senza scrivere nelle cartelle esistenti.
  Manuale ed esempi aggiornati: sei esercizi per traccia, totale ancora 10 punti.
  Superati 43 test, build, controllo documentale, CLI sugli esempi ed Extension
  Host Windows VS Code 1.100.0; controlli Chromium su colonne, testo su più righe,
  formule, punti, selettore e personalizzazione CSS. PDF sintetici A4 ispezionati:
  anteprima ed export hanno stesso testo e numero di pagine. Verificata la presenza
  dei nuovi asset nell'elenco dei file distribuibili. Nessun nuovo VSIX,
  installazione nel profilo ordinario, collaudo macOS/Linux, commit o push.

- [x] **Preparazione release 0.1.6** (22 ottobre 2026): manifest e lockfile
  allineati, changelog datato; `markdown-it` aggiornato da 14.3.2 a 14.3.3
  per GHSA-gfr2-rv44-r23c e GHSA-vfgh-jcmw-g37q. Rimane soltanto la segnalazione
  bassa nota di KaTeX, senza aggiornamenti major. Stabilizzate le attese del test
  di navigazione rispetto all’HTML aggiornato della modalità fissata.
  Superati `npm ci`, 39 test, build, controllo documentale ed Extension Host
  Windows VS Code 1.100.0. Generato `verifiche-vscode-0.1.6.vsix`, conservando
  il pacchetto precedente in `test-results/`; verificati versione, risorse,
  documenti distribuiti ed esclusioni. Superata l’intera suite sul VSIX estratto,
  inclusi dialog, navigazione, riuso schede, chiusure, PDF e resa schermo/stampa;
  la CLI inclusa valida gli esempi senza errori o avvisi. Hash SHA-256 registrato
  nel report di preparazione in `test-results/`. Restano i collaudi manuali sopra;
  nessuna installazione ordinaria, pubblicazione, creazione di tag, commit o push.

- [x] **Navigazione tra anteprima e sorgenti** (22 ottobre 2026): riferimenti
      per occorrenza con percorso e variante effettiva/default, collegamenti al YAML
      e alla variante Markdown con riuso delle schede aperte; CodeLens inverso accanto
      a Prima/Dopo. Modalità fissata con aggiornamenti dei contenuti e ritorno a Segui
      editor regolato da attivazione documenti e chiusura schede; casi nel manuale.
      Un solo pulsante icona sovrapposto al bordo interno destro del foglio per
      esercizio, con dialog dei due comandi su righe separate e nessuna colonna
      riservata. Controlli esterni agli iframe e assenti dai PDF.
      Verificati 39 test, build, controllo documentale ed Extension Host Windows
      VS Code 1.100.0 con clic CDP nei due sensi, CodeLens, schede riutilizzate,
      esercizi ripetuti/annidati/omessi e chiusure. Verificati anche icone interne
      al foglio a tutta larghezza, dialog nei limiti del pannello, comandi su due
      righe, chiusura con Esc/clic esterno e ripristino del focus. Nessun indice aggiunto.
      Manuale, architettura e contratto iniziale aggiornati. Restano da provare il
      flusso nell’uso quotidiano e su macOS/Linux; nessun nuovo VSIX creato o installato.
      Il 5 dicembre 2026 le icone sono state ancorate al bordo superiore degli
      esercizi e vengono nascoste quando lo spazio è insufficiente. Verificati
      allineamento con zoom, dimensione fissa e ricomparsa nella webview di VS Code
      1.100.0 su Windows e in Chromium 153 con fixture sintetiche. Superati anche
      43 test, build e controllo documentale.
      La versione minima è stata poi portata a VS Code 1.147.0, che include
      lo zoom nelle coordinate della webview. Rimosso il ramo di compatibilità.
      Superati 43 test, build, controllo documentale ed Extension Host su Windows
      con VS Code 1.147.0, inclusi allineamento e visibilità al ridimensionamento.

- [x] **Preparazione release 0.1.5** (15 ottobre 2026): versione coerente in
  manifest e lockfile, changelog datato per i gruppi riordinabili casualmente.
  Eseguiti `npm ci`, controllo documentale, 38 test, build ed Extension Host
  VS Code 1.100.0 su Windows. Generato `verifiche-vscode-0.1.5.vsix` e verificati
  contenuti, versione e collegamenti del manuale distribuito; superata l’intera
  suite anche sul pacchetto estratto, inclusi menu di riordino reali, semi,
  nomi PDF, webview e controlli Chromium schermo/stampa. La CLI del pacchetto
  valida gli esempi sintetici senza errori o avvisi. `npm audit` conferma la
  vulnerabilità bassa nota di KaTeX (GHSA-238p-pmpm-9mq7); dipendenze invariate.
  Restano aperti i collaudi manuali sopra. Nessuna installazione nel profilo
  ordinario, prova macOS/Linux, pubblicazione, creazione di tag, commit o push.
- [x] **Gruppi riordinabili casualmente** (15 ottobre 2026):
  `ordine_casuale` booleano, figli diretti e sottogruppi atomici; riordino
  indipendente dei gruppi annidati abilitati, su copia dello snapshot.
  Export originale, casuale con nuovo seme o riuso di un seme; riepilogo con
  **Copia seme**, PDF `traccia-<id>.seme-<seme>.pdf` e CLI `--shuffle`/`--seed`.
  Aggiornati manuale, riferimento, CLI, architettura, piano e changelog.
  Superati 38 test, build, controllo documentale ed Extension Host VS Code
  1.100.0 su Windows, inclusi menu reale con CDP, annullamento, validazione,
  buffer non salvati, nomi PDF e sovrascrittura. Verificata anche la CLI reale;
  testo e resa dei PDF sintetici controllati: ordine, numerazione, omissioni,
  sottogruppi, A4 e totale invariato. Nessun nuovo VSIX, installazione nel profilo
  ordinario, collaudo manuale dell’utilizzatore, commit o push.
- [x] **Preparazione della prima release pubblica 0.1.4** (15 ottobre 2026):
  changelog unificato e datato, versioni di manifest e lockfile coerenti.
  Eseguiti `npm ci`, controllo documentale, 31 test, build e suite Extension Host
  VS Code 1.100.0 su Windows. Ricreato il VSIX, conservando il precedente;
  verificati i file inclusi e i collegamenti del manuale, ripetuta con successo
  la suite sul pacchetto estratto, inclusi webview, PDF e controlli Chromium
  schermo/stampa. `npm audit` segnala una vulnerabilità bassa in KaTeX
  (GHSA-238p-pmpm-9mq7); dipendenze non modificate in questa preparazione.
  Restano aperti i collaudi manuali sopra elencati. Nessuna installazione manuale,
  prova macOS/Linux, pubblicazione, creazione di tag, commit o push eseguiti.
- [x] **Manuale d’uso e guida offline**: README sintetico, tutorial, guide per
  compito, riferimento Markdown/YAML e comandi/settings, problemi, uso degli
  agenti sui contenuti ed esempi dei cinque tipi. Comando **Verifiche: Apri guida**
  senza documento dati attivo e richiamo nel README generato dal setup.
  Supporto su GitHub Discussions/Issues. Superati controllo documentale,
  31 test, build ed Extension Host VS Code 1.100.0 su Windows, anche sul VSIX
  estratto; controllati collegamenti locali/case e separazione dai documenti
  di sviluppo. Esempi validati ed esportati in due PDF da 10 punti.
  Creato un VSIX di prova, senza nuova release, installazione nel profilo ordinario,
  commit o push. Nessun nuovo collaudo macOS/Linux.
- [x] **Documentare la produzione del file installabile**:
  [procedura VSIX](docs/distribuzione.md) con prerequisiti, verifiche, contenuti
  inclusi/esclusi e prova isolata. [CONTRIBUTING](CONTRIBUTING.md), architettura,
  CLI, distribuzione, istruzioni di sviluppo e archivio restano solo nel repository.
- [x] **Creazione cartella dati e CSS pulito**: comando nuovo/vuoto, Git locale
  facoltativo senza commit/remoti, `.gitkeep`, README e `.gitignore`, nessuna
  sovrascrittura, annullamenti prima delle scritture e dettagli degli errori parziali.
  Configurazione dei contenuti annidati validata e conservata nella nuova cartella.
  Unico CSS incluso/copiato, senza regole e classi legacy; risposte VF/Etichettare
  corrette anche nelle schede esercizio/selettore. PDF e anteprima usano il CSS della
  radice workspace. Superati 29 test di dominio, build, Extension Host VS Code 1.100.0
  e controlli Chromium sui cinque tipi; PDF A4 sintetici ispezionati e confrontati.
  Creato il VSIX 0.1.4 e ripetuta l'intera suite sul pacchetto estratto, senza dipendenze
  dal checkout del sorgente. Collaudo dei dialoghi nativi distinto sopra.
- [x] **Aggiornamenti sulle sole dipendenze attive** (piano §3, F2/F5): anteprima,
  selettore varianti e diagnostica dei documenti visibili seguono i propri riferimenti,
  compresi file mancanti, allegati e stile personalizzato. Gli eventi estranei non
  rilanciano anteprima o diagnosi; gli insiemi cambiano con i riferimenti correnti,
  senza grafo globale. Superati 24 test di dominio, build ed Extension Host su
  VS Code 1.100.0: buffer non salvati, due radici, modifiche estranee, creazione e
  cancellazione delle dipendenze, immagini/stili, selettore e pannello chiuso.
  Nessun nuovo VSIX creato o installato.
- [x] **Popolamento automatico delle nuove tracce**: prima variante non vuota libera nell’ordine del file, contando tutte le tracce e gli usi effettivi di `default`. Gli usi ripetuti dello stesso esercizio riservano varianti distinte nell’ordine dei blocchi, anche annidati; esaurite le varianti, assegnazione esplicita `''`. Verificati test di dominio, build ed Extension Host con buffer non salvati, esaurimento, annulla/ripristina e assenza di modifiche parziali su esercizi mancanti o malformati. Nessun nuovo VSIX creato o installato.
- [x] Gli esercizi aggiunti tramite comando o drop ricevono `punti: 1`, salvo nei gruppi con punteggio (anche `0`, inclusi gli antenati). Opzione `verifiche.defaultExercisePoints` nei settings, attiva per default. Verificati test di dominio, build ed Extension Host con cambio impostazione e annulla/ripristina.
- [x] Inserimento formula chimica con `Ctrl+K`, poi `Ctrl+Alt+H` (`Cmd+K`, poi `Cmd+Alt+H` su macOS): aggiunge `$\ce{}$` con il cursore tra le parentesi graffe. Verificati assenza di conflitti predefiniti e pressione effettiva della sequenza su Windows.
- [x] Esporre in settings i nomi di default e il percorso di output: cinque opzioni
  documentate nel [riferimento delle impostazioni](docs/riferimento/comandi-impostazioni.md#impostazioni).
  Verificati 21 test di dominio, build ed Extension Host su VS Code 1.100.0 con
  due cartelle workspace, modifiche senza riavvio ed export PDF reali.

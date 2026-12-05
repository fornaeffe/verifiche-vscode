# Anteprima, stile e PDF

[Indice del manuale](../README.md)

## Consultare l’anteprima

L’anteprima segue il documento dati attivo: mostra le varianti di un esercizio
oppure la traccia selezionata di una verifica. Si può chiudere e riaprire con
**Verifiche: Apri anteprima**. `verifiche.autoPreview: false` disattiva l’apertura automatica.
I contenuti non salvati partecipano al rendering.

**Mostra riferimenti** aggiunge un piccolo pulsante **ⓘ** vicino al bordo destro
interno del foglio, all’altezza di ogni esercizio. Il pulsante apre un dialog con
numero, percorso, variante effettiva e i due comandi su righe separate; «da default»
indica un’assegnazione ereditata. Puoi raggiungere il pulsante con Tab e aprirlo
con Invio o Spazio. Esc o un clic all’esterno chiudono il dialog.

Il foglio usa tutta la larghezza disponibile anche con i riferimenti visibili.
Se il pannello si restringe al punto che le icone si sovrapporrebbero, i pulsanti
scompaiono e ricompaiono automaticamente quando c’è spazio.
Pulsanti e dialog sono strumenti sovrapposti dell’anteprima, assenti dai PDF.

- **Vai al riferimento YAML** seleziona l’esatta occorrenza nella verifica,
  anche per esercizi ripetuti o gruppi annidati.
- **Apri variante** apre il Markdown sul delimitatore della variante mostrata.
- Il CodeLens **Mostra nell’anteprima**, accanto a quelli di inserimento sopra
  ciascun esercizio YAML, scorre alla sua rappresentazione e la evidenzia.
  Se è omesso nella traccia corrente, un messaggio invita a scegliere un’altra traccia.

I collegamenti riutilizzano una scheda del file già aperta, anche in un altro
gruppo editor. Aprendo il sorgente dall’anteprima, questa resta fissata alla
verifica e alla traccia, continuando ad aggiornarsi durante le modifiche.
L’intestazione segnala la modalità e offre **Segui editor** per terminarla.

| Azione durante la modalità fissata                                            | Comportamento                                                          |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Passare tra la verifica e gli esercizi aperti dai suoi collegamenti           | Resta fissata                                                          |
| Chiudere uno di più esercizi raggiunti                                        | Resta fissata finché ne rimane uno aperto                              |
| Chiudere l’ultimo esercizio raggiunto                                         | Torna a seguire l’editor                                               |
| Chiudere la verifica                                                          | Segue il documento dati attivo; se assente chiude il pannello          |
| Attivare un altro file verifica o esercizio                                   | Segue il nuovo documento                                               |
| Attivare un file estraneo ai contenuti                                        | Termina la modalità fissata e conserva l’ultima anteprima identificata |
| Spostare il focus sul pannello o sulla barra laterale                         | Resta fissata                                                          |
| Aprire esplicitamente un’anteprima, il selettore varianti o usare il CodeLens | Torna alla modalità ordinaria per il documento richiesto               |
| Chiudere il pannello                                                          | Termina la modalità fissata                                            |

Se i sorgenti cambiano mentre si segue un collegamento, l’anteprima viene
aggiornata e può chiedere di ripetere il comando.

Nella verifica il menu in alto cambia traccia. Il selettore varianti è una modalità
temporanea dello stesso pannello: conferma con **Usa …** o **Nessuna assegnazione**,
oppure annulla con **Annulla (Esc)**. Chiudi esplicitamente il selettore prima
di passare ad attività estranee: il passaggio a un file fuori dai contenuti può lasciarlo aperto.

## Installare Chromium ed esportare

Per stampare occorre Chromium. Se manca, usa **Verifiche: Installa Chromium per i PDF**:
il download richiede Internet. Dopo il setup l’esportazione usa risorse locali.

Apri la verifica e seleziona la traccia nell’anteprima:

- **Esporta PDF** / **Verifiche: Esporta traccia PDF**: traccia corrente.
- **Tutti i PDF** / **Verifiche: Esporta tutti i PDF**: tutte le tracce dichiarate,
  inclusa la pubblica.

Con le impostazioni predefinite, `contenuti/verifiche/scienze/acqua.yaml` produce
`output/scienze/acqua/traccia-prova.pdf`, `traccia-1.pdf`, ecc.
L’ID della traccia determina il nome del PDF; `etichetta` ne cambia il testo visibile.
Le cartelle vengono create e i PDF omonimi sovrascritti. **Apri cartella** nel
messaggio finale mostra la destinazione. File di precedenti tracce eliminate
non vengono rimossi automaticamente.

`verifiche.outputDirectory` accetta un percorso relativo alla radice workspace o
assoluto, anche esterno. Non espande `${workspaceFolder}`, `~` o URI.
Il riferimento completo è nelle [impostazioni](../riferimento/comandi-impostazioni.md).

Errori di riferimenti, formule o immagini impediscono l’export interessato;
prima di **Tutti i PDF** controlla tutte le tracce. Anteprima ed export acquisiscono
i contenuti correnti in operazioni distinte: evita modifiche simultanee a testi,
immagini o stile mentre esporti e controlla il PDF finale.

## Esportare con ordine casuale

Se la verifica contiene [gruppi con `ordine_casuale: true`](../riferimento/formato-verifiche.md#gruppi-riordinabili-casualmente),
**Esporta PDF** e **Tutti i PDF** chiedono come ordinarli:

- **Mantieni l’ordine del YAML** (prima scelta): esporta nell’ordine scritto.
- **Riordina casualmente i gruppi abilitati**: genera un nuovo seme per l’operazione.
- **Ripeti un riordino usando un seme…**: richiede il seme di una generazione precedente.

Esc nel menu o nell’inserimento del seme annulla senza generare PDF.
Se non ci sono gruppi abilitati il menu non appare. L’anteprima continua a mostrare
l’ordine del YAML; controlla il PDF finale per la disposizione casuale.

Il seme contiene esattamente 16 caratteri esadecimali (`0`–`9`, `a`–`f`);
sono accettate anche maiuscole, normalizzate in minuscole. Un unico seme vale
per tutta l’operazione, inclusa la traccia pubblica. Ogni traccia e ciascun gruppo
sono mescolati indipendentemente. A parità di sorgenti, traccia e seme l’ordine è
riproducibile, anche passando da **Tutti i PDF** all’export della singola traccia.
Semi diversi possono comunque produrre lo stesso ordine; modificare contenuti,
struttura o ID della traccia può cambiare il risultato con il medesimo seme.

| Ordine scelto                       | Nome del PDF della traccia `1`        |
| ----------------------------------- | ------------------------------------- |
| Originale                           | `traccia-1.pdf`                       |
| Casuale, seme automatico o inserito | `traccia-1.seme-7f3a9c2d84b610ef.pdf` |

Le cartelle di destinazione restano quelle configurate. Un nuovo seme conserva
i file delle generazioni precedenti; stessa traccia e stesso seme sovrascrivono
il PDF omonimo. L’export originale continua a sovrascrivere `traccia-1.pdf`.
Il riepilogo mostra il seme e offre **Copia seme**; puoi recuperarlo anche dal
nome del PDF. Conserva anche una revisione dei sorgenti per riprodurre un ordine
dopo modifiche alla verifica.

## Personalizzare lo stile

Anteprima ed export cercano `stili/predefinito.css` nella radice workspace, anche
quando i contenuti sono annidati. Se manca, usano lo stile incluso nell’estensione.
Il setup ne copia una versione modificabile; le copie personali non vengono
aggiornate automaticamente con l’estensione.

La struttura di Associazione è inclusa separatamente e caricata prima del CSS
dei dati: funziona anche con copie precedenti dello stile, senza modificarle.
Puoi personalizzare `.associazione-colonne`, `.associazione-sinistra`,
`.associazione-destra`, `.associazione-testo` e `.associazione-punto`.

Lo stile predefinito stampa in A4, con margini di 8 mm, numerazione continua e
accorgimenti per tenere uniti i blocchi. Un esercizio troppo lungo può comunque
richiedere di modificare il contenuto o la disposizione dei blocchi.

Puoi aggiungere in fondo al CSS, per esempio:

```css
/* Classe applicabile a un singolo uso dell’esercizio. */
.esercizio.compatto {
  font-size: 11pt;
}
@page {
  size: A4;
  margin: 10mm;
}
```

Nella verifica applica la classe all’esercizio con `attributi: {class: compatto}`.
Sono disponibili `.esercizio`, `.a`, `.sm`, `.vf`, `.etichettare`, `.completamento`,
`.associazione`, `.istruzioni`, `.opzioni`, `.risposta`, `.punti`, `.numero`, `.traccia`, `.header`,
`.page-break` e `footer`. Mantieni CSS e immagini locali per l’uso offline.
Per forzare una pagina nuova usa il blocco YAML `salto_pagina: true`.

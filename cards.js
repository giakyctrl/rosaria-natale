/**
 * Mazzo di carte per "Il Tavolo di Natale · Per Rosaria"
 * Struttura descritta in .agents/skills/card-twist-writer/SKILL.md
 */

const CARDS = [
  {
    id: "netflix-and-chill",
    title: "Netflix & Chill",
    subtitle: "A casa · Divano e coperta",
    art: "netflix",
    mood: ["chill", "cazzeggio"],
    budget: ["zero", "leggero"],
    carRequired: false,
    teaser: "Luci basse, telecomando in mano e zero voglia di uscire.",
    twistTitle: "LA REGOLA DEL TELECOMANDO CIECO",
    twistRule:
      "Scorrete la home a occhi semichiusi per 10 secondi e fermatevi su un titolo a caso: dovete guardarne almeno 20 minuti. Se vi annoia, il film finisce lì e si passa direttamente al piano B.",
    dealerComment: "Sappiamo tutti che la trama passa in secondo piano."
  },
  {
    id: "coccole",
    title: "Coccole",
    subtitle: "A casa · Zero fretta",
    art: "coccole",
    mood: ["chill"],
    budget: ["zero"],
    carRequired: false,
    teaser: "Coperta calda, luce morbida e nessuna scusa per correre.",
    twistTitle: "COPRIFUOCO DIGITALE",
    twistRule:
      "Entrambi i telefoni vanno in un'altra stanza (o in modalità aereo) per almeno 45 minuti. Il primo che cede e li controlla deve 5 minuti di massaggio alle spalle all'altro.",
    dealerComment: "Silenzio agli schermi. Il tavolo si ritira in buon ordine."
  },
  {
    id: "revenge-iniziale",
    title: "Revenge Cafè",
    subtitle: "Molfetta · Un drink, nessuna certezza",
    art: "drink",
    mood: ["chill", "cazzeggio"],
    budget: ["leggero", "senza_freni"],
    carRequired: false,
    mapsQuery: "Revenge Cafè Molfetta",
    teaser: "Un tavolo, due bicchieri e una regola che non vi aspettate.",
    twistTitle: "L'INGANNO DELL'ALFABETO",
    twistRule:
      "Potete ordinare SOLO drink, stuzzichini o gusti che iniziano con la prima lettera del vostro nome. Un solo aiuto concesso dal barista se siete davvero bloccati.",
    dealerComment: "Spero che le vostre iniziali abbiano opzioni generose sul menu."
  },
  {
    id: "bisceglie-destra",
    title: "Deriva a Bisceglie",
    subtitle: "Passeggiata · Senza meta",
    art: "compass",
    mood: ["curioso", "cazzeggio"],
    budget: ["zero", "leggero"],
    carRequired: true,
    mapsQuery: "Bisceglie",
    teaser: "Arrivate lì, parcheggiate e lasciate decidere alla strada.",
    twistTitle: "LA MALEDIZIONE DELLA DESTRA",
    twistRule:
      "Dal momento in cui scendete dall'auto, a ogni incrocio pedonale potete svoltare SOLO a destra per almeno 15 minuti (o finché non trovate un posto dove fermarvi).",
    dealerComment: "Vediamo dove vi porta l'ostinazione."
  },
  {
    id: "radio-spot",
    title: "Frequenze Notturne",
    subtitle: "In auto · Nessuna destinazione fissa",
    art: "radio",
    mood: ["chill", "cazzeggio"],
    budget: ["zero"],
    carRequired: true,
    teaser: "Motore acceso, finestrini socchiusi e radio libera.",
    twistTitle: "IL TRIBUTO DELLA PUBBLICITÀ",
    twistRule:
      "Scegliete una stazione FM a caso. Ogni volta che parte uno spot pubblicitario, chi NON guida deve fare all'altro una domanda scomoda, assurda o confessionale.",
    dealerComment: "Ringraziate gli sponsor della serata."
  },
  {
    id: "porto-molfetta",
    title: "Il Molo di Notte",
    subtitle: "Porto di Molfetta · Aria di mare",
    art: "anchor",
    mood: ["chill", "curioso"],
    budget: ["zero"],
    carRequired: false,
    mapsQuery: "Porto di Molfetta",
    teaser: "Barche ferme, lampioni sull'acqua e nessun programma preciso.",
    twistTitle: "LA DOGANA DEL SILENZIO",
    twistRule:
      "Per i primi 10 minuti sul molo è vietato fare frasi normali: potete comunicare solo a gesti, sguardi o con massimo tre parole per turno.",
    dealerComment: "Vediamo quanto reggete senza spiegare tutto a voce."
  },
  {
    id: "centro-storico-caccia",
    title: "Vicoli del Borgo",
    subtitle: "Molfetta Vecchia · Pietra e ombra",
    art: "alley",
    mood: ["curioso", "cazzeggio"],
    budget: ["zero", "leggero"],
    carRequired: false,
    mapsQuery: "Centro Storico Molfetta",
    teaser: "Stradine strette, portoni antichi e passo lento.",
    twistTitle: "L'ARCHIVIO DEI PORTONI",
    twistRule:
      "A turno indicate un portone o un balcone e avete 30 secondi per inventare la storia segreta di chi ci abitava nel 1890. Vince chi è più convincente.",
    dealerComment: "La verità storica è sopravvalutata."
  },
  {
    id: "gelato-cieco",
    title: "La Scelta dell'Altro",
    subtitle: "Gelateria o Bar · In zona",
    art: "icecream",
    mood: ["chill", "cazzeggio"],
    budget: ["leggero"],
    carRequired: false,
    teaser: "Voglia di qualcosa di buono senza stare mezz'ora a decidere.",
    twistTitle: "ORDINE INCROCIATO",
    twistRule:
      "È vietato ordinare per sé: tu scegli esattamente cosa beve o mangia lei, e lei sceglie per te. Unico veto ammesso: allergie o ingredienti davvero odiati.",
    dealerComment: "Scopriremo quanto vi conoscete davvero."
  },
  {
    id: "trani-cattedrale",
    title: "Luce sulla Pietra",
    subtitle: "Trani · Sul mare",
    art: "cathedral",
    mood: ["chill", "curioso"],
    budget: ["zero", "leggero"],
    carRequired: true,
    mapsQuery: "Cattedrale di Trani",
    teaser: "Mezz'ora d'aria nuova davanti al mare aperto.",
    twistTitle: "LO SCATTO PROIBITO",
    twistRule:
      "Potete fare UNA sola foto in tutta la serata, ma deve sembrare la copertina di un film drammatico o di un disco indie anni '90. Severamente vietati i sorrisi normali.",
    dealerComment: "Niente foto da cartolina, voglio tragedia o mistero."
  },
  {
    id: "giovinazzo-lungomare",
    title: "Sosta a Giovinazzo",
    subtitle: "Lungomare & Piazza · Due passi",
    art: "walk",
    mood: ["curioso", "chill"],
    budget: ["zero", "leggero"],
    carRequired: true,
    mapsQuery: "Centro Storico Giovinazzo",
    teaser: "Un giro breve fuori porta, vento leggero e vetrine spente.",
    twistTitle: "LE TRE VETRINE",
    twistRule:
      "Fermatevi davanti a tre vetrine o botteghe diverse e scegliete un oggetto assurdo da 'regalare' idealmente all'altro, spiegando perché gli salverebbe la settimana.",
    dealerComment: "I regali migliori non costano un centesimo."
  },
  {
    id: "supermercato-notturno",
    title: "Spedizione Corsia 4",
    subtitle: "Supermercato o Minimarket · Missione lampo",
    art: "cart",
    mood: ["cazzeggio", "curioso"],
    budget: ["leggero"],
    carRequired: false,
    teaser: "Luci al neon, scaffali improbabili e dieci minuti di tempo.",
    twistTitle: "BOTTINO SEGRETO",
    twistRule:
      "Separatevi per 4 minuti con massimo 5€ a testa. Ognuno deve comprare in segreto uno snack o una bibita strana per l'altro. Si svela tutto solo fuori.",
    dealerComment: "Chi prende qualcosa di troppo sano ha perso in partenza."
  },
  {
    id: "divano-cinema",
    title: "Il Film Traditore",
    subtitle: "A casa · Coperta e schermo",
    art: "film",
    mood: ["chill"],
    budget: ["zero"],
    carRequired: false,
    teaser: "Serata comoda, zero scarpe e un catalogo infinito davanti.",
    twistTitle: "DOPPIAGGIO SABOTATO",
    twistRule:
      "Scegliete un film o una serie entro 2 minuti netti. Ogni 15 minuti mettete muto per 60 secondi e doppiate i personaggi con le vostre voci inventando la trama.",
    dealerComment: "Qualsiasi thriller migliora se lo doppiate voi."
  },
  {
    id: "cucina-alchimia",
    title: "Alchimia in Dispensa",
    subtitle: "A casa · Operazione spuntino",
    art: "kitchen",
    mood: ["chill", "cazzeggio"],
    budget: ["zero", "leggero"],
    carRequired: false,
    teaser: "Quello che c'è in frigo basta, se sapete usarlo.",
    twistTitle: "LO CHEF TELECOMANDATO",
    twistRule:
      "Uno dei due prepara una merenda, un panino o una tisana seguendo SOLO gli ordini vocali dell'altro seduto a distanza. Vietato prendere iniziative.",
    dealerComment: "Se esce immangiabile, la colpa è del comandante."
  },
  {
    id: "parcheggio-panoramico",
    title: "Osservatorio in Auto",
    subtitle: "Auto ferma · Vista mare o colline",
    art: "lookout",
    mood: ["chill", "curioso"],
    budget: ["zero"],
    carRequired: true,
    teaser: "Motore spento, due posti in prima fila e il mondo fuori.",
    twistTitle: "DOSSIER SUI PASSANTI",
    twistRule:
      "A motore spento e in sosta sicura, scegliete tre passanti o auto di passaggio e costruite per ognuno una copertura da agente segreto o una doppia vita credibilissima.",
    dealerComment: "Nessuno è davvero chi dice di essere a quest'ora."
  },
  {
    id: "cena-senza-menu",
    title: "Tavolo alla Cieca",
    subtitle: "Cena o Apericena · Locale a scelta",
    art: "plate",
    mood: ["curioso", "chill"],
    budget: ["senza_freni"],
    carRequired: false,
    teaser: "Stasera non si bada al conto, si bada solo a sorprendersi.",
    twistTitle: "IL CONSIGLIO DELL'OSTE",
    twistRule:
      "Appena arriva chi serve al tavolo, chiedete cosa mangerebbe o berrebbe lui a fine turno e ordinatelo senza cambiare nulla (salvo allergie reali).",
    dealerComment: "Fidatevi di chi passa lì otto ore al giorno."
  },
  {
    id: "dolce-fuga",
    title: "Fuga per un Dolce",
    subtitle: "Fuori porta · Missione zucchero",
    art: "pastry",
    mood: ["chill", "curioso"],
    budget: ["leggero", "senza_freni"],
    carRequired: true,
    teaser: "Un quarto d'ora di strada verso un paese vicino.",
    twistTitle: "SENZA NAVIGATORE",
    twistRule:
      "Puntate verso Bisceglie, Giovinazzo o Terlizzi senza aprire Google Maps. Vi fermate al primo bar o pasticceria dalle luci calde che incrociate lungo la via.",
    dealerComment: "Il navigatore toglie tutta la poesia."
  },
  {
    id: "libreria-oracolo",
    title: "L'Oracolo di Carta",
    subtitle: "Libreria o Edicola · Prima di sera",
    art: "book",
    mood: ["curioso"],
    budget: ["zero", "leggero"],
    carRequired: false,
    teaser: "Odore di carta, scaffali alti e zero fretta.",
    twistTitle: "LA SENTENZA DI PAGINA 42",
    twistRule:
      "Prendete due libri a caso senza guardare la copertina. Fate una domanda seria sul vostro prossimo anno, aprite a pagina 42 e leggete la prima riga ad alta voce.",
    dealerComment: "La carta sa sempre più di quanto ammetta."
  },
  {
    id: "playlist-duello",
    title: "Duello di Frequenze",
    subtitle: "A casa o a piedi · Musica condivisa",
    art: "music",
    mood: ["cazzeggio", "chill"],
    budget: ["zero"],
    carRequired: false,
    teaser: "Una sfida di gusto musicale senza classifiche ufficiali.",
    twistTitle: "LA TRACCIA INCONFESSABILE",
    twistRule:
      "Tre turni a testa: dovete far partire una canzone assurda, trash o nostalgica. Se l'altro ride, sorride o la canticchia entro 20 secondi, il punto morale è vostro.",
    dealerComment: "Qui cadono tutte le maschere da intenditori."
  },
  {
    id: "colazione-notturna",
    title: "Cornetto Clandestino",
    subtitle: "Cornetteria o Bar tardi · Fuori orario",
    art: "croissant",
    mood: ["cazzeggio", "curioso"],
    budget: ["leggero"],
    carRequired: true,
    teaser: "Profumo di forno acceso quando la città rallenta.",
    twistTitle: "TRATTATIVA SOTTOVOCE",
    twistRule:
      "Dalla soglia del locale fino a quando non avete il vassoio in mano, potete parlarvi SOLO sussurrando come in una trattativa segreta o in biblioteca.",
    dealerComment: "Meno volume, più cospirazione."
  },
  {
    id: "tavola-regale",
    title: "Il Banchetto del Patto",
    subtitle: "Ristorante o Pizzeria · Senza freni",
    art: "feast",
    mood: ["chill", "cazzeggio"],
    budget: ["senza_freni"],
    carRequired: true,
    teaser: "Un tavolo serio, luce bassa e nessuna fretta di guardare l'orologio.",
    twistTitle: "BRINDISI ALL'ASSURDO",
    twistRule:
      "Ogni volta che arriva qualcosa di nuovo al tavolo, uno dei due deve improvvisare un brindisi solenne di 10 secondi dedicato a un oggetto inutile lì vicino.",
    dealerComment: "Anche una saliera merita il suo momento di gloria."
  },
  {
    id: "bar-corso-molfetta",
    title: "Bar sul Corso",
    subtitle: "Corso Umberto, Molfetta · Tavolino e chiacchiere",
    art: "coffee",
    mood: ["chill", "curioso"],
    budget: ["leggero"],
    carRequired: false,
    mapsQuery: "Corso Umberto I Molfetta",
    teaser: "Un bar di Molfetta, due posti comodi e niente orologio.",
    twistTitle: "PRIMO APPUNTAMENTO FALSATO",
    twistRule:
      "Per 15 minuti fate finta di essere al primo appuntamento: inventatevi a testa un lavoro assurdo e una mania segreta, e scoprite chi regge più a lungo senza ridere.",
    dealerComment: "Vediamo che persona inventereste pur di fare colpo."
  },
  {
    id: "villa-comunale-molfetta",
    title: "Panchina in Villa",
    subtitle: "Villa Comunale, Molfetta · Aria aperta",
    art: "tree",
    mood: ["chill", "curioso"],
    budget: ["zero"],
    carRequired: false,
    mapsQuery: "Villa Comunale Molfetta",
    teaser: "Passeggiata tranquilla sotto gli alberi senza spendere nulla.",
    twistTitle: "LA MAPPA DEI TRE DESIDERI",
    twistRule:
      "Senza aprire il telefono, avete 5 minuti per scegliere insieme tre posti (vicini o lontani) dove andare nel nuovo anno. Chi dice 'boh' per primo decide la direzione del rientro.",
    dealerComment: "Le parole vaghe al mio tavolo costano care."
  },
  {
    id: "cioccolata-molfetta",
    title: "Rifugio Caldo",
    subtitle: "Piazza Vittorio Emanuele, Molfetta · Bar o Pasticceria",
    art: "coffee",
    mood: ["chill"],
    budget: ["leggero"],
    carRequired: false,
    mapsQuery: "Piazza Vittorio Emanuele Molfetta",
    teaser: "Qualcosa di caldo tra le mani quando fuori fa fresco.",
    twistTitle: "ZONA FRANCA DAL DOMANI",
    twistRule:
      "Finché siete al bar è vietato nominare lavoro, studio, sveglie o impegni di domani. Ogni scivolone vi costa un sorso o un morso di quello che ha preso l'altro.",
    dealerComment: "Fuori dal tavolo i doveri restano chiusi alla porta."
  },
  {
    id: "cala-santandrea",
    title: "Onde a Sant'Andrea",
    subtitle: "Cala Sant'Andrea, Molfetta · Sul mare",
    art: "anchor",
    mood: ["curioso", "chill"],
    budget: ["zero"],
    carRequired: false,
    mapsQuery: "Cala Sant'Andrea Molfetta",
    teaser: "Rumore d'onde, pietra chiara e due passi fuori dal caos.",
    twistTitle: "TRE MINUTI DI MAREA",
    twistRule:
      "Guardate il mare in silenzio totale per 3 minuti cronometrati. Allo scadere dovete confessare a voce alta il primo pensiero assurdo che vi è passato per la testa.",
    dealerComment: "Il silenzio fa affiorare sempre cose interessanti."
  },
  {
    id: "pizza-cofano",
    title: "Pizza da Asporto",
    subtitle: "Molfetta · Cartone caldo e posto vista notte",
    art: "pizza",
    mood: ["cazzeggio", "chill"],
    budget: ["leggero", "senza_freni"],
    carRequired: true,
    teaser: "Niente servizio al tavolo: solo cartoni caldi e fame.",
    twistTitle: "INGREDIENTE A TRADIMENTO",
    twistRule:
      "Ognuno sceglie in segreto un ingrediente extra (non odiato) sulla pizza dell'altro. Si mangia in auto parcheggiati dando voti da critici gastronomici severissimi.",
    dealerComment: "L'ananas non è contemplato, abbiate pietà."
  },
  {
    id: "sfida-fotografica-molfetta",
    title: "Caccia ai Dettagli",
    subtitle: "Molfetta · Giro a caccia di cose strane",
    art: "camera",
    mood: ["curioso", "cazzeggio"],
    budget: ["zero"],
    carRequired: false,
    mapsQuery: "Molfetta",
    teaser: "Scarpe comode e occhi attenti tra vie, vetrine e vicoli.",
    twistTitle: "TRE SCATTI IMPOSSIBILI",
    twistRule:
      "In 15 minuti dovete fotografare insieme: 1) un'insegna o scritta buffa, 2) un animale che sembra un boss, 3) un riflesso strano su una vetrina o pozzanghera.",
    dealerComment: "Tutto ciò che vi circonda è già un gioco, se sapete guardare."
  }
];

const JOLLY_CARDS = [
  {
    id: "jolly-5",
    unlockAt: 5,
    title: "Il Veto del Mazziere",
    rule: "Carta Jolly: una sera a vostra scelta potete stracciare qualsiasi inganno appena pescato e far decidere a Rosaria il programma completo senza repliche."
  },
  {
    id: "jolly-10",
    unlockAt: 10,
    title: "La Carta in Bianco",
    rule: "Carta Jolly: scrivete voi una micro-regola su un tovagliolo prima di uscire. Vale per tutta la serata e il primo che la dimentica offre il prossimo caffè."
  },
  {
    id: "jolly-15",
    unlockAt: 15,
    title: "Notte Fuori Mappa",
    rule: "Carta Jolly: salite in auto o scegliete una direzione a caso per 25 minuti senza leggere recensioni. L'unico patto è fermarvi nel primo posto che vi incuriosisce."
  }
];

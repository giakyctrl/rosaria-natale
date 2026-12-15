# BRIEF — Patto a Due (Regalo di Natale per Rosaria)

## Obiettivo
Web app statica ospitabile su **GitHub Pages** come regalo di Natale per Rosaria.
Nasce per risolvere il momento classico *"boh, che facciamo stasera?"* quando si è insieme nella stessa città (area Molfetta / Bisceglie e dintorni, o a casa/in giro), trasformando la scelta in una breve scena teatrale a due.

## Estetica & Tono
- **Ispirazione:** *Inscryption* — tavolo in legno bruciato (`#120e0a`), carte in pergamena antica (`#d8c8a8`) con bordo scuro (`#2b1f14`), accenti rosso sangue (`#8a1c1c`) e oro spento, font macchina da scrivere / serif ruvido ad alto contrasto per lettura notturna su smartphone.
- **Il Mazziere:** due occhi luminosi nell'ombra che reagiscono alle scelte, con battute brevi, ironiche e complici.
- **Audio:** effetti tattili procedurali (Web Audio API, nessun file audio esterno fragile) con toggle muto/attivo.

## Flusso UX (Single Page, Mobile-First, < 15 secondi)
1. **Il Tavolo (3 Domande lampo):**
   - *Mood*: `Pigro / Chill` (`chill`), `Curioso / Avventura` (`curioso`), `Cazzeggio / Assurdo` (`cazzeggio`)
   - *Budget*: `Zero (€0)` (`zero`), `Leggero (< 15€)` (`leggero`), `Senza freni` (`senza_freni`)
   - *Auto*: `A piedi` (`false`), `Macchina pronta` (`true`)
2. **La Pesca (3 Carte):**
   - Filtro intelligente su `cards.js` evitando le carte giocate di recente (`localStorage`), con fallback automatico se i filtri sono stretti.
   - Le 3 carte mostrano **solo la facciata innocente** (titolo, sottotitolo/zona, tag essenziali e teaser atmosferico). L'inganno resta sigillato.
3. **La Rivelazione del Twist:**
   - Al tocco di una carta, le altre due bruciano/spariscono dal tavolo.
   - La carta scelta si gira in 3D rivelando **L'Inganno del Mazziere** (`twistTitle`, `twistRule`, `dealerComment`).
   - È presente un tasto di emergenza **"Sacrifica e Ripesca"** (una volta per pescata) se il locale è chiuso o la sfida è impraticabile.
   - Regola d'oro sempre visibile: sicurezza alla guida e buon senso prima di tutto.
4. **Chiusura & Serate Vissute:**
   - Pulsante **"Patto Stretto · Sfida Completata"**.
   - Incrementa un contatore **non punitivo** ("Serate Vissute", rappresentato con candele/tacche incise sul tavolo — non si azzera mai se si saltano giorni).
   - Ogni 5 serate vissute sblocca una **Carta Segreta / Jolly**.

## Vincoli Tecnici e di Prodotto
- 100% statico (HTML/CSS/JS vanilla), zero build step, pronto per GitHub Pages.
- Nessuna API esterna a pagamento o scraping fragile.
- Nessuna meccanica ludopatica, nessuna classifica, nessun archivio pesante o doppione della chat.

// Maple Farm · Le voci di ogni classe seguono una difficoltà crescente.
// Nella scelta multipla la prima opzione è la soluzione prima del mescolamento.
(() => {
  const q = (topic, prompt, en, choices, hint, it, say, picture) =>
    ({ topic, prompt, en, choices, hint, it, say, ...(picture ? {picture} : {}) });
  const order = (topic, prompt, say, hint, it, picture) =>
    ({ ...q(topic, prompt, "", say.split(" "), hint, it, say, picture), mode: "order" });
  const write = (topic, prompt, en, answers, hint, it, say) =>
    ({ ...q(topic, prompt, en, answers, hint, it, say), mode: "write" });

  window.LESSONS = {
    2: [
      q("Saluti", "Mia ti saluta. Rispondi al saluto.", "Hello!", ["Hi!", "Red!", "Two!"], "Cerca un altro modo per dire ciao.", "Ciao!", "Hi!"),
      q("Saluti", "È mattina. Saluta Ben.", "", ["Good morning!", "Good night!", "Good evening!"], "Morning è la mattina.", "Buongiorno!", "Good morning!", "sun"),
      q("Presentazioni", "Fai la parte di Mia. Come ti chiami?", "What's your name?", ["I'm Mia.", "I'm fine.", "I'm seven."], "Name vuol dire nome.", "Sono Mia.", "I'm Mia."),
      q("Presentazioni", "Di’ a Mia che stai bene.", "How are you?", ["I'm fine.", "I'm Ben.", "I'm eight."], "Fine qui vuol dire bene.", "Sto bene.", "I'm fine."),
      q("Gentilezza", "Ben ti regala una mela. Ringrazialo.", "", ["Thank you!", "Hello!", "Sorry!"], "Cerca la parola che inizia con th.", "Grazie!", "Thank you!", "apple"),
      q("Saluti", "Torni a casa. Saluta Mia prima di andare via.", "", ["Goodbye!", "Good morning!", "Welcome!"], "Puoi dire anche bye!", "Arrivederci!", "Goodbye!"),

      q("Animali", "Chi fa muu?", "", ["Cow", "Hen", "Cat"], "Il nome inglese della mucca finisce con w.", "È una mucca.", "It's a cow.", "cow"),
      q("Animali", "Chi chioccia nel pollaio?", "", ["Hen", "Dog", "Cow"], "Il nome inglese della gallina fa rima con Ben.", "È una gallina.", "It's a hen.", "hen"),
      q("Pollaio", "Che cosa ha deposto la gallina?", "", ["Egg", "Apple", "Carrot"], "Il nome inglese dell’uovo ha due g.", "Un uovo!", "An egg!", "egg"),
      q("Animali", "Quale animale abbaia?", "", ["Dog", "Cat", "Hen"], "Inizia con d.", "È un cane.", "It's a dog."),
      q("Animali", "Mia cerca il gatto. Quale parola usa?", "", ["Cat", "Cow", "Dog"], "Fa rima con hat, cappello.", "Dov’è il gatto?", "Where's the cat?", "cat"),
      q("Alveare", "Le api riempiono un vasetto. Che cosa c’è dentro?", "", ["Honey", "Milk", "Water"], "Il miele in inglese inizia con h.", "È miele.", "It's honey.", "honey"),

      q("Frutta", "Che cosa raccogli dal melo?", "", ["Apple", "Egg", "Pumpkin"], "La parola mela in inglese ha due p.", "Una mela!", "An apple!", "apple"),
      q("Orto", "Ben cerca una carota. Aiutalo.", "", ["Carrot", "Tomato", "Apple"], "La parola assomiglia a carota, ma ha due r.", "Una carota, per favore.", "A carrot, please.", "carrot"),
      q("Frutta", "Qual è la fragola?", "", ["Strawberry", "Apple", "Lemon"], "In inglese il nome della fragola finisce con berry.", "Una fragola!", "A strawberry!", "strawberry"),
      q("Orto", "Mia vuole un pomodoro. Che cosa dice?", "", ["Tomato", "Carrot", "Egg"], "Cerca la parola che inizia con to.", "Un pomodoro, per favore.", "A tomato, please.", "tomato"),
      q("Orto", "Scegli una zucca per Halloween.", "", ["Pumpkin", "Egg", "Strawberry"], "La parola zucca comincia con p.", "Una zucca grande!", "A big pumpkin!", "pumpkin"),
      q("Campo", "Come si dice «mais» in inglese?", "", ["Corn", "Milk", "Honey"], "Mais in inglese inizia con co.", "È mais.", "It's corn.", "corn"),

      q("Colori", "Di’ il colore di una fragola rossa.", "", ["Red", "Green", "Blue"], "Il colore inizia con la stessa lettera di rosso.", "È rossa.", "It's red.", "strawberry"),
      q("Colori", "Scegli il colore del mais giallo.", "", ["Yellow", "Black", "Red"], "Giallo in inglese inizia con y.", "È giallo.", "It's yellow.", "corn"),
      q("Colori", "Di che colore è l’erba verde?", "", ["Green", "White", "Blue"], "Cerca il colore con due e vicine.", "L’erba è verde.", "The grass is green."),
      q("Colori", "Cerca il colore di una carota arancione.", "", ["Orange", "Red", "Yellow"], "È anche il nome di un frutto, l’arancia.", "La carota è arancione.", "The carrot is orange.", "carrot"),
      q("Colori", "Ben dipinge il cielo di blu. Quale colore usa?", "", ["Blue", "Green", "Black"], "Aggiungi una e alla parola blu.", "Il cielo è blu.", "The sky is blue."),
      q("Colori", "Come si dice bianco, il colore del latte?", "", ["White", "Black", "Pink"], "La parola comincia con wh.", "Il latte è bianco.", "Milk is white.", "milk"),

      q("Numeri", "Hai un uovo solo. Quante uova hai?", "How many eggs?", ["One", "Two", "Three"], "È il primo numero quando conti.", "Un uovo.", "One egg.", "egg"),
      q("Numeri", "Conta le mani di Ben.", "", ["Two", "Four", "Five"], "One, two… Fermati al secondo numero.", "Due mani.", "Two hands."),
      q("Numeri", "Una mela per te, una per Ben e una per Mia. Quante?", "", ["Three", "Two", "One"], "Conta ad alta voce dopo one e two.", "Tre mele.", "Three apples."),
      q("Numeri", "Quante zampe ha una mucca?", "", ["Four", "Three", "Five"], "Conta un passo oltre three.", "Quattro zampe.", "Four legs.", "cow"),
      q("Numeri", "Apri una mano e conta le dita. Quante sono?", "", ["Five", "Six", "Ten"], "La parola inizia con fi.", "Cinque dita.", "Five fingers."),
      q("Numeri", "Hai sette anni. Rispondi a Mia.", "How old are you?", ["I'm seven.", "I'm nine.", "I'm ten."], "Il sette viene dopo six.", "Ho sette anni.", "I'm seven."),

      q("Istruzioni", "Mia ti dà un compito. Che cosa fai?", "Plant a seed!", ["Pianto un seme", "Raccolgo una mela", "Bevo il latte"], "Seed vuol dire seme.", "Pianta un seme!", "Plant a seed!", "seeds"),
      q("Istruzioni", "Che cosa ti chiede Ben?", "Water the plants!", ["Annaffia le piante", "Chiudi il cancello", "Conta le mele"], "Water significa acqua. Qui è un’azione.", "Annaffia le piante!", "Water the plants!", "watering"),
      q("Istruzioni", "Che cosa devi fare nel pollaio?", "Feed the hens!", ["Nutro le galline", "Cerco il cane", "Conto le uova"], "Feed vuol dire dare da mangiare.", "Dai da mangiare alle galline!", "Feed the hens!", "hen"),
      q("Istruzioni", "Scegli il gesto e poi fallo.", "Clap your hands!", ["Batto le mani", "Chiudo gli occhi", "Mi siedo"], "Hands sono le mani.", "Batti le mani!", "Clap your hands!"),
      q("Istruzioni", "Ben fa un gioco. Che gesto fai?", "Touch your nose!", ["Mi tocco il naso", "Alzo un piede", "Batto le mani"], "Nose assomiglia a naso.", "Toccati il naso!", "Touch your nose!"),
      q("Istruzioni", "La pausa è finita. Che cosa fai?", "Stand up!", ["Mi alzo", "Mi siedo", "Dormo"], "Up indica un movimento verso l’alto.", "Alzati!", "Stand up!"),

      q("Scuola", "Vuoi disegnare la fattoria. Chiedi una matita.", "", ["A pencil, please.", "A book, please.", "A bag, please."], "La parola matita comincia con pen.", "Una matita, per favore.", "A pencil, please."),
      q("Scuola", "Che cosa prendi per leggere una storia?", "", ["Book", "Bag", "Pen"], "La parola libro contiene due o.", "Un libro.", "A book.", "book"),
      q("Scuola", "Mia indica lo zaino. Completa la frase.", "My school ___", ["bag", "cat", "egg"], "Usa la parola inglese per borsa.", "Il mio zaino.", "My school bag.", "bag"),
      q("Merenda", "Hai sete. Chiedi dell’acqua.", "", ["Water, please.", "Bread, please.", "Honey, please."], "È la stessa parola che usi per annaffiare.", "Acqua, per favore.", "Water, please."),
      q("Merenda", "Ben offre del latte. Accetta con gentilezza.", "Milk?", ["Yes, please.", "No, thanks.", "Good night!"], "Per accettare, comincia con sì.", "Sì, per favore.", "Yes, please.", "milk"),
      q("Merenda", "Mia offre una mela. Rifiuta con gentilezza.", "An apple?", ["No, thank you.", "Yes, please.", "Hello!"], "Comincia con no e poi ringrazia.", "No, grazie.", "No, thank you.", "apple"),

      q("Famiglia", "Ben presenta sua sorella. Chi è?", "This is my sister.", ["La sorella", "La nonna", "Il papà"], "Sister comincia come sorella.", "Questa è mia sorella.", "This is my sister."),
      q("Famiglia", "Mia dice che è suo fratello. Come lo chiama?", "", ["My brother", "My mum", "My grandad"], "La parola fratello in inglese inizia con br.", "Mio fratello.", "My brother."),
      q("Emozioni", "Sei felice del raccolto. Che cosa dici?", "", ["I'm happy!", "I'm sad.", "I'm tired."], "Happy è la parola che usi anche per gli auguri di compleanno.", "Sono felice!", "I'm happy!", "heart"),
      q("Bisogni", "È ora di pranzo. Come dici che hai fame?", "", ["I'm hungry.", "I'm cold.", "I'm fine."], "Cerca la parola che comincia con hun.", "Ho fame.", "I'm hungry."),
      q("Preferenze", "Di’ che ti piacciono le mele.", "", ["I like apples.", "I like eggs.", "I like milk."], "Cerca il nome del frutto con due p.", "Mi piacciono le mele.", "I like apples.", "apple"),
      q("Saluti", "Mia va a dormire. Augurale la buonanotte.", "", ["Good night!", "Good morning!", "Thank you!"], "Night significa notte.", "Buonanotte!", "Good night!")
    ],
    3: [
      q("Primo incontro", "Sei Ben. Presentati alla classe in visita.", "What's your name?", ["My name is Ben.", "I'm eight.", "It's a farm."], "Chi chiede il tuo nome usa name.", "Mi chiamo Ben.", "My name is Ben."),
      q("Primo incontro", "Stai parlando con una nuova amica. Chiedile quanti anni ha.", "", ["How old are you?", "How are you?", "Who are you?"], "Per chiedere l’età usa old.", "Quanti anni hai?", "How old are you?"),
      order("Primo incontro", "Di’ che hai otto anni.", "I am eight.", "Comincia con I am. In inglese per l’età usi il verbo essere.", "Ho otto anni."),
      q("Primo incontro", "Mia vuole sapere da dove vieni. Rispondi che vieni dall’Italia.", "Where are you from?", ["I'm from Italy.", "My name is Mia.", "I'm at school."], "Riprendi from e aggiungi il nome del Paese.", "Vengo dall’Italia.", "I'm from Italy."),
      q("Primo incontro", "Ben ti presenta una compagna. Che cosa puoi dirle?", "This is Lily.", ["Nice to meet you!", "Good night!", "I'm hungry!"], "Meet significa incontrare.", "Piacere di conoscerti!", "Nice to meet you!"),
      write("Primo incontro", "Completa il saluto di Ben con «nome» in inglese.", "My ___ is Ben.", ["name"], "Inizia con n e termina con e.", "Mi chiamo Ben.", "My name is Ben."),

      q("Suoni", "Quale animale fa rima con Ben? Pronuncia le parole.", "Ben", ["Hen", "Cow", "Dog"], "Confronta il suono finale di Ben e delle tre parole.", "Ben ha una gallina.", "Ben has a hen."),
      q("Suoni", "Quale parola inizia con lo stesso suono di cat?", "Cat", ["Cow", "Hen", "Sun"], "Di’ gatto e mucca in inglese. Senti il suono di c dura?", "Un gatto e una mucca.", "A cat and a cow."),
      q("Alfabeto", "Ben detta le lettere per un cartellino. Scegli la parola.", "E – G – G", ["Egg", "Leg", "Dog"], "Dopo la E la stessa lettera compare due volte.", "Un uovo.", "An egg.", "egg"),
      q("Suoni", "Quale parola fa rima con il nome del gatto di Mia?", "Kit", ["Sit", "Sun", "Cat"], "Cerca il suono finale di Kit.", "Siediti, Kit!", "Sit down, Kit!"),
      write("Alfabeto", "Scrivi per intero la parola «mela» in inglese.", "A – P – P – L – E", ["apple"], "Unisci le lettere senza trattini o spazi.", "Una mela.", "An apple.", "apple"),
      q("Categorie", "Prepara il cartello degli animali. Quale parola aggiungi?", "Animals", ["Hen", "Carrot", "Wheat"], "Pensa a chi vive nel pollaio.", "Una gallina è un animale.", "A hen is an animal."),

      q("Numeri", "Quante uova vanno nella scatola?", "Ten eggs, please.", ["10", "2", "12"], "Ten viene subito dopo nine.", "Dieci uova, per favore.", "Ten eggs, please."),
      q("Numeri", "Ben ha due cesti. Metti insieme cinque mele e sei mele.", "Five and six make…", ["eleven", "seven", "nine"], "Conta un passo oltre ten.", "Cinque più sei fa undici.", "Five and six make eleven."),
      write("Numeri", "Scrivi in inglese il numero di zampe di una gallina.", "A hen has ___ legs.", ["two"], "È il numero dopo one. Ha una w.", "Una gallina ha due zampe.", "A hen has two legs.", "hen"),
      q("Numeri", "Mia ha dodici fragole. Quale cartellino sceglie?", "", ["Twelve strawberries", "Twenty strawberries", "Two strawberries"], "Cerca il numero che viene dopo eleven.", "Dodici fragole.", "Twelve strawberries."),
      q("Numeri", "Ben conta i semi. Scegli il numero successivo.", "Thirteen, fourteen, …", ["fifteen", "twelve", "eighteen"], "Dopo quattordici viene quindici. Cerca l’inizio fif.", "Tredici, quattordici, quindici.", "Thirteen, fourteen, fifteen."),
      q("Numeri", "Mia vuole venti semi. Che cosa chiede?", "", ["Twenty seeds", "Twelve seeds", "Ten seeds"], "Cerca il numero che finisce con ty.", "Venti semi.", "Twenty seeds."),

      q("Famiglia", "Chi è Sam per Mia?", "I'm Mia. Sam is my dad.", ["Il papà", "Il nonno", "Il fratello"], "Dad è un modo affettuoso per dire father.", "Sono Mia. Sam è mio papà.", "I'm Mia. Sam is my dad."),
      q("Famiglia", "Ben presenta sua nonna. Completa la frase.", "This is my ___.", ["grandma", "grandad", "brother"], "Pensa alla parola che termina con ma.", "Questa è mia nonna.", "This is my grandma."),
      order("Famiglia", "Presenta tua sorella alla classe.", "This is my sister.", "Inizia con This is. Metti my prima del nome.", "Questa è mia sorella."),
      q("Compagni", "Chi è l’amico di Ben?", "I'm Ben. Leo is my friend. Tom is my brother.", ["Leo", "Tom", "Ben"], "Cerca il nome vicino a my friend.", "Leo è mio amico.", "Leo is my friend."),
      q("Descrizioni", "Mia descrive il suo gatto. Com’è?", "My cat is small and black.", ["Piccolo e nero", "Grande e nero", "Piccolo e bianco"], "Small indica la taglia. Black indica il colore.", "Il mio gatto è piccolo e nero.", "My cat is small and black."),
      write("Possesso", "Completa con «mio» in inglese.", "This is ___ dog.", ["my"], "È una parola di due lettere che inizia con m.", "Questo è il mio cane.", "This is my dog."),

      q("Posizioni", "Dove si è nascosto il gatto?", "The cat is under the table.", ["Sotto il tavolo", "Sul tavolo", "Accanto al tavolo"], "Under indica una posizione più in basso.", "Il gatto è sotto il tavolo.", "The cat is under the table."),
      q("Posizioni", "Le mele sono dentro il cesto. Scegli la parola.", "The apples are ___ the basket.", ["in", "on", "under"], "La parola per dire dentro ha due lettere e inizia con i.", "Le mele sono nel cesto.", "The apples are in the basket."),
      q("Posizioni", "Quale indicazione dà Ben?", "Put the book on the desk.", ["Metti il libro sul banco", "Metti la borsa sul banco", "Metti il libro sotto il banco"], "Book è il libro. On indica la superficie.", "Metti il libro sul banco.", "Put the book on the desk.", "book"),
      order("Posizioni", "Chiedi dov’è la mucca.", "Where is the cow?", "Per chiedere dove, inizia con Where is.", "Dov’è la mucca?"),
      q("Attrezzi", "Mia deve annaffiare l’orto. Di che cosa ha bisogno?", "I need a watering can.", ["Un annaffiatoio", "Una pala", "Uno zaino"], "Water ti ricorda l’acqua.", "Mi serve un annaffiatoio.", "I need a watering can.", "watering"),
      write("A scuola", "Scrivi in inglese «libro» per completare l’invito.", "Open your ___!", ["book"], "La parola ha quattro lettere e due o vicine.", "Apri il libro!", "Open your book!", "book"),

      q("Merenda", "A Mia piacciono le fragole. Come risponde?", "Do you like strawberries?", ["Yes, I do.", "No, I don't.", "I'm nine."], "Se la domanda inizia con Do you, nella risposta puoi usare I do.", "Sì, mi piacciono.", "Yes, I do."),
      order("Merenda", "Di’ che ti piacciono le carote.", "I like carrots.", "Comincia con I. Il nome del cibo va dopo like.", "Mi piacciono le carote."),
      q("Merenda", "Che cosa lascia Ben nel piatto?", "I like corn, but I don't like tomatoes.", ["I pomodori", "Il mais", "Entrambi"], "Guarda che cosa viene dopo don't like.", "Mi piace il mais, ma i pomodori no.", "I like corn, but I don't like tomatoes."),
      q("Merenda", "Chiedi il latte con gentilezza.", "", ["Milk, please.", "I'm milk.", "Goodbye, milk!"], "Quando chiedi qualcosa usa please.", "Latte, per favore.", "Milk, please.", "milk"),
      q("Merenda", "Mia ti ringrazia. Rispondi «Prego».", "Thank you!", ["You're welcome!", "I'm sorry!", "Good morning!"], "Cerca la parola welcome.", "Prego!", "You're welcome!"),
      write("Merenda", "Completa la richiesta con «per favore» in inglese.", "An egg, ___!", ["please"], "La parola comincia con pl e finisce con ease.", "Un uovo, per favore!", "An egg, please!", "egg"),

      q("Giorni", "In che giorno viene la classe?", "See you on Monday!", ["Lunedì", "Martedì", "Domenica"], "Monday è il giorno dopo domenica.", "Ci vediamo lunedì!", "See you on Monday!"),
      q("Tempo", "Mia ti scrive. Che tempo fa?", "It's sunny today!", ["C’è il sole", "Piove", "Nevica"], "Sun significa sole.", "Oggi c’è il sole!", "It's sunny today!", "sun"),
      q("Vestiti", "Ben dice che piove. Che cosa scegli per restare all’asciutto?", "It's raining.", ["An umbrella", "A pencil", "A basket"], "Pensa alla parola che assomiglia a ombrello.", "Un ombrello.", "An umbrella."),
      q("Cartolina", "Da dove manda la cartolina Mia?", "Hello from London! I love the red buses. Mia", ["Da Londra", "Da Roma", "Da Torino"], "Il nome del posto viene dopo from.", "Un saluto da Londra!", "Hello from London!"),
      q("Biglietti", "Leggi il biglietto di Ben. Che cosa devi portare?", "Picnic on Friday! Bring an apple. Ben", ["Una mela", "Un uovo", "Un libro"], "Bring vuol dire porta. Guarda il nome che segue.", "Porta una mela.", "Bring an apple."),
      order("Biglietti", "Scrivi a Ben «Ci vediamo domenica!»", "See you on Sunday!", "Parti da See you, poi usa on davanti al giorno.", "Ci vediamo domenica!"),

      q("Giochi", "Mia invita la classe a giocare. Che cosa propone?", "Let's play!", ["Giochiamo!", "Mangiamo!", "Dormiamo!"], "Play indica il gioco.", "Giochiamo!", "Let's play!"),
      q("Capacità", "Di’ a Ben che sai saltare.", "Can you jump?", ["Yes, I can.", "No, I can't.", "Yes, I am."], "Riprendi can e scegli la risposta positiva.", "Sì, so saltare.", "Yes, I can."),
      order("Capacità", "Spiega che una mucca sa camminare.", "A cow can walk.", "Inizia con A cow. Metti can prima dell’azione.", "Una mucca sa camminare.", "cow"),
      q("Gioco a turni", "Mia ti passa la palla e dice questa frase. A chi tocca?", "Your turn!", ["A te", "Ancora a Mia", "A nessuno"], "Your significa tuo.", "Tocca a te!", "Your turn!"),
      write("Auguri", "Completa gli auguri di compleanno con «felice» in inglese.", "___ birthday, Ben!", ["happy"], "La parola inizia con h e contiene due p.", "Buon compleanno, Ben!", "Happy birthday, Ben!"),
      q("Insieme", "Mia chiude il cancello. Che cosa propone per domani?", "Let's pick apples tomorrow!", ["Raccogliere mele", "Contare galline", "Piantare semi"], "Pick indica la raccolta. Cerca il nome del frutto.", "Domani raccogliamo le mele!", "Let's pick apples tomorrow!")
    ],
    4: [
      q("Persone", "Mia è la contadina. Continua a parlare di lei.", "Mia is a farmer. ___ has a red hat.", ["She", "He", "They"], "Usa il pronome che significa lei.", "Ha un cappello rosso.", "She has a red hat."),
      q("Persone", "Ben e Mia sono amici. Qual è la forma giusta?", "Ben and Mia ___ friends.", ["are", "is", "am"], "Parli di due persone. Pensa a they.", "Ben e Mia sono amici.", "Ben and Mia are friends."),
      order("Persone", "Descrivi Ben. Ha gli occhi verdi.", "Ben has green eyes.", "Dopo Ben metti has. Il colore viene prima del nome.", "Ben ha gli occhi verdi."),
      q("Possesso", "Lo zaino appartiene a Mia. Di chi è?", "It's ___ bag.", ["her", "his", "our"], "Mia è la proprietaria. Scegli il possessivo che corrisponde a she.", "È il suo zaino.", "It's her bag.", "bag"),
      write("Possesso", "Completa con il possessivo riferito a Ben.", "Ben is here. This is ___ hat.", ["his"], "Con he il possessivo comincia con h e termina con s.", "Questo è il suo cappello.", "This is his hat."),
      q("Possesso", "Tu e Ben mostrate il vostro orto. Come dite «il nostro orto»?", "", ["Our garden", "Their garden", "Her garden"], "Quando parlate di qualcosa che appartiene a voi usate il possessivo di we.", "Il nostro orto.", "Our garden."),

      q("Vicino e lontano", "Mostra una mela che hai in mano.", "___ apple is for you.", ["This", "These", "Those"], "Una sola cosa vicina richiede this.", "Questa mela è per te.", "This apple is for you.", "apple"),
      q("Vicino e lontano", "Indica due mucche lontane sul prato.", "___ cows are black and white.", ["Those", "This", "That"], "Ti serve il plurale di that.", "Quelle mucche sono bianche e nere.", "Those cows are black and white."),
      write("Vicino e lontano", "Completa «Queste uova sono fresche» con la prima parola.", "___ eggs are fresh.", ["these"], "Scegli il plurale di this. Comincia con th e finisce con ese.", "Queste uova sono fresche.", "These eggs are fresh."),
      q("Luoghi", "Dove si trova il pozzo?", "The well is between the house and the barn.", ["Tra la casa e il fienile", "Dietro la casa", "Dentro il fienile"], "Between indica una posizione in mezzo a due cose.", "Il pozzo è tra la casa e il fienile.", "The well is between the house and the barn."),
      order("Luoghi", "Indica dov’è la gallina. È dietro di te.", "The hen is behind you.", "Inizia con The hen is. Behind significa dietro.", "La gallina è dietro di te."),
      q("Luoghi", "Ben ha scritto un indizio. Dove cerchi la pala?", "Look next to the tree.", ["Accanto all’albero", "Sopra l’albero", "Lontano dall’albero"], "Next to vuol dire vicino, di fianco.", "Guarda accanto all’albero.", "Look next to the tree.", "tree"),

      q("Orari", "A che ora si alza Mia?", "I get up at seven o'clock.", ["Alle sette", "Alle otto", "Alle sei"], "Il numero prima di o'clock indica l’ora.", "Mi alzo alle sette.", "I get up at seven o'clock."),
      q("Orari", "Sono le otto e mezza. Rispondi a Ben.", "What time is it?", ["It's half past eight.", "It's eight o'clock.", "It's half past nine."], "Half past indica mezz’ora dopo l’ora indicata.", "Sono le otto e mezza.", "It's half past eight."),
      order("Abitudini", "Racconta che ogni giorno dai da mangiare alle galline. Inizia con I.", "I feed the hens every day.", "Metti il verbo dopo I e lascia every day alla fine.", "Ogni giorno do da mangiare alle galline."),
      write("Abitudini", "Scrivi la forma di milk, mungere, adatta a Ben.", "Ben ___ the cow every morning.", ["milks"], "Con he, she e it di solito si aggiunge una s al verbo.", "Ben munge la mucca ogni mattina.", "Ben milks the cow every morning.", "cow"),
      q("Abitudini", "Quale domanda fai a Mia per sapere quando fa colazione?", "", ["When do you have breakfast?", "Where do you have breakfast?", "What do you have for breakfast?"], "When chiede il momento, where il luogo e what la cosa.", "Quando fai colazione?", "When do you have breakfast?"),
      q("Abitudini", "Ben fa merenda tutti i giorni. Completa.", "Ben ___ a snack every day.", ["has", "have", "having"], "Con una persona sola, come he, have cambia forma.", "Ben fa merenda ogni giorno.", "Ben has a snack every day."),

      q("Tempo", "Perché Mia porta gli stivali da pioggia?", "It's wet and rainy.", ["Piove", "C’è il sole", "Fa molto caldo"], "In rainy ritrovi la parola rain.", "È umido e piove.", "It's wet and rainy.", "rain"),
      order("Tempo", "Chiedi che tempo fa.", "What's the weather like?", "Inizia con What's e metti like alla fine.", "Che tempo fa?"),
      q("Stagioni", "Mia è in Italia. A marzo comincia una nuova stagione. Quale?", "", ["Spring", "Autumn", "Winter"], "Dopo l’inverno arriva la primavera. Il suo nome inizia con sp.", "È primavera.", "It's spring."),
      q("Stagioni", "Che stagione descrive Ben?", "It's hot. We swim in July. School is over.", ["Summer", "Winter", "Spring"], "July è luglio. Pensa alle vacanze scolastiche in Italia.", "È estate.", "It's summer."),
      write("Stagioni", "Scrivi «autunno» in inglese. Puoi usare la parola britannica o americana.", "In ___ the leaves fall.", ["autumn", "fall"], "La parola britannica inizia con au. Quella americana coincide con il verbo nella frase.", "In autunno cadono le foglie.", "In autumn the leaves fall."),
      q("Vestiti", "In inverno Ben dice di avere freddo. Che cosa gli offri?", "I'm cold!", ["A warm coat", "An ice cream", "A swimsuit"], "Warm vuol dire caldo. Coat è un cappotto.", "Un cappotto caldo.", "A warm coat."),

      q("Calendario", "Quando si tiene il mercato?", "Market day is Saturday.", ["Sabato", "Domenica", "Giovedì"], "Saturday viene prima di Sunday.", "Il mercato si tiene il sabato.", "Market day is Saturday."),
      write("Calendario", "Scrivi in inglese il giorno dopo Monday.", "Today is Monday. Tomorrow is ___.", ["tuesday"], "È martedì. In inglese inizia con Tue e finisce con sday.", "Domani è martedì.", "Tomorrow is Tuesday."),
      q("Calendario", "Mia semina a maggio. Completa.", "I plant seeds ___ May.", ["in", "on", "at"], "Davanti ai mesi usa la stessa preposizione delle stagioni.", "Semino a maggio.", "I plant seeds in May.", "seeds"),
      q("Calendario", "Quale mese completa il calendario della fattoria?", "August, ___, October", ["September", "November", "July"], "Tra agosto e ottobre c’è settembre.", "Agosto, settembre, ottobre.", "August, September, October."),
      order("Calendario", "Di’ che la festa è venerdì.", "The party is on Friday.", "Comincia con The party. Prima del giorno della settimana usa on.", "La festa è venerdì."),
      q("Feste", "La classe prepara zucche per la sera del 31 ottobre. Per quale festa?", "31 October", ["Halloween", "Christmas", "Easter"], "Christmas è Natale. Easter è Pasqua.", "È Halloween!", "It's Halloween!", "pumpkin"),

      q("Permessi", "Vuoi dare da mangiare alle galline. Chiedi il permesso.", "", ["Can I feed the hens?", "Can you feed the hens?", "Can hens fly?"], "Per chiedere se tu puoi fare qualcosa, inizia con Can I.", "Posso dare da mangiare alle galline?", "Can I feed the hens?"),
      order("Richieste", "Chiedi a Ben di aiutarti. Metti «per favore» alla fine.", "Can you help me, please?", "Per chiedere aiuto usa Can you, poi il verbo help.", "Puoi aiutarmi, per favore?"),
      q("Istruzioni", "Qual è la prima cosa da fare?", "First wash the carrots. Then cut them.", ["Lavare le carote", "Tagliare le carote", "Piantare le carote"], "First significa per prima cosa. Then introduce il passo successivo.", "Prima lava le carote. Poi tagliale.", "First wash the carrots. Then cut them.", "carrot"),
      q("Istruzioni", "Che cosa vieta il cartello?", "Don't pick the flowers.", ["Raccogliere i fiori", "Annaffiare i fiori", "Piantare i fiori"], "Don't precede l’azione vietata. Pick significa raccogliere.", "Non raccogliere i fiori.", "Don't pick the flowers.", "flower"),
      write("Capacità", "Completa con il verbo che significa «saper fare».", "I ___ ride a bike.", ["can"], "Inizia con c e ha tre lettere.", "So andare in bicicletta.", "I can ride a bike."),
      q("Capacità", "Come rispondi se non sai nuotare?", "Can you swim?", ["No, I can't.", "Yes, I can.", "No, I'm not."], "Nella risposta negativa usa can con la negazione.", "No, non so nuotare.", "No, I can't."),

      q("Mercato", "Leggi il cartello a Londra. Quanto costa una zucca?", "Pumpkins £3 each", ["Tre sterline", "Tre dollari", "Trenta sterline"], "Il simbolo £ indica la sterlina. Each significa ciascuna.", "Tre sterline ciascuna.", "Three pounds each.", "pumpkin"),
      q("Mercato", "Leggi il prezzo di due mele a New York.", "Two apples for $1", ["One dollar", "Two dollars", "One pound"], "Il simbolo $ indica il dollaro. Il prezzo vale per tutte e due le mele.", "Due mele per un dollaro.", "Two apples for one dollar."),
      order("Mercato", "Chiedi quanto costa il miele.", "How much is the honey?", "Inizia con How much e poi usa is.", "Quanto costa il miele?"),
      q("Mercato", "Quale domanda serve per contare le uova?", "___ eggs do we need?", ["How many", "How much", "How old"], "Le uova si possono contare una a una. Usa many.", "Quante uova ci servono?", "How many eggs do we need?"),
      write("Mercato", "Scrivi «sterline» dopo il prezzo.", "£5 = five ___", ["pounds"], "Il singolare è pound. Aggiungi la lettera del plurale.", "Cinque sterline.", "Five pounds.", "coin"),
      q("Mercato", "Una cliente chiede delle carote. Quante ne vuole?", "Can I have six carrots, please?", ["6", "16", "60"], "Six è il numero breve. Gli altri due si dicono sixteen e sixty.", "Posso avere sei carote, per favore?", "Can I have six carrots, please?"),

      q("In questo momento", "Che cosa sta facendo Mia adesso?", "Mia is watering the plants.", ["Annaffia le piante", "Vende le piante", "Conta le piante"], "Watering indica che sta dando acqua alle piante.", "Mia sta annaffiando le piante.", "Mia is watering the plants.", "watering"),
      order("In questo momento", "Di’ che Ben sta correndo.", "Ben is running.", "Metti is tra il nome di Ben e l’azione in corso.", "Ben sta correndo."),
      write("In questo momento", "Completa con la forma in -ing di pick.", "We are ___ apples now.", ["picking"], "Aggiungi ing alla parola pick.", "Ora stiamo raccogliendo mele.", "We are picking apples now."),
      q("Messaggi", "A che ora Mia aspetta Ben?", "Hi Ben! Come to the farm at four. Bring your boots. Mia", ["Alle quattro", "Alle due", "Alle cinque"], "Cerca il numero dopo at.", "Vieni alla fattoria alle quattro.", "Come to the farm at four."),
      q("Inviti", "Accetta l’invito della classe.", "Would you like to come to our picnic?", ["Yes, I'd love to!", "No, thank you.", "It's a picnic."], "I'd love to significa che lo faresti con piacere.", "Sì, molto volentieri!", "Yes, I'd love to!"),
      order("Ringraziamenti", "Ringrazia per il regalo.", "Thank you for the present!", "Comincia con Thank you e collega il regalo con for.", "Grazie per il regalo!")
    ],
    5: [
      q("Messaggi", "Leggi il messaggio. Perché Mia scrive a Ben?", "Hi Ben! Can you help me pick apples on Saturday? Mia", ["Per chiedere aiuto", "Per vendere le mele", "Per cambiare il giorno"], "La richiesta comincia con Can you help me.", "Puoi aiutarmi a raccogliere mele sabato?", "Can you help me pick apples on Saturday?"),
      q("Messaggi", "Ben risponde a Mia. Quando è libero?", "I have football practice in the morning. I can come after lunch.", ["Nel pomeriggio", "Prima di colazione", "La mattina"], "After lunch vuol dire dopo pranzo.", "Posso venire dopo pranzo.", "I can come after lunch."),
      order("Messaggi", "Proponi di incontrarvi alle tre. Inizia con Let's.", "Let's meet at three o'clock.", "Dopo Let's usa meet. Per l’ora scegli at.", "Incontriamoci alle tre."),
      write("Messaggi", "Chiedi dove incontrarvi. Scrivi la parola che significa «dove».", "___ can we meet?", ["where"], "La domanda riguarda un luogo. La parola comincia con wh e finisce in ere.", "Dove possiamo incontrarci?", "Where can we meet?"),
      q("Messaggi", "Il punto d’incontro è cambiato. Dove vai?", "The shop is closed. Please wait for me at the school gate instead.", ["Al cancello della scuola", "Dentro il negozio", "Alla fermata del bus"], "Instead indica un cambio di piano. Cerca il luogo dopo at.", "Aspettami invece al cancello della scuola.", "Please wait for me at the school gate instead."),
      write("Messaggi", "Rispondi con due parole inglesi per dire «Ci vediamo» prima dell’orario.", "___ at three!", ["see you"], "Il primo verbo significa vedere. Poi aggiungi il pronome tu.", "Ci vediamo alle tre!", "See you at three!"),

      q("Ogni giorno o adesso?", "Mia descrive una sua abitudine. Scegli il verbo.", "I usually ___ eggs before school.", ["collect", "collects", "am collecting"], "Usually segnala un’abitudine. Con I usa la forma base del verbo.", "Di solito raccolgo le uova prima della scuola.", "I usually collect eggs before school."),
      q("Ogni giorno o adesso?", "Ben è occupato proprio adesso. Che cosa dice?", "I can't talk now. I ___ the cows.", ["am feeding", "feeds", "feed"], "Now indica l’azione in corso. Usa am seguito dalla forma in -ing.", "Sto dando da mangiare alle mucche.", "I am feeding the cows."),
      write("Abitudini", "Completa con il verbo go alla forma giusta.", "Mia ___ to the market on Fridays.", ["goes"], "Con she il verbo go prende la desinenza es.", "Mia va al mercato il venerdì.", "Mia goes to the market on Fridays."),
      order("Abitudini", "Chiedi se Ben lavora la domenica.", "Does Ben work on Sundays?", "Inizia con Does e poi metti il nome di Ben. Usa la forma base di work.", "Ben lavora la domenica?"),
      q("In questo momento", "Che cosa sta preparando Mia oggi?", "Ben usually makes lunch. Today I'm making soup and he's washing the carrots.", ["Prepara la zuppa", "Lava le carote", "Va al mercato"], "Mia parla in prima persona. Cerca I'm dopo Today.", "Oggi preparo io la zuppa.", "Today I'm making soup."),
      write("In questo momento", "Completa la domanda con la forma corretta di be.", "What ___ the children doing now?", ["are"], "Children è un plurale. Usa la stessa forma che useresti con they.", "Che cosa stanno facendo ora i bambini?", "What are the children doing now?"),

      q("Luoghi", "Che cosa si trova di fronte al negozio?", "The school is next to the park. The farm is opposite the shop.", ["La fattoria", "La scuola", "Il parco"], "Cerca opposite, che indica una posizione di fronte.", "La fattoria è di fronte al negozio.", "The farm is opposite the shop."),
      order("Indicazioni", "Chiedi come arrivare alla fattoria.", "How do I get to the farm?", "Inizia con How do I. Per arrivare in un posto usa get to.", "Come arrivo alla fattoria?"),
      q("Indicazioni", "Quando devi svoltare a sinistra?", "Go straight on. Turn left after the bridge.", ["Dopo il ponte", "Prima del ponte", "Sul ponte"], "After significa dopo. Bridge è il ponte.", "Svolta a sinistra dopo il ponte.", "Turn left after the bridge."),
      write("Indicazioni", "Scrivi il contrario di left per svoltare a destra.", "Turn ___ at the tree.", ["right"], "Comincia con r e finisce come night.", "Gira a destra all’albero.", "Turn right at the tree.", "tree"),
      q("Descrizioni", "Mia descrive il cortile. Quale frase è corretta?", "There ___ two trees and a small pond.", ["are", "is", "am"], "Il primo gruppo è plurale. Usa la forma di there is per più oggetti.", "Ci sono due alberi e un piccolo stagno.", "There are two trees and a small pond."),
      q("Descrizioni", "Mia aspetta una persona con gli occhiali. Chi cerca?", "Tom has a red cap. Jo has glasses and a blue coat. Sam has a green bag.", ["Jo", "Tom", "Sam"], "Cerca glasses, cioè occhiali.", "Jo ha gli occhiali e un cappotto blu.", "Jo has glasses and a blue coat."),

      q("Al mercato", "Leggi il listino. Quanto paghi per due carote e una zucca?", "Carrots £1 each. Pumpkins £3 each.", ["Five pounds", "Four pounds", "Six pounds"], "Each indica il prezzo di un solo pezzo. Somma uno, uno e tre.", "Cinque sterline.", "Five pounds.", "coin"),
      q("Al mercato", "Sei negli Stati Uniti. Quanto resto ricevi?", "The apples cost three dollars. You pay with five dollars.", ["Two dollars", "Eight dollars", "Two pounds"], "Togli il prezzo da quanto paghi e mantieni la valuta in dollari.", "Due dollari.", "Two dollars."),
      write("Al mercato", "Completa con una parola per chiedere il prezzo del latte.", "How ___ is the milk?", ["much"], "Per i prezzi usa How seguito da una parola che inizia con m e finisce con ch.", "Quanto costa il latte?", "How much is the milk?", "milk"),
      order("Al mercato", "Chiedi quanto costano queste mele.", "How much are these apples?", "Inizia con How much. Il soggetto è plurale, quindi usa are.", "Quanto costano queste mele?"),
      q("Al mercato", "Vuoi comprare del miele. Completa la richiesta.", "Can I have ___ honey, please?", ["some", "a", "an"], "Honey si misura in quantità. Per dire «del» qui usa some.", "Posso avere del miele, per favore?", "Can I have some honey, please?", "honey"),
      q("Al mercato", "La cliente finisce la spesa. Come risponde?", "Anything else?", ["No, that's all. Thanks!", "Yes, two more apples.", "Yes, some eggs."], "Il venditore chiede se vuole altro. That's all significa è tutto.", "No, è tutto. Grazie!", "No, that's all. Thanks!"),

      q("In cucina", "Quale ingrediente manca per preparare i pancake?", "We need flour, eggs and milk. We've got eggs and milk.", ["Flour", "Eggs", "Milk"], "Confronta l’elenco dopo need con quello dopo we've got.", "Ci serve la farina.", "We need flour."),
      q("In cucina", "Che cosa aggiungi per ultimo alla macedonia?", "First cut the apples. Then add the strawberries. Finally add some honey.", ["Miele", "Mele", "Fragole"], "Finally indica l’ultimo passaggio.", "Alla fine aggiungi del miele.", "Finally add some honey."),
      write("In cucina", "Scrivi il plurale di tomato per la lista della spesa.", "Two ___ and a carrot", ["tomatoes"], "Il plurale di tomato si forma aggiungendo es.", "Due pomodori e una carota.", "Two tomatoes and a carrot.", "tomato"),
      order("Preferenze", "Di’ che le fragole sono il tuo frutto preferito. Inizia con Strawberries.", "Strawberries are my favourite fruit.", "Inizia con Strawberries, poi usa are e il possessivo my.", "Le fragole sono il mio frutto preferito."),
      q("Preferenze", "Ben non beve latte. Quale bevanda sceglie?", "I don't drink milk. I'd like some apple juice, please.", ["Succo di mela", "Latte", "Acqua"], "I'd like indica che cosa desidera Ben.", "Vorrei del succo di mela, per favore.", "I'd like some apple juice, please."),
      write("In cucina", "Scrivi due parole inglesi per dire «Quante» davanti a un nome numerabile.", "___ eggs are in the bowl?", ["how many"], "Inizia con How e scegli la parola che usi per oggetti che si contano.", "Quante uova ci sono nella ciotola?", "How many eggs are in the bowl?"),

      q("Cartoline", "A Londra, quali lingue parla Asha a casa?", "Hi! I live in London. At home we speak English and Punjabi. What about you?", ["Inglese e punjabi", "Solo inglese", "Inglese e italiano"], "Cerca le due lingue unite da and dopo speak.", "A casa parliamo inglese e punjabi.", "At home we speak English and Punjabi."),
      q("Feste", "Leggi l’invito di Asha per Diwali. Che cosa fa la sua famiglia?", "Come to our home for Diwali! We light lamps and share sweets.", ["Accende lampade e offre dolci", "Decora un albero", "Intaglia zucche"], "Lamps sono le lampade. Sweets sono i dolci.", "Accendiamo lampade e condividiamo dolci.", "We light lamps and share sweets."),
      q("Parole nel mondo", "Come chiama Alex le patatine in sacchetto?", "Sam in London calls them crisps. Alex in Boston calls them chips.", ["Chips", "Crisps", "Carrots"], "Cerca la parola usata da Alex, nella seconda frase.", "Alex le chiama chips.", "Alex calls them chips."),
      q("Cartoline", "Che stagione è a dicembre per Finn a Sydney?", "It's December in Sydney. We go to the beach in the summer holidays. Finn", ["Estate", "Inverno", "Primavera"], "Cerca il nome della stagione prima di holidays.", "Andiamo al mare durante le vacanze estive.", "We go to the beach in the summer holidays."),
      order("Cartoline", "Chiedi alla classe di Finn dove vive. Usa you.", "Where do you live?", "Inizia con Where e poi usa do prima di you.", "Dove abitate?"),
      write("Cartoline", "Scrivi «dall’Italia» in inglese per completare il saluto.", "Greetings ___!", ["from Italy"], "Usa from e poi il nome inglese del Paese.", "Saluti dall’Italia!", "Greetings from Italy!"),

      q("Suoni simili", "Leggi ad alta voce le tre parole. Quale significa pecora?", "", ["Sheep", "Ship", "Shop"], "Il suono vocalico di sheep è più lungo di quello di ship, nave.", "Una pecora.", "A sheep."),
      q("Suoni simili", "Quale parola indica un posto sulla costa? Prova a pronunciarle tutte.", "", ["Beach", "Peach", "Bee"], "La parola inglese per spiaggia inizia con b e fa rima con peach, pesca.", "Una spiaggia.", "A beach."),
      q("Suoni uguali", "Two e too si pronunciano allo stesso modo. Quale significa «anche»?", "I like apples ___!", ["too", "two", "to"], "Two indica un numero. La parola per anche termina con due o.", "Anche a me piacciono le mele!", "I like apples too!"),
      write("Suoni uguali", "Completa la frase con «sole». Suona come son, che significa figlio.", "The ___ is shining.", ["sun"], "Cambia la vocale di son con una u.", "Il sole splende.", "The sun is shining.", "sun"),
      q("Parole in contesto", "Che cosa significa water nella seconda frase?", "I drink water. I water the plants.", ["Annaffio", "Acqua", "Bevo"], "Nella seconda frase water esprime ciò che fai alle piante.", "Annaffio le piante.", "I water the plants."),
      order("Parole in contesto", "Ora usa water come nome. Di’ che ti serve dell’acqua.", "I need some water.", "Comincia con I need e usa some per indicare una quantità.", "Mi serve dell’acqua."),

      q("Inviti", "Per quale occasione ricevi questo invito?", "Bring a basket to Maple Farm on Sunday. Let's celebrate the apple harvest together!", ["La festa della raccolta delle mele", "Un compleanno", "Una partita di calcio"], "Harvest significa raccolto. Cerca cosa festeggiare dopo celebrate.", "Festeggiamo insieme la raccolta delle mele!", "Let's celebrate the apple harvest together!"),
      write("Inviti", "Scrivi due parole per salutare Mia all’inizio di una lettera. Usa «Cara Mia».", "___, can you come to the farm?", ["Dear Mia"], "Prima del nome usa Dear, che inizia con D e finisce con ear.", "Cara Mia, puoi venire alla fattoria?", "Dear Mia, can you come to the farm?"),
      order("Auguri", "Scrivi un augurio di buon compleanno a Ben. Metti il nome alla fine.", "Happy birthday, Ben!", "Parti da Happy e metti birthday prima del nome.", "Buon compleanno, Ben!"),
      q("Imprevisti", "Mia non ha capito l’orario. Come chiede di ripeterlo?", "", ["Can you say that again, please?", "Can I go home, please?", "Is that your watch?"], "Again significa di nuovo.", "Puoi ripeterlo, per favore?", "Can you say that again, please?"),
      write("Ringraziamenti", "Completa con due parole per ringraziare Ben.", "___ for your help, Ben!", ["thank you", "many thanks"], "La prima parola inizia con th. La seconda è il pronome che significa tu.", "Grazie per il tuo aiuto, Ben!", "Thank you for your help, Ben!"),
      order("Un nuovo invito", "Invita la classe in fattoria con una domanda cortese. Inizia con Would.", "Would you like to visit us?", "Dopo Would you like aggiungi to, poi il verbo e il pronome us.", "Vi piacerebbe venire a trovarci?")
    ]
  };
})();

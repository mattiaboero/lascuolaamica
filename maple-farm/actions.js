// Maple Farm · Dialoghi durante il lavoro. La prima alternativa è quella corretta.
// Le varianti ruotano se si ripete la stessa azione con lo stesso prodotto.
(() => {
  const goods = {
    // Nome sul cartellino, nome nella frase, prodotto in italiano, tipo di pianta, indizio.
    carrot:     ['carrot', 'carrots', 'le carote', 'carota', 'Inizia con ca e ha due r.'],
    tomato:     ['tomato', 'tomatoes', 'i pomodori', 'pomodoro', 'Inizia con to e finisce con to.'],
    corn:       ['corn', 'corn', 'il mais', 'mais', 'Quattro lettere. Inizia con co.'],
    pumpkin:    ['pumpkin', 'pumpkins', 'le zucche', 'zucca', 'La prima parte della parola è pump.'],
    strawberry: ['strawberry', 'strawberries', 'le fragole', 'fragola', 'Cerca la parola che inizia con straw.'],
    apple:      ['apple', 'apples', 'le mele', 'mela', 'Ci sono due p vicine.'],
    milk:       ['milk', 'milk', 'il latte', 'latte', 'Inizia con m e finisce con k.'],
    egg:        ['egg', 'eggs', 'le uova', 'uovo', 'Cerca la parola con due g.']
  };
  const meaning = {
    carrot:'È l’ortaggio arancione che cresce sotto terra.', tomato:'È l’ingrediente rosso della salsa per la pizza.',
    corn:'I suoi chicchi crescono sulle pannocchie.', pumpkin:'Si svuota per fare una lanterna a Halloween.',
    strawberry:'È un frutto rosso con tanti puntini in superficie.', apple:'Questo frutto cresce sul melo.',
    milk:'Lo ottieni mungendo la mucca.', egg:'Lo trovi nel nido della gallina.'
  };
  const labels = {till:'La terra', plant:'La semina', water:'L’acqua', harvest:'La raccolta', sell:'La vendita'};
  const turns = new Map();
  function next(key, length, offset) {
    const n = turns.get(key) ?? (offset % length);
    turns.set(key, (n + 1) % length);
    return n;
  }

  window.farmQuestion = (grade, action, item) => {
    grade = Number(grade);
    const till = action === 'till';
    const growing = action === 'water' || action === 'plant';
    const group = Object.keys(goods).slice(0, growing ? 5 : 8);
    if (!Object.hasOwn(labels, action) || ![2,3,4,5].includes(grade) || (!till && !group.includes(item))) {
      throw new RangeError('Combinazione di classe, azione e prodotto non prevista.');
    }
    const key = grade + ':' + action + ':' + (till ? '' : item);
    const [noun, food, product, crop, clue] = till ? [] : goods[item];
    const topic = labels[action];
    const picture = till ? 'shovel' : item;
    // Se en ha uno spazio da completare ricaviamo direttamente la frase corretta.
    const q = (prompt, en, choices, hint, it, say = en.replace('___', choices[0]), icon = picture) =>
      ({topic, prompt, en, choices, hint, it, say, picture:icon});
    const choose = (...list) => list[next(key, list.length, till ? 0 : group.indexOf(item))];

    if (till) {
      switch (grade) {
        case 2: return choose(
          q('Ti serve la pala per lavorare la terra. Come si chiama?', 'A ___', ['shovel','basket','hat'], 'Comincia con sh, come shoes.', 'Una pala.', 'A shovel.'),
          q('Dove ti chiede di scavare Ben?', 'Dig here!', ['Qui','Lontano','Là'], 'Here è il posto in cui sei ora.', 'Scava qui!'),
          q('Stai scavando. Qual è la parola per «terra»?', 'Dig the ___!', ['soil','sky','sun'], 'La parola che cerchi finisce con il.', 'Scava la terra!')
        );
        case 3: return choose(
          q('Chiedi la pala a Mia per scavare.', '', ['A shovel, please.','A basket, please.','An apple, please.'], 'La parola per pala comincia con sh.', 'Una pala, per favore.', 'A shovel, please.'),
          q('Ben ti indica la zolla da lavorare. Cosa ti chiede?', 'Dig here, please.', ['Scava qui','Semina qui','Aspetta qui'], 'Dig è l’azione che fai con la pala.', 'Scava qui, per favore.'),
          q('Invita Mia a scavare insieme a te.', "Let's ___ together!", ['dig','eat','swim'], 'Il verbo che cerchi inizia con d.', 'Scaviamo insieme!')
        );
        case 4: return choose(
          q('Mia ha una pala. Chiedile il permesso di usarla.', '', ['Can I use your shovel?', 'Can I sell your shovel?', 'Can I use your basket?'], 'Per dire «usare» scegli use. Shovel significa pala.', 'Posso usare la tua pala?', 'Can I use your shovel?'),
          q('Stai preparando il terreno con Ben. Completa.', 'We ___ digging the soil.', ['are','is','am'], 'Tu e Ben insieme siete we. Quale forma di be va con we?', 'Stiamo scavando la terra.'),
          q('Quando devi scavare, secondo Mia?', 'Dig the soil before lunch.', ['Prima di pranzo','Dopo pranzo','Durante il pranzo'], 'Before indica che qualcosa viene prima.', 'Scava la terra prima di pranzo.')
        );
        case 5: return choose(
          q('Segui il piano di Mia. Che cosa fai subito dopo aver scavato?', 'First dig the soil, then plant the seeds. Water them last.', ['Semino','Annaffio','Raccolgo'], 'Cerca l’azione dopo then. Last indica l’ultimo passaggio.', 'Prima scava la terra, poi semina. Alla fine annaffia i semi.'),
          q('Ben ti chiede perché stai scavando. Spiega che vuoi seminare.', 'Why are you digging?', ['To plant some seeds.','To sell my eggs.','To feed the hens.'], 'Per indicare uno scopo puoi usare to seguito dal verbo. Seeds sono i semi.', 'Per seminare.', 'To plant some seeds.'),
          q('Segui il consiglio di Ben. Di chi è la pala che usi?', "Ben says, ‘Mia has her own shovel. You can use mine.’", ['Di Ben','Di Mia','La mia'], 'Mine si riferisce a chi parla. Chi ti ha prestato la pala?', 'Mia ha già una pala. Puoi usare la mia.', "Mia has her own shovel. You can use mine.")
        );
      }
    }

    // Alternative dello stesso tipo, adatte al nome e alla frase.
    const index = group.indexOf(item);
    const options = format => [0,1,3].map(offset => format(...goods[group[(index + offset) % group.length]]));
    const seeds = noun + ' seeds';
    const seedLabel = seeds[0].toUpperCase() + seeds.slice(1) + '.';
    const plants = noun + ' plants';
    const milk = item === 'milk';
    const collect = item === 'egg' ? 'collect' : item === 'carrot' ? 'pull up' : item === 'corn' ? 'harvest' : 'pick';
    const task = milk ? 'milk the cow' : collect + ' the ' + food;
    const collecting = milk ? 'milking the cow' : task.replace(/^\w+/, verb => verb + 'ing');
    const work = milk ? 'mungere la mucca' : 'raccogliere ' + product;
    const doing = milk ? 'mungendo la mucca' : 'raccogliendo ' + product;
    const countable = !(milk || item === 'corn');
    const show = countable ? 'these' : 'this';
    const pronoun = countable ? 'them' : 'it';

    if (action === 'plant') {
      switch (grade) {
        case 2: return choose(
          q('Semini ' + product + '. Scegli il nome inglese sulla bustina.', '___ seeds', options(word => word), clue, 'Semi di ' + crop + '.', seedLabel),
          q('Che cosa metti nella terra per far crescere ' + product + '?', '', ['Seeds','Eggs','Books'], 'La parola «semi» comincia con se.', 'Semi di ' + crop + '.', seedLabel, 'seeds')
        );
        case 3: return choose(
          q('Semini ' + product + '. Quale istruzione stai seguendo?', '', options(word => 'Plant ' + word + ' seeds.'), 'Plant significa pianta. ' + clue, 'Semina ' + product + '.', 'Plant ' + seeds + '.'),
          q('Spiega che metti i semi di ' + crop + ' dentro la terra.', 'Put the ' + seeds + ' ___ the soil.', ['in','behind','next to'], 'Ti serve la parola che significa «dentro».', 'Metti i semi di ' + crop + ' nella terra.', undefined, 'seeds')
        );
        case 4: return choose(
          q('Stai seminando ' + product + ' proprio ora. Rispondi a Ben.', 'What are you doing?', ["I'm planting " + seeds + '.', "I'm selling " + seeds + '.', "I'm counting " + seeds + '.'], 'Il verbo plant indica la semina. Cerca la sua forma in -ing.', 'Sto seminando ' + product + '.', "I'm planting " + seeds + '.'),
          q('Mostra a Mia i semi di ' + crop + ' che tieni in mano.', '___ are my ' + seeds + '.', ['These','This','Those'], 'Sono più semi, vicini a te. Cerca il plurale di this.', 'Questi sono i miei semi di ' + crop + '.', undefined, 'seeds')
        );
        case 5: return choose(
          q('Leggi il biglietto di Mia. Chi semina ' + product + ' oggi?', 'I usually plant the ' + seeds + ', but today it’s your turn. Mia', ['Io','Mia','Ben'], 'Mia ti scrive «your turn», cioè «il tuo turno».', 'Di solito semino io ' + product + ', ma oggi tocca a te.', 'I usually plant the ' + seeds + ', but today it’s your turn.'),
          q('Ben ti chiede di seminare ' + product + '. Come gli dici che lo stai già facendo?', 'Can you plant the ' + seeds + '?', ["I'm planting them now.", "I sell them on Fridays.", "I'm washing them now."], 'Usa now per dire «ora» e them per riprendere seeds.', 'Sto seminando proprio adesso.', "I'm planting them now.", 'seeds')
        );
      }
    }

    if (action === 'water') {
      switch (grade) {
        case 2: return choose(
          q('Annaffi ' + product + '. Che cosa metti nell’annaffiatoio?', '', ['Water','Milk','Honey'], 'La parola «acqua» inizia con w.', 'Acqua, per favore.', 'Water, please.', 'watering'),
          q('Mia ti dice cosa annaffiare. Quale pianta indica?', 'Water the ' + plants + '!', options((word,f,p,type) => type), meaning[item], 'Annaffia le piante di ' + crop + '!')
        );
        case 3: return choose(
          q('Che cosa devi fare con le piante di ' + crop + '?', 'Water the ' + plants + ', please.', ['Annaffiarle','Contarle','Venderle'], 'Water è «acqua». Come verbo indica cosa fai con l’annaffiatoio.', 'Annaffia le piante di ' + crop + ', per favore.', undefined, 'watering'),
          q('Per annaffiare ' + product + ', chiedi l’annaffiatoio.', 'Can I have the ___, please?', ['watering can','basket','shovel'], 'Cerca il nome dell’attrezzo che contiene la parola water.', 'Posso avere l’annaffiatoio, per favore?', undefined, 'watering')
        );
        case 4: return choose(
          q('Di’ a Ben che stai annaffiando ' + product + '.', 'I ___ the ' + plants + ' now.', ['am watering','is watering','are watering'], 'Per dire che cosa stai facendo, dopo I usa am e il verbo in -ing.', 'Ora sto annaffiando le piante di ' + crop + '.', undefined, 'watering'),
          q('Chiedi a Mia di aiutarti ad annaffiare ' + product + '.', 'Can you help ___ water the ' + plants + '?', ['me','I','my'], 'Dopo help ti serve la forma che significa «me».', 'Mi aiuti ad annaffiare le piante di ' + crop + '?')
        );
        case 5: return choose(
          q('Ben vuole sapere perché stai annaffiando. Qual è il motivo?', 'I’m watering the ' + plants + ' because the soil is dry.', ['La terra è secca','Sta piovendo','Le piante sono in vendita'], 'Because introduce la ragione. Dry è il contrario di wet.', 'Annaffio le piante di ' + crop + ' perché la terra è secca.', undefined, 'watering'),
          q('Leggi la nota di Ben. Quando è il turno delle piante di ' + crop + '?', 'Water the ' + plants + ' now. The flowers can wait until tonight.', ['Subito','Stasera','Domani mattina'], 'Now e tonight indicano due momenti diversi. Quale trovi accanto a plants?', 'Annaffia subito le piante di ' + crop + '. I fiori possono aspettare fino a stasera.')
        );
      }
    }

    if (action === 'harvest') {
      switch (grade) {
        case 2: return choose(
          q('Guarda ' + product + '. Quale nome scegli per il cartellino?', '', options(word => word), clue, 'Ecco ' + product + '!', 'Look! ' + food[0].toUpperCase() + food.slice(1) + '!'),
          q('Mostra a Ben ' + product + ' che hai appena preso.', 'Look! ___!', options((word,f) => f[0].toUpperCase() + f.slice(1)), clue, 'Guarda! Ecco ' + product + '!')
        );
        case 3: return choose(
          q('Ben ti chiede di ' + work + '. Che cosa porti a casa?', '', options((word,f) => f), clue, 'Ho preso ' + product + '.', "I've got some " + food + '.'),
          q('Vuoi ' + work + '. Che cosa dici a Mia?', "Let's ___!", [task,'water the plants','plant some seeds'], 'Cerca il verbo ' + (milk ? 'milk, mungere.' : collect + ', raccogliere.'), milk ? 'Mungiamo la mucca!' : 'Raccogliamo ' + product + '!')
        );
        case 4: return choose(
          q('Racconta cosa fai adesso. Stai ' + doing + '.', 'What are you doing?', ["I'm " + collecting + '.', "I'm selling " + food + '.', "I'm buying " + food + '.'], 'Cerca la forma in -ing di ' + (milk ? 'milk.' : collect + '.'), 'Sto ' + doing + '.', "I'm " + collecting + '.'),
          q('Mostra ' + product + ' a Mia. Completa la frase.', 'Look! ___ ' + food + ' ' + (countable ? 'are' : 'is') + ' fresh.', [countable ? 'These' : 'This', countable ? 'This' : 'These', countable ? 'That' : 'Those'], countable ? 'Parli di più cose. Cerca il plurale di this.' : 'Con ' + food + ' si usa il singolare.', (countable ? 'Guarda! ' + product[0].toUpperCase() + product.slice(1) + ' sono fresch' + (item === 'tomato' ? 'i' : 'e') + '!' : milk ? 'Guarda! Questo latte è fresco.' : 'Guarda! Questo mais è fresco.'))
        );
        case 5: return choose(
          q('Mia vuole sapere se puoi ' + work + '. Rispondi che lo stai facendo proprio adesso.', 'Can you ' + task + '?', ["Yes, I'm " + collecting + ' now.', 'Yes, I can do it tomorrow.', "Sorry, I'm busy."], 'Now indica che hai già iniziato. Tomorrow significa domani.', 'Sì, sto ' + doing + ' proprio ora.', "Yes, I'm " + collecting + ' now.'),
          q('Mia ti dà un incarico. Che cosa fai per prima cosa?', 'Before you go to the shop, please ' + task + '.', [milk ? 'Mungo la mucca' : 'Raccolgo ' + product, 'Vado al negozio', 'Vendo ' + product], 'Before significa «prima di». La prima azione è quella che segue please.', (milk ? 'Per favore, mungi la mucca prima di andare al negozio.' : 'Per favore, raccogli ' + product + ' prima di andare al negozio.'))
        );
      }
    }

    switch (grade) {
      case 2: return choose(
        q('Vendi ' + product + '. Scegli il cartello per il banco.', '', options((word,f) => f), clue, 'Vendo ' + product + '.', 'I sell ' + food + '.'),
        q('Che cosa ti chiede il cliente?', 'Some ' + food + ', please.', options((word,f,p) => p), meaning[item], 'Vorrei ' + product + ', per favore.')
      );
      case 3: return choose(
        q('Il cliente vuole ' + product + '. Che cosa dice?', '', options((word,f) => 'Some ' + f + ', please.'), 'Please significa «per favore». ' + clue, 'Vorrei ' + product + ', per favore.', 'Some ' + food + ', please.'),
        q('Passa ' + product + ' al cliente. Che cosa dici alla consegna?', 'Can I have some ' + food + '?', ['Here you are!', 'Good night!', "I’m sorry, I have none."], 'Cerca il modo per dire «Ecco a te». Comincia con Here.', 'Ecco a te!', 'Here you are!')
      );
      case 4: return choose(
        q('Il cliente vuole ' + product + '. Chiedi in inglese la quantità.', '___ ' + food + ' would you like?', [countable ? 'How many' : 'How much', countable ? 'How much' : 'How many', 'How old'], countable ? 'Puoi contare i singoli pezzi. Scegli many.' : 'Il nome ' + food + ' indica una quantità. Scegli much.', (countable ? (item === 'tomato' ? 'Quanti ' : 'Quante ') : 'Quanto ') + product.split(' ')[1] + ' desidera?'),
        q('Il cliente indica ' + product + ' qui sul banco. Chiede il prezzo.', 'How much ___ ' + show + ' ' + food + '?', [countable ? 'are' : 'is', countable ? 'is' : 'are', 'am'], countable ? 'These è plurale. Usa il verbo al plurale.' : 'This è singolare. Usa il verbo al singolare.', (countable ? 'Quanto costano ' : 'Quanto costa ') + product + '?')
      );
      case 5: return choose(
        q('Il cliente vuole ' + product + '. Qual è la sua richiesta?', "I'd like some " + food + ', please. Can you put ' + pronoun + ' in my bag?', ['Usare la sua borsa','Tenere tutto sul banco','Portare tutto a casa sua'], 'Cerca il luogo dopo in. My bag è la borsa di chi parla.', 'Vorrei ' + product + ', per favore. Puoi mettere tutto nella mia borsa?'),
        q('Prima della vendita chiedi se il cliente vuole ' + product + '. Completa l’offerta.', 'Would you ___ some ' + food + '?', ['like','likes','liking'], 'Dopo would you usa la forma base del verbo. La domanda è un’offerta gentile.', 'Desidera ' + product + '?')
      );
    }
  };
})();

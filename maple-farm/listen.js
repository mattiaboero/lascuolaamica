(() => {
  // Lettura ad alta voce da soli o in coppia. La prima scelta è quella corretta.
  const items = {
    2: [
      ["An apple.", "Di quale frutto si parla?", ["Una mela", "Una pera", "Una fragola"], "La parola «apple» indica un frutto che cresce sul melo.", "Una mela."],
      ["A white hen.", "Quale animale è bianco?", ["Una gallina", "Una mucca", "Una pecora"], "«White» è il colore. Ripeti la parola che viene dopo.", "Una gallina bianca."],
      ["Three carrots.", "Quante carote ci sono?", ["Tre", "Due", "Sei"], "Conta ad alta voce in inglese. A quale numero ti fermi?", "Tre carote."],
      ["A green tomato.", "Di che colore è il pomodoro?", ["Verde", "Rosso", "Giallo"], "Ripeti la parola prima di «tomato».", "Un pomodoro verde."],
      ["Good morning!", "Quando usi questo saluto?", ["Al mattino", "Di sera", "Prima di dormire"], "Ripeti la seconda parola. Indica una parte del giorno.", "Buongiorno!"],
      ["A little cat.", "Quale animale è piccolo?", ["Un gatto", "Un cane", "Un coniglio"], "«Little» vuol dire piccolo. Ripeti l’ultima parola.", "Un gattino."]
    ],
    3: [
      ["It's sunny.", "Che tempo fa in fattoria?", ["C’è il sole", "Piove", "Nevica"], "Quale parola inglese per «sole» riconosci dentro «sunny»?", "C’è il sole."],
      ["I like strawberries.", "Quale frutto piace a chi parla?", ["Le fragole", "Le mele", "Le pere"], "Ripeti il nome del frutto dopo «I like».", "Mi piacciono le fragole."],
      ["How many eggs?", "Che cosa devi contare?", ["Le uova", "Le galline", "Le carote"], "«How many» chiede quanti. Qual è l’ultima parola?", "Quante uova?"],
      ["Today is Monday.", "Che giorno è oggi?", ["Lunedì", "Martedì", "Domenica"], "Ripeti i giorni della settimana in inglese. Quale trovi nella frase?", "Oggi è lunedì."],
      ["Water the tomatoes, please.", "Che cosa ti viene chiesto di fare?", ["Annaffiare i pomodori", "Raccogliere i pomodori", "Comprare i pomodori"], "Qui «water» è un’azione. Che cosa fai con l’acqua nell’orto?", "Annaffia i pomodori, per favore."],
      ["The cow is in the field.", "Dov’è la mucca?", ["Nel campo", "Nella stalla", "Sulla strada"], "Il nome del posto viene dopo «in the».", "La mucca è nel campo."]
    ],
    4: [
      ["There are six apples in my bag.", "Quante mele ci sono nella borsa?", ["Sei", "Sette", "Sedici"], "Il numero si trova prima di «apples». Pronuncialo. Ha una o due sillabe?", "Nella mia borsa ci sono sei mele."],
      ["The cat is under the table.", "Cerca il gatto. Dove guardi?", ["Sotto il tavolo", "Sul tavolo", "Vicino al tavolo"], "Ripeti la parola che segue «is». Indica la posizione del gatto.", "Il gatto è sotto il tavolo."],
      ["Can I have some honey, please?", "Quale prodotto chiede il cliente?", ["Miele", "Latte", "Pane"], "«Can I have» è un modo gentile per fare una richiesta. Ripeti che cosa viene prima di «please».", "Posso avere del miele, per favore?"],
      ["We pick pumpkins in October.", "Quando si raccolgono le zucche in questa fattoria?", ["A ottobre", "A novembre", "Ad agosto"], "Il mese si trova alla fine della frase, dopo «in».", "Raccogliamo le zucche a ottobre."],
      ["My brother feeds the hens at eight.", "A che ora il fratello dà da mangiare alle galline?", ["Alle otto", "Alle cinque", "Alle dieci"], "Dopo «at» trovi un numero. Indica l’ora.", "Mio fratello dà da mangiare alle galline alle otto."],
      ["Take the corn to the market.", "Dove devi portare il mais?", ["Al mercato", "A casa", "Al mulino"], "«Take» qui significa «porta». Cerca il luogo dopo «to the».", "Porta il mais al mercato."]
    ],
    5: [
      ["First, wash the carrots. Then, cut them in half.", "Qual è la prima cosa da fare?", ["Lavare le carote", "Tagliare le carote a metà", "Mettere le carote in pentola"], "«First» introduce la prima azione. «Then» introduce la successiva.", "Prima lava le carote. Poi tagliale a metà."],
      ["On Fridays, we sell eggs and honey at the market.", "Che cosa vende la fattoria ogni venerdì?", ["Uova e miele", "Latte e miele", "Uova e latte"], "Dopo «sell» trovi i due prodotti uniti da «and».", "Il venerdì vendiamo uova e miele al mercato."],
      ["It's raining, so I don't need to water the plants.", "Perché oggi non serve l’annaffiatoio?", ["Perché piove", "Perché c’è il sole", "Perché le piante sono in casa"], "La ragione si trova all’inizio della frase, prima di «so».", "Piove, quindi non ho bisogno di annaffiare le piante."],
      ["Mia likes apples, but she likes strawberries best.", "Qual è il frutto preferito di Mia?", ["La fragola", "La mela", "La pera"], "A Mia piacciono più frutti. Cerca «best» per capire quali preferisce.", "A Mia piacciono le mele, ma preferisce le fragole."],
      ["Ben is in the kitchen. He's making tomato soup.", "Che cosa sta preparando Ben?", ["Una zuppa di pomodoro", "Un’insalata di pomodori", "Una zuppa di zucca"], "Nella seconda frase trovi prima l’ingrediente e poi il nome del piatto.", "Ben è in cucina. Sta preparando una zuppa di pomodoro."],
      ["Meet me by the big tree at half past four.", "A che ora è l’appuntamento vicino all’albero?", ["Alle quattro e mezza", "Alle quattro in punto", "Alle tre e mezza"], "«Half past» indica mezz’ora dopo l’ora che trovi alla fine.", "Ci vediamo vicino al grande albero alle quattro e mezza."]
    ]
  };
  window.LISTEN = Object.fromEntries(Object.entries(items).map(([grade, rows]) =>
    [grade, rows.map(([say, prompt, choices, hint, it]) => ({
      topic: 'A voce alta', prompt, en: say, choices, hint, it, say
    }))]
  ));
})();

/*
 * Fragenkatalog für Blockbusters.
 *
 * Jede Frage:  l = Anfangsbuchstabe der Antwort
 *              a = Antwort (so liest sie der Spielleiter)
 *              alt = (optional) weitere akzeptierte Antworten
 *              h = drei Hinweise, vom Allgemeinen zum Konkreten (der letzte ist fast ein Geschenk)
 *
 * Neue Fragen einfach unten in das Array einfügen – fertig.
 * Die Antwort muss mit dem Buchstaben l beginnen.
 */
(function (root) {
  var Q = [
    // ---------- A ----------
    { l: 'A', a: 'Apfel', h: ['Welches A-Obst …', '… wächst auf Bäumen und es gibt davon tausende Sorten …', '… und soll, täglich gegessen, den Arzt fernhalten – bei Adam und Eva hat es allerdings eher Ärger ausgelöst.'] },
    { l: 'A', a: 'Alpen', h: ['Welches A-Gebirge …', '… zieht sich durch acht Länder, darunter Frankreich, Österreich und die Schweiz …', '… und hat im Winter drei Dinge im Angebot: Schnee, Sonne und Stau auf der Autobahn.'] },
    { l: 'A', a: 'Albert Einstein', alt: ['Einstein'], h: ['Welcher A-Wissenschaftler …', '… entwickelte die Relativitätstheorie und bekam 1921 den Nobelpreis für Physik …', '… und streckte zu seinem 72. Geburtstag den Fotografen frech die Zunge heraus.'] },

    // ---------- B ----------
    { l: 'B', a: 'Banane', h: ['Welche B-Frucht …', '… ist krumm, gelb und das Lieblingsobst im Büro-Obstkorb …', '… und gilt botanisch als Beere – die Erdbeere dagegen nicht.'] },
    { l: 'B', a: 'Biene', h: ['Welches B-Tier …', '… ist gestreift, fleißig und fliegt auf Blüten …', '… und erklärt den Kolleginnen mit einem Wackeltanz, wo es Nektar gibt – ganz ohne Navi.'] },
    { l: 'B', a: 'Bern', h: ['Welche B-Stadt …', '… hat Arkaden, viele Brunnen und eine Altstadt als UNESCO-Welterbe …', '… und soll der Legende nach nach dem ersten Tier benannt sein, das bei der Gründungsjagd erlegt wurde: einem Bären.'] },

    // ---------- C ----------
    { l: 'C', a: 'Chamäleon', h: ['Welches C-Tier …', '… ist ein Reptil und kann seine Farbe wechseln …', '… und hat Augen, die unabhängig voneinander in verschiedene Richtungen schauen – ideal, um beim Elterngespräch heimlich aufs Handy zu schielen.'] },
    { l: 'C', a: 'Cappuccino', h: ['Welches C-Getränk …', '… besteht aus Espresso, heißer Milch und einer Haube aus Milchschaum …', '… trägt den Namen einer Mönchskutte – und wer ihn in Italien nach dem Mittagessen bestellt, wird angeschaut, als hätte er Ananas auf die Pizza gelegt.'] },
    { l: 'C', a: 'Chile', h: ['Welches C-Land …', '… liegt in Südamerika und ist extrem lang und dünn …', '… rund 4300 Kilometer lang, aber nur etwa 180 breit – quasi die Spaghetti unter den Staaten.'] },

    // ---------- D ----------
    { l: 'D', a: 'Dackel', alt: ['Dachshund'], h: ['Welcher D-Hund …', '… ist kurz auf den Beinen und lang im Rücken …', '… und wurde einst gezüchtet, um Dachse im Bau zu jagen – heute jagt er hauptsächlich das Sofakissen.'] },
    { l: 'D', a: 'Donau', h: ['Welcher D-Fluss …', '… fließt durch zehn Länder – mehr als jeder andere Fluss der Welt …', '… beginnt im Schwarzwald, endet im Schwarzen Meer und ist laut Walzer blau, in Wirklichkeit aber eher braungrün.'] },
    { l: 'D', a: 'Dinosaurier', alt: ['Dino'], h: ['Welches D-Wesen …', '… beherrschte viele Millionen Jahre lang die Erde …', '… und lebt, genau genommen, als Spatz am Futterhäuschen weiter.'] },

    // ---------- E ----------
    { l: 'E', a: 'Elefant', h: ['Welches E-Tier …', '… ist das größte Landtier der Erde …', '… und benutzt seine Nase als Dusche, Greifarm und Schnorchel – ein Schweizer Taschenmesser mit Rüssel.'] },
    { l: 'E', a: 'Eiffelturm', h: ['Welches E-Bauwerk …', '… steht in Paris und wurde für die Weltausstellung 1889 gebaut …', '… und sollte nach 20 Jahren wieder abgerissen werden, durfte aber bleiben – als praktische Funkantenne.'] },
    { l: 'E', a: 'Esel', h: ['Welches E-Tier …', '… hat lange Ohren und gilt als stur …', '… und wollte im Märchen nicht mehr Säcke schleppen, sondern lieber Stadtmusikant in Bremen werden.'] },

    // ---------- F ----------
    { l: 'F', a: 'Fondue', h: ['Welches F-Gericht …', '… ist ein Schweizer Klassiker, der in einem Topf in der Mitte des Tisches steht …', '… und wer dabei sein Brotstück verliert, zahlt traditionell die nächste Runde – oder muss alle küssen.'] },
    { l: 'F', a: 'Frosch', h: ['Welches F-Tier …', '… beginnt sein Leben als Kaulquappe und kann später quaken …', '… und wird im Märchen von einer Prinzessin geküsst – leider hat er dabei keine Wahl.'] },
    { l: 'F', a: 'Fuchs', h: ['Welches F-Tier …', '… ist ein Raubtier mit buschigem Schwanz, der in der Jägersprache „Rute“ heißt …', '… und wohnt laut Redensart dort, wo er und der Hase sich gute Nacht sagen – also im Nirgendwo.'] },

    // ---------- G ----------
    { l: 'G', a: 'Giraffe', h: ['Welches G-Tier …', '… lebt in Afrika und hat einen sehr, sehr langen Hals …', '… und hat trotzdem nur sieben Halswirbel – genau wie wir, nur ein bisschen größer geraten.'] },
    { l: 'G', a: 'Gurke', h: ['Welches G-Gemüse …', '… ist grün, lang und besteht zu etwa 95 Prozent aus Wasser …', '… und liegt im Wellness-Bereich auf den Augen, im Burger aber wird sie meistens heimlich auf den Tellerrand befördert.'] },
    { l: 'G', a: 'Goethe', alt: ['Johann Wolfgang von Goethe'], h: ['Welcher G-Dichter …', '… lebte in Weimar und war nebenbei auch Minister und Naturforscher …', '… und schrieb den „Faust“, in dem ein Pudel mehr ist, als er scheint.'] },
    { l: 'G', a: 'Gorilla', h: ['Welches G-Tier …', '… ist der größte lebende Primat …', '… und trommelt sich auf die Brust – nicht aus Wut, sondern um zu zeigen: Ich bin hier der Chef im Wohnzimmer.'] },

    // ---------- H ----------
    { l: 'H', a: 'Hamster', h: ['Welches H-Tier …', '… ist ein kleiner Nager mit riesigen Backentaschen …', '… und läuft nachts Marathon im Laufrad, ohne je anzukommen – so ähnlich wie ein Montagmorgen.'] },
    { l: 'H', a: 'Honig', h: ['Welches H-Produkt …', '… ist süß, klebrig und wird von Insekten hergestellt …', '… und gilt als praktisch unbegrenzt haltbar – in altägyptischen Gräbern soll man noch essbare Reste gefunden haben.'] },
    { l: 'H', a: 'Hase', alt: ['Osterhase'], h: ['Welches H-Tier …', '… hat lange Ohren und schlägt Haken …', '… und bringt zu Ostern angeblich Eier, obwohl er nie ein Huhn war.'] },
    { l: 'H', a: 'Himalaya', alt: ['Himalaja'], h: ['Welches H-Gebirge …', '… liegt in Asien und ist das höchste der Welt …', '… heißt auf Sanskrit sinngemäß „Heimat des Schnees“ – den Yeti sucht man dort bis heute vergeblich.'] },

    // ---------- I ----------
    { l: 'I', a: 'Igel', h: ['Welches I-Tier …', '… hat ungefähr 6000 Stacheln …', '… und rollt sich bei Gefahr zur Kugel zusammen – was auf der Straße leider nicht so gut funktioniert.'] },
    { l: 'I', a: 'Italien', h: ['Welches I-Land …', '… hat die Form eines Stiefels …', '… und ist die Heimat von Pizza, Pasta und Menschen, die beim Reden mit den Händen mehr sagen als mit dem Mund.'] },
    { l: 'I', a: 'Iglu', h: ['Welches I-Bauwerk …', '… wird aus Schneeblöcken gebaut …', '… ist innen überraschend kuschelig warm, hat aber ein Dauerproblem: den Frühling.'] },

    // ---------- J ----------
    { l: 'J', a: 'Jaguar', h: ['Welches J-Tier …', '… ist eine Großkatze aus Südamerika …', '… und gibt einem britischen Auto den Namen, auf dessen Kühler es sitzt, obwohl es viel lieber schwimmt.'] },
    { l: 'J', a: 'Jodeln', h: ['Welche J-Gesangsart …', '… kommt aus den Alpen …', '… wechselt blitzschnell zwischen Brust- und Kopfstimme und war früher das Handy der Sennen: Man rief sich damit von Berg zu Berg.'] },
    { l: 'J', a: 'Januar', h: ['Welcher J-Monat …', '… steht ganz am Anfang des Jahres …', '… und ist nach einem römischen Gott mit zwei Gesichtern benannt: eins schaut zurück, eins nach vorn – wie der Blick auf die Waage nach Weihnachten.'] },

    // ---------- K ----------
    { l: 'K', a: 'Känguru', h: ['Welches K-Tier …', '… lebt in Australien und trägt sein Baby in einem Beutel …', '… und kann kaum rückwärts hüpfen – angeblich steht es deshalb im Wappen Australiens für „Vorwärts“.'] },
    { l: 'K', a: 'Kartoffel', h: ['Welches K-Gemüse …', '… wächst unter der Erde und stammt ursprünglich aus den Anden …', '… und wurde in Preußen der Legende nach durch einen Trick beliebt: König Friedrich ließ die Felder bewachen, damit alle sie klauen wollten.'] },
    { l: 'K', a: 'Kaffee', h: ['Welches K-Getränk …', '… ist schwarz, bitter und macht wach …', '… und wurde der Legende nach von äthiopischen Ziegen entdeckt, die nach dem Naschen der Beeren nicht mehr schlafen wollten.'] },
    { l: 'K', a: 'Käse', h: ['Welches K-Milchprodukt …', '… gibt es in tausenden Sorten …', '… und bei einer Schweizer Sorte sind die Löcher ein Qualitätsmerkmal – Mäusefraß ist es aber nicht.'] },

    // ---------- L ----------
    { l: 'L', a: 'Löwe', h: ['Welches L-Tier …', '… ist eine Raubkatze und lebt vor allem in Afrika …', '… und gilt als König der Tiere, schläft aber bis zu 20 Stunden am Tag – ein Vorbild für jeden Teenager.'] },
    { l: 'L', a: 'Lama', h: ['Welches L-Tier …', '… lebt in den Anden und ist mit dem Kamel verwandt, hat aber keinen Höcker …', '… und spuckt gezielt, wenn jemand nervt – also genau wie manche Geschwister.'] },
    { l: 'L', a: 'Luzern', h: ['Welche L-Stadt …', '… liegt in der Schweiz an einem See …', '… und ihre berühmte Holzbrücke trägt eine Kapelle im Namen; der Wasserturm daneben war früher Gefängnis und Schatzkammer.'] },
    { l: 'L', a: 'Lakritz', alt: ['Lakritze'], h: ['Welche L-Süßigkeit …', '… ist meist schwarz und teilt Familien in Fans und Ekelfraktion …', '… und wird aus der Wurzel einer Pflanze namens Süßholz gewonnen – ja, genau: Süßholz raspeln.'] },

    // ---------- M ----------
    { l: 'M', a: 'Maus', h: ['Welches M-Tier …', '… ist klein, grau und ein Nager …', '… und liebt angeblich Käse, steht aber in Wirklichkeit lieber auf Getreide und Süßes.'] },
    { l: 'M', a: 'Mond', h: ['Welcher M-Himmelskörper …', '… umkreist die Erde …', '… und entfernt sich jedes Jahr etwa 3,8 Zentimeter von uns – so schnell wächst ungefähr ein Fingernagel.'] },
    { l: 'M', a: 'Mozart', alt: ['Wolfgang Amadeus Mozart'], h: ['Welcher M-Komponist …', '… wurde in Salzburg geboren und schrieb „Die Zauberflöte“ …', '… und tourte schon als kleines Kind durch Europa – sozusagen der erste Kinder-Influencer.'] },
    { l: 'M', a: 'Marienkäfer', h: ['Welches M-Insekt …', '… ist rot mit schwarzen Punkten …', '… und gilt als Glücksbringer, hat aber für Blattläuse leider nur Pech.'] },

    // ---------- N ----------
    { l: 'N', a: 'Nashorn', alt: ['Rhinozeros'], h: ['Welches N-Tier …', '… lebt in Afrika und Asien und hat ein Horn mitten im Gesicht …', '… das aus Keratin besteht – also aus demselben Stoff wie deine Fingernägel.'] },
    { l: 'N', a: 'Nutella', h: ['Welcher N-Brotaufstrich …', '… ist braun, süß und enthält Haselnüsse …', '… und entstand aus der Not, als Kakao knapp war – heute streitet man in Familien darüber, wie dick man ihn aufs Brot schmiert.'] },
    { l: 'N', a: 'Nordpol', h: ['Welcher N-Ort …', '… ist der nördlichste Punkt der Erde …', '… und hat Eisbären, aber keine Pinguine – die wohnen nämlich am anderen Ende der Welt.'] },
    { l: 'N', a: 'Nilpferd', alt: ['Flusspferd'], h: ['Welches N-Tier …', '… ist ein Pflanzenfresser aus Afrika und verbringt den Tag im Wasser …', '… und sondert eine rötliche Flüssigkeit ab, die als Sonnencreme wirkt – genannt „Blutschweiß“.'] },

    // ---------- O ----------
    { l: 'O', a: 'Oktopus', alt: ['Krake', 'Tintenfisch'], h: ['Welches O-Tier …', '… lebt im Meer und hat acht Arme …', '… und besitzt drei Herzen und blaues Blut – trotzdem hat es kein einziges Hobby wie Stricken.'] },
    { l: 'O', a: 'Orange', alt: ['Apfelsine'], h: ['Welche O-Frucht …', '… ist eine runde Zitrusfrucht …', '… und ist so berühmt, dass sie einer ganzen Farbe den Namen gab – vorher nannte man die auf Englisch schlicht „gelb-rot“.'] },
    { l: 'O', a: 'Österreich', h: ['Welches O-Land …', '… liegt in Europa, hat viele Berge und grenzt an die Schweiz …', '… und hat zwar keine Küste, dafür viel Schlagobers, Kaiserschmarrn und Sachertorte.'] },

    // ---------- P ----------
    { l: 'P', a: 'Pinguin', h: ['Welcher P-Vogel …', '… kann nicht fliegen, dafür aber hervorragend tauchen …', '… und beim Kaiserpinguin balanciert der Papa das Ei monatelang auf den Füßen – ohne zu meckern.'] },
    { l: 'P', a: 'Pizza', h: ['Welches P-Gericht …', '… ist rund, belegt und kommt aus Italien …', '… und die berühmteste Variante soll nach einer Königin benannt sein: Margherita.'] },
    { l: 'P', a: 'Panda', alt: ['Pandabär', 'Großer Panda'], h: ['Welches P-Tier …', '… lebt in China und ist schwarz-weiß …', '… und ist eigentlich ein Raubtier, frisst aber fast nur Bambus – Faulheit als Lebensstil.'] },
    { l: 'P', a: 'Pfau', h: ['Welcher P-Vogel …', '… ist farbenprächtig, die Männchen jedenfalls …', '… und schlägt zum Angeben ein riesiges Rad aus Federn – der Prototyp des Angebers.'] },

    // ---------- R ----------
    { l: 'R', a: 'Rhein', h: ['Welcher R-Fluss …', '… entspringt in den Schweizer Alpen …', '… und fließt unter anderem durch Basel, Köln und Rotterdam – in Basel schwimmen ihn die Leute im Sommer einfach runter.'] },
    { l: 'R', a: 'Regenbogen', h: ['Welches R-Naturphänomen …', '… entsteht, wenn Sonne und Regen zusammenarbeiten …', '… und hat angeblich ein Ende, an dem Gold liegt – bis heute ohne Beweisfoto.'] },
    { l: 'R', a: 'Rom', h: ['Welche R-Stadt …', '… ist die Hauptstadt von Italien und heißt „die Ewige“ …', '… und wurde der Legende nach von Zwillingen gegründet, die von einer Wölfin großgezogen wurden.'] },
    { l: 'R', a: 'Raupe', h: ['Welches R-Tier …', '… kriecht, frisst und frisst und frisst …', '… und verschwindet irgendwann in einer Hülle, um als Schmetterling wieder aufzutauchen – ein sehr gelungenes Wellness-Wochenende.'] },

    // ---------- S ----------
    { l: 'S', a: 'Schnecke', h: ['Welches S-Tier …', '… ist langsam und trägt sein Haus auf dem Rücken …', '… und hat auf der Zunge tausende winzige Zähne – und trotzdem keine Angst vorm Zahnarzt.'] },
    { l: 'S', a: 'Sonne', h: ['Welcher S-Himmelskörper …', '… ist ein Stern und der Mittelpunkt unseres Systems …', '… und macht fast 99,9 Prozent der gesamten Masse des Sonnensystems aus – und bekommt trotzdem nie Sonnenbrand.'] },
    { l: 'S', a: 'Seepferdchen', h: ['Welches S-Tier …', '… ist ein Fisch, der aussieht wie ein Pferd …', '… und bei ihm ist es der Papa, der die Babys austrägt.'] },
    { l: 'S', a: 'Schokolade', h: ['Welche S-Süßigkeit …', '… wird aus Kakaobohnen gemacht …', '… und ihre Milchvariante wurde 1875 vom Schweizer Daniel Peter erfunden – seitdem sind Kühe dort quasi Chocolatiers.'] },
    { l: 'S', a: 'Schmetterling', h: ['Welches S-Insekt …', '… hat bunte Flügel und war einmal eine Raupe …', '… und schmeckt mit den Füßen – ein Restaurantkritiker mit Flügeln.'] },

    // ---------- T ----------
    { l: 'T', a: 'Tomate', h: ['Welches T-Gemüse …', '… ist rot, saftig und kommt in die Pizzasauce …', '… ist botanisch eine Beere, wurde 1893 aber vom obersten US-Gericht wegen der Zölle zum Gemüse erklärt.'] },
    { l: 'T', a: 'Tiger', h: ['Welches T-Tier …', '… ist die größte Raubkatze der Welt und hat Streifen …', '… und die Streifen sitzen nicht nur im Fell, sondern auch auf der Haut – man könnte ihn also rasieren und er wäre immer noch gestreift.'] },
    { l: 'T', a: 'Taube', h: ['Welcher T-Vogel …', '… gurrt und lebt gern in Städten …', '… und war früher der Postbote der Antike und ist Friedenssymbol – heute rächt sie sich auf Denkmälern.'] },

    // ---------- U ----------
    { l: 'U', a: 'Uhu', h: ['Welcher U-Vogel …', '… ist die größte Eule Europas …', '… und sein Name ist reine Lautmalerei: Er heißt so, wie er klingt.'] },
    { l: 'U', a: 'Uhr', alt: ['Armbanduhr'], h: ['Welches U-Gerät …', '… zeigt dir etwas an, das du immer zu wenig hast …', '… und ist in der Schweiz ein Nationalstolz – nur zu spät kommt man trotzdem.'] },
    { l: 'U', a: 'Unterhose', alt: ['Unterhosen'], h: ['Welches U-Kleidungsstück …', '… trägt man unter der Hose und hoffentlich frisch …', '… und Mütter fragen vor jedem Ausflug sicherheitshalber, ob man eine saubere trägt – falls was passiert.'] },

    // ---------- V ----------
    { l: 'V', a: 'Vulkan', h: ['Welcher V-Berg …', '… kann Asche und glühende Gesteinsschmelze spucken …', '… und trägt den Namen des römischen Gottes des Feuers und der Schmiede.'] },
    { l: 'V', a: 'Vanille', h: ['Welches V-Gewürz …', '… kommt aus der Schote einer Orchidee …', '… und ist so teuer, weil die Blüten meist von Hand bestäubt werden müssen – der Preis ist also ehrliche Handarbeit.'] },
    { l: 'V', a: 'Venedig', h: ['Welche V-Stadt …', '… liegt in Italien und hat Kanäle statt Straßen …', '… und der Markusplatz steht dort öfter unter Wasser als dein Keller nach Starkregen.'] },

    // ---------- W ----------
    { l: 'W', a: 'Waschbär', h: ['Welches W-Tier …', '… hat eine Maske im Gesicht und geschickte Pfoten …', '… und scheint sein Essen zu waschen – in Wirklichkeit tastet es nur im Wasser danach.'] },
    { l: 'W', a: 'Wal', alt: ['Blauwal'], h: ['Welches W-Tier …', '… lebt im Meer, ist aber ein Säugetier …', '… und beim Blauwal kann allein die Zunge so viel wiegen wie ein Elefant.'] },
    { l: 'W', a: 'Wien', h: ['Welche W-Hauptstadt …', '… liegt an der Donau und ist berühmt für Walzer und Kaffeehäuser …', '… und die „Wiener Würstchen“ heißen dort übrigens „Frankfurter“.'] },
    { l: 'W', a: 'Wüste', h: ['Welche W-Landschaft …', '… ist trocken und hat wenig Pflanzen …', '… und die größte der Welt ist, Überraschung, eiskalt: die Antarktis.'] },
    { l: 'W', a: 'Wolf', h: ['Welches W-Tier …', '… lebt im Rudel und heult den Mond an …', '… und ist der Vorfahre aller Haushunde – und im Märchen ein ziemlich schlechter Schauspieler als Großmutter.'] },

    // ---------- Z ----------
    { l: 'Z', a: 'Zebra', h: ['Welches Z-Tier …', '… lebt in Afrika und ist mit dem Pferd verwandt …', '… und kein Streifenmuster gleicht dem anderen – quasi der Fingerabdruck als Pyjama.'] },
    { l: 'Z', a: 'Zitrone', h: ['Welche Z-Frucht …', '… ist gelb und sauer …', '… und wenn dir das Leben welche gibt, sollst du laut Sprichwort daraus Limonade machen.'] },
    { l: 'Z', a: 'Zürich', h: ['Welche Z-Stadt …', '… ist die größte Stadt der Schweiz und liegt an einem See …', '… und feiert das Sechseläuten, bei dem ein Schneemann verbrannt wird – je schneller sein Kopf explodiert, desto besser der Sommer.'] }
  ];

  for (var i = 0; i < Q.length; i++) {
    Q[i].id = i;
    var first = Q[i].a.charAt(0).toUpperCase().replace('Ä', 'A').replace('Ö', 'O').replace('Ü', 'U');
    if (first !== Q[i].l) {
      if (typeof console !== 'undefined') console.warn('Frage-Fehler: Antwort beginnt nicht mit ' + Q[i].l + ': ' + Q[i].a);
    }
  }

  root.BB = root.BB || {};
  root.BB.QUESTIONS = Q;
  if (typeof module !== 'undefined') module.exports = Q;
})(typeof window !== 'undefined' ? window : globalThis);

/**
 * The help page's questions and answers, in Catalan.
 *
 * Same `id`s and the same order as `es.js`, which is where the shape and the
 * rules are documented. The `id`s stay in Spanish like every other code in this
 * repo, and they are **public URLs**: `/faq#precio` reaches this answer in all
 * three languages, and a translation that renamed one would break links already
 * circulating. `faq.test.jsx` pins the parity, so a question cannot be added to
 * one language and quietly forgotten in another.
 */

export default [
  {
    id: 'que-es',
    q: 'Què és OIUEEI?',
    a: 'Una aplicació per compartir coses entre persones que es coneixen: una família, una escola, un ateneu, un grup de veïnes. Qui gestiona el grup crea una col·lecció, hi apunta el que hi ha i decideix a qui convida; la resta mira, demana i reserva. No és un mercat obert ni una xarxa social: qui hi entra ho decideix sempre una persona concreta.',
  },
  {
    id: 'biblioteca-de-cosas',
    q: 'Què és una biblioteca de coses?',
    a: 'Una col·lecció de coses que un grup presta als seus membres: trepants, tendes de campanya, jocs de taula, coses de nadó. A OIUEEI qui la porta apunta el que hi ha, decideix quant de temps es presta i si hi ha fiança, i cada préstec queda anotat fins que torna.',
  },
  {
    id: 'prestar-vecinos',
    q: 'Com presto coses als meus amics o veïns?',
    a: 'Obre una biblioteca, afegeix el que vulguis prestar i convida els teus amics o veïns amb un enllaç o per correu. Ells demanen dates, tu dius que sí o que no, i OIUEEI us avisa a tots dos el dia abans de la recollida i de la devolució.',
  },
  {
    id: 'segunda-mano',
    q: 'Serveix per donar una segona vida al que ja no faig servir?',
    a: 'Sí: obre una paradeta i ofereix el que ja no fas servir als teus amics, la família o els veïns, gratis o amb preu. Només ho veu la gent que convides, així que saps a qui ho dones, i es lliura en mà, sense enviaments.',
  },
  {
    id: 'diferencia',
    q: "En què es diferencia d'una app de segona mà?",
    a: 'En que no és un mercat obert: cada grup és de gent que es coneix, i qui hi entra ho decideix una persona. No hi ha anuncis, ni comissions, ni desconeguts: primer mires què té la teva gent.',
  },
  {
    id: 'amigos-primero',
    q: 'Per què compartir amb la meva gent abans que comprar?',
    a: 'Perquè gairebé sempre algú proper té el que necessites i no ho està fent servir: un trepant, una tenda de campanya, una cadireta de cotxe. Demanar-li-ho és més ràpid, més barat i allarga la vida de les coses.',
  },
  {
    id: 'cooperativas',
    q: 'Serveix per a una cooperativa o una associació?',
    a: "Sí. Les cooperatives, les associacions i altres entitats de l'economia social i solidària el fan servir per compartir recursos amb els seus socis i amb el barri: una paradeta o una biblioteca de coses, sales i màquines per reservar, una furgoneta o un dron compartits entre els socis. Cada grup decideix qui hi entra: només els socis o també la comunitat del voltant.",
  },
  {
    id: 'compartir-coche',
    q: 'Poden diverses persones compartir un cotxe o una furgoneta?',
    a: "Sí, amb les coses en comú: el grup reserva per dies o per hores, amb les normes de cada cosa. Si el forat és lliure, és teu al moment; si coincideix amb la reserva d'una altra persona, li pots demanar que te'l cedeixi, i decideix ella.",
  },
  {
    id: 'encargos',
    q: 'Puc acceptar encàrrecs, com un obrador?',
    a: "Sí: en un obrador, cada cosa s'encarrega per a un dia i una quantitat, amb l'antelació que tu fixis. Tu acceptes o rebutges cada encàrrec, i el pagament s'arregla fora d'OIUEEI.",
  },
  {
    id: 'trueque',
    q: 'Com funciona un bescanvi?',
    a: "Cadascú puja les seves coses al bescanvi. En demanes una, qui la té en tria d'una a tres de les teves, i us aneu tornant fent ofertes fins que un dels dos diu que sí. Llavors cada cosa passa a ser de l'altra persona.",
  },
  {
    id: 'distinto',
    q: 'Què fa diferent OIUEEI?',
    a: "Sis maneres de compartir en un sol lloc: regalar o vendre, prestar o llogar, reservar sales i màquines, acceptar encàrrecs, compartir coses en grup i bescanviar. Està pensat per a grups que es coneixen, no per a un mercat obert. Les reserves es poden cedir entre persones, els bescanvis van per torns i diverses entitats poden prestar des d'un mateix prestatge. Cada cosa es pot escriure en tres idiomes alhora. I no hi ha contrasenyes, ni anuncis, ni rastreig.",
  },
  {
    id: 'precio',
    q: 'Quant costa?',
    a: `Res mentre OIUEEI és en proves. Més endavant passarà a ser de pagament: ho anunciarem aquí i a les condicions amb antelació, i qui tingui compte en aquell moment tindrà un any gratis des d'aleshores.`,
    link: { to: '/legal', label: 'Llegir les condicions' },
  },
  {
    id: 'probar',
    q: "M'he de registrar per provar-ho?",
    a: "No hi ha formulari de registre: escrius el teu correu a la porta d'entrada i t'arriba un enllaç per entrar. El compte que es crea és **real i permanent** —el que facis a dins és teu i no ho toca ningú—, mentre que les col·leccions d'exemple on aterres són un aparador compartit que es reinicia cada cert temps. En elles coincideixes amb totes les persones que han entrat a mirar, així que veuen el teu nom públic i el teu perfil: si no vols, deixa aquests camps buits fins que tinguis el teu propi grup. Des del primer minut pots crear qualsevol col·lecció: per regalar, vendre, deixar, llogar o gestionar un espai que es reserva, pel teu compte o amb el teu grup.",
    link: { to: '/popin', label: 'Entrar i mirar' },
  },
  {
    id: 'sin-contrasena',
    q: 'Per què no hi ha contrasenya?',
    a: "Perquè una contrasenya més és una contrasenya més per perdre, repetir o que et filtrin. Cada vegada que entres demanes un enllaç al teu correu, i aquest enllaç caduca al cap de **24 hores**. Fes servir una adreça que puguis llegir de debò: és l'única clau del compte.",
  },
  {
    id: 'terminado',
    q: 'Està acabat?',
    a: "No. OIUEEI és en **fase beta**: ja funciona i hi ha grups que l'utilitzen, però encara l'estem polint i trobaràs detalls per arreglar. Ho diuen també l'avís legal i el repositori, i el dia que això canviï ho farà a tot arreu alhora.",
  },
  {
    id: 'idiomas',
    q: 'És en català?',
    a: 'Sí. La interfície i els correus són en **català, castellà i anglès**, i cada persona tria el seu sense dependre del que hagin triat els altres. A més, qui gestiona un grup pot escriure el títol, la descripció i les etiquetes en diversos idiomes alhora, i cada membre llegeix la versió que li toca.',
  },
  {
    id: 'invitar',
    q: 'Com convido el meu grup?',
    a: "Des de la col·lecció, de tres maneres que pots barrejar:\n\n- Per **correu**, una persona cada vegada.\n- Amb un **enllaç per compartir**, que enganxes on ja parleu i pots revocar quan vulguis.\n- Amb un **codi QR** d'aquest mateix enllaç, per quan sou a la mateixa sala.\n\nI si et va bé, els membres et poden proposar a qui convidar: la decisió continua sent teva, una per una.",
  },
  {
    id: 'reservas',
    q: 'Com funcionen les reserves?',
    a: 'Els **préstecs i lloguers** van amb dates: es tria un tram al calendari i qui gestiona la cosa accepta o rebutja. Els **regals i les vendes** no porten dates; es demanen i ja està. Una sol·licitud sense resposta caduca sola al cap de 72 hores, i un grup pot fixar per endavant les durades o els dies de recollida i devolució que li encaixin.',
  },
  {
    id: 'contacto',
    q: 'Com es posen en contacte qui demana una cosa i qui la gestiona?',
    a: "Per correu, i en un sol sentit. Quan demanes una cosa, a qui la gestiona li arriben amb la sol·licitud el teu nom i el teu email —el que fas servir per entrar a OIUEEI—, perquè et pugui escriure i quedar; també el veu a «Sol·licituds per a mi». Si el grup ho demana, en reservar pots deixar també un telèfon (és opcional), i una biblioteca et pot demanar per prestar-te alguna cosa el teu nom complet, la teva adreça, un telèfon i un document d'identificació. Es guarden xifrats, només els veu qui gestiona aquesta reserva o et presta la cosa, i s'esborren: el telèfon, l'endemà de la reserva; les dades del préstec, en tornar-la o, com a molt, 90 dies després de la data de devolució; d'aquestes en respon la biblioteca. El seu email no se't mostra: el tindràs quan t'escrigui. OIUEEI no té xat, i el pagament o el lliurament els acordeu vosaltres.",
  },
  {
    id: 'sin-devolver',
    q: 'Què passa si algú no torna una cosa?',
    a: "L'aplicació avisa el dia abans les dues parts i guarda el recorregut de cada cosa, així que sempre se sap en quines mans és. Si es passa la data, qui la presta pot «Recordar la devolució», i això a més allarga el préstec uns dies si la cosa està lliure; quan torna, la marca com a retornada. A partir d'aquí no hi ha multes ni bloquejos automàtics: això ho arregla el grup, no el programari. Es pot anotar una **fiança** i la condició per recuperar-la, però és informació i res més — OIUEEI no cobra, no reté diners i no és part del tracte.",
  },
  {
    id: 'quien-ve',
    q: 'Qui veu les meves coses?',
    a: "Depèn de la col·lecció on siguin. Una col·lecció **privada** només la veuen qui la gestiona i les persones convidades: qualsevol altre es troba la porta tancada. Una col·lecció **pública** la pot obrir qualsevol que tingui l'enllaç, sense compte i sense invitació. Qui la gestiona tria què és cadascuna, ho pot canviar quan vulgui, i una col·lecció arxivada torna a veure-la només aquesta persona.",
  },
  {
    id: 'dinamizar',
    q: 'Si dinamitzes un grup',
    a: "Pots convidar i treure membres, escriure a tot el grup, editar la col·lecció i fer que altres la dinamitzin amb tu. En un grup que porta l'equip (no en una comunitat), també veus i respons les sol·licituds de totes les seves coses. Amb això tens dades d'altres persones: el correu de cada membre, qui demana què i quan. I si la teva biblioteca demana les dades de contacte en prestar, també les de qui s'emporta cada cosa, mentre la té; aquestes no van a la còpia de la col·lecció, i d'elles respons tu (terme 9 de les condicions). La còpia de la col·lecció (el JSON del menú) porta tota la resta: guarda-la en un lloc segur i no la reenviïs. Fes servir aquests correus només per al grup. Si deixes de dinamitzar, esborra les còpies que tinguis.",
  },
  {
    id: 'mis-datos',
    q: 'Puc endur-me les meves dades o esborrar el compte?',
    a: "Totes dues coses, quan vulguis i sense donar explicacions. Des del teu perfil et descarregues un arxiu amb tot el que és teu, i qui gestiona una col·lecció pot descarregar-se a més la col·lecció sencera. Esborrar el compte es confirma per correu i és **immediat i irreversible**: també se'n van les teves coses i les teves fotos, així que descarrega't abans el que vulguis conservar.",
    link: { to: '/me/data', label: 'Descarregar les meves dades' },
  },
  {
    id: 'privacidad',
    q: 'Què feu amb les meves dades?',
    a: "El just perquè l'aplicació funcioni, i és explicat sencer a l'avís de privacitat: què es guarda, quant de temps, qui més ho tracta i com s'esborra. No hi ha publicitat, ni galetes de tercers, ni perfils per vendre a ningú. Si en llegir-ho hi ha res que no s'entén, digues-ho: s'arregla l'avís, no la resposta.",
    link: { to: '/legal', label: "Llegir l'avís de privacitat" },
  },
];

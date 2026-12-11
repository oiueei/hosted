// Text legal complet del desplegament www.oiueei.com. El repositori standalone
// porta la versió genèrica; aquí aquest fitxer la substitueix. La identitat del
// titular s'injecta des de VITE_LEGAL_OPERATOR / _NIF / _ADDRESS en temps de
// compilació (substitució estàtica de Vite — vegeu
// frontend/scripts/check-legal-env.mjs), de manera que ni el NIF ni l'adreça
// queden com a codi.

export default `
# El nostre compromís

OIUEEI funciona sense publicitat i sense analítica de tercers: ningú no et rastreja mentre la fas servir. Les teves dades no són el producte — no es venen ni se cedeixen a ningú, mai. No hi ha píxels de seguiment als correus ni enllaços embolcallats amb rastrejadors. Aquest compromís està escrit a les regles de disseny del projecte i és el seu punt de partida, no la lletra petita.

# Avís legal

En compliment de la Llei 34/2002 (LSSI-CE), el titular de www.oiueei.com és:

**${import.meta.env.VITE_LEGAL_OPERATOR}** — NIF ${import.meta.env.VITE_LEGAL_NIF} — ${import.meta.env.VITE_LEGAL_ADDRESS} — contacte: legal@oiueei.com.

OIUEEI és un projecte personal: no hi ha cap societat al darrere. En soc el creador, mantenidor i responsable.

# Política de privadesa

**Responsable del tractament:** el titular indicat a l'Avís legal.

**Quines dades tracto, per a què i amb quina base:**

- **Email i nom** — el teu compte i els enllaços màgics d'accés (sense contrasenyes), i els avisos propis del servei. Base: execució del servei (art. 6.1.b RGPD).
- **Perfil opcional** (bio, foto, idioma) — el que tu decideixes mostrar. Base: execució del servei.
- **Demografia opcional** (generació de naixement i codi postal) — només la veu qui administra les teves comunitats, i en agregat; mai no és pública. Base: el teu consentiment (art. 6.1.a); el retires deixant els camps en blanc.
- **El contingut que publiques** (col·leccions, coses i les seves fotos, preguntes i respostes, reserves) — el servei mateix. Base: execució del servei.
- **Registres tècnics** (adreça IP en registres de seguretat i límits d'ús) — protegir el servei de l'abús. Base: interès legítim (art. 6.1.f).
- **Mètriques pròpies pseudonimitzades** — recomptes agregats per operar el servei; mai no surten de la nostra base de dades ni es comparteixen. Base: interès legítim.
- **Correus:** els essencials (accés, invitacions) s'envien sempre; els d'activitat els pots desactivar; els de notícies només s'envien si tu els actives (art. 6.1.a).

**El que comptem (només números):** cada dia, quantes persones amb sessió van fer servir l'app des d'un mòbil i quantes des d'un altre dispositiu (un ordinador o una tauleta), i quantes vegades es va desar una col·lecció o una cosa des de cadascun. Només guardem aquests números: ni qui, ni les dades del teu navegador.

**Qui tracta dades per encàrrec:** Heroku/Salesforce (allotjament, servidors a Irlanda; empresa estatunidenca), Hetzner Online GmbH (imatges i documents, Alemanya), Mailgun/Sinch (enviament de correu, regió europea), Sentry/Functional Software (monitoratge d'errors, dades allotjades a la regió europea, Alemanya — els esdeveniments es netegen de dades personals abans d'enviar-se) i Tally (els formularis de contacte, de suggeriments i de sol·licitud d'accés, Bèlgica — només rep el que hi escrius, i els enviaments s'esborren als 12 mesos; si demanes accés, les teves respostes i la decisió es guarden també amb el teu compte). Les transferències als EUA s'emparen en l'EU-US Data Privacy Framework i/o clàusules contractuals tipus.

**Qui veu què dins d'un grup:** una sol·licitud que fas sobre una cosa (un préstec, un lloguer, un regal, una compra, una reserva o un encàrrec) arriba a qui gestiona aquesta cosa —el seu propietari i, en un grup que porta un equip, les persones que el dinamitzen— amb el teu nom i el teu email, perquè et puguin respondre. Si el grup ho demana en reservar, també pots deixar un telèfon de contacte: és opcional, es guarda xifrat, només el veu qui gestiona aquesta reserva i s'esborra l'endemà de la reserva. Un obrador també el pot demanar a cada encàrrec: allà és obligatori, es guarda i es veu igual, i s'esborra l'endemà de l'encàrrec. La nota que pots deixar amb una reserva o un encàrrec (per a què és, com el vols) la veus tu i qui gestiona aquesta cosa, que també la rep al correu de la sol·licitud i al calendari que descarrega. S'esborra amb la sol·licitud quan esborres el teu compte; les còpies que aquesta persona ja tingui al seu correu o al seu calendari queden fora d'OIUEEI. En un grup que comparteix coses (un cotxe, un dron), els seus membres veuen el nom de qui té cada reserva i la seva franja, i quant les ha fet servir cada persona cada mes; mai el seu email ni la seva nota. Demanar a algú que et cedeixi la seva reserva li fa arribar el teu nom, la franja i la teva nota. En un bescanvi, una negociació només la veuen les seves dues parts, amb els seus noms; acceptar-la canvia per sempre de qui és cada cosa, cadascuna entra amagada per al seu nou propietari fins que la torna a publicar, i l'historial de cada cosa guarda el bescanvi. Una biblioteca també et pot demanar el teu nom complet, adreça, telèfon i un document d'identificació per deixar-te alguna cosa: només els veu qui gestiona aquest préstec, es guarden xifrats i s'esborren en tornar-la i, com a molt, 90 dies després de la data de devolució. D'aquestes dades en respon la biblioteca que te les demana, i OIUEEI les guarda per encàrrec seu: per exercir els teus drets sobre elles, escriu-li a ella o a legal@oiueei.com, i li ho faré arribar. Si una biblioteca et demana que acceptis les seves condicions per deixar-te alguna cosa, es guarda quan les vas acceptar i quines eren. Una pregunta que fas en una cosa s'hi mostra amb el teu nom a qui hagi entrat amb el seu compte i pugui veure la cosa, tret que qui la gestiona l'amagui. Quan s'accepta un préstec, un lloguer, un regal o una venda, l'historial de la cosa mostra el teu nom de la mateixa manera (tret d'un regal o una venda marcats com a «il·limitat», que no deixen historial). Qui dinamitza un grup també pot descarregar-ne el calendari, amb el nom de cada reserva, préstec o lloguer, i, si algú de l'equip connecta el seu propi Google Calendar al grup, aquestes mateixes dades del calendari van al seu compte de Google i Google les guarda segons les condicions d'aquest compte. El teu email només arriba a l'altra banda quan tu li escrius: un missatge que envies als membres d'un grup, o un recordatori perquè tornin alguna cosa, permet a qui el rep respondre't, així que veu la teva adreça. El teu perfil (nom públic, presentació, «sobre tu» i foto) el veu qui comparteix algun grup amb tu, mai el teu email, el teu idioma ni les teves dades demogràfiques. Qui dinamitza un grup hi pot tenir una pàgina amb el nom de la seva entitat, un logo, una presentació i un contacte (i, en una xarxa, l'adreça i l'horari del seu punt de recollida): es veu juntament amb el grup, també sense compte si el grup és públic. Un grup públic només surt als cercadors com Google si qui el dinamitza ho activa. Si algú et convida per email, el grup guarda durant un any una empremta de la teva adreça (no l'adreça) per no tornar a convidar-te; s'esborra passat aquest any. Si un membre proposa convidar-te, qui dinamitza el grup veu la teva adreça i la seva nota; la proposta s'esborra als 60 dies si ningú la respon i a l'any de respondre-la.

**El que no hi ha:** publicitat, analítica de tercers, venda o cessió de dades, decisions automatitzades ni perfilat. **Galetes i emmagatzematge local:** només el tècnic. Les galetes són de sessió i seguretat; al teu navegador s'hi guarden a més el teu codi d'usuari i la teva preferència d'idioma, i, només mentre la pestanya és oberta, l'hora de l'última recàrrega automàtica després d'una actualització (evita que una pàgina que no carrega es recarregui sense fi). Res d'això no necessita consentiment, i per això no hi ha bàner.

**Quant de temps:** mentre facis servir OIUEEI, i amb un termini per cada tipus de dada — res no es guarda per sempre. Si ningú no inicia sessió al teu compte durant **24 mesos** t'aviso per correu, i si no tornes en els **30 dies** següents s'esborra (tornar una sola vegada posa el comptador a zero); l'excepció és un compte que és propietari d'un grup en ús, que es marca perquè ho decideixi una persona en lloc d'esborrar-se sol. Un compte creat per una invitació que ningú no va arribar a acceptar s'esborra sol als **60 dies**. Les notificacions de l'app i les denúncies es guarden **12 mesos**, el registre d'activitat diària **26**, i l'analítica pròpia deixa d'estar lligada a una persona als **14 mesos** — s'esborra qui, es queda el fet en agregat. Els registres tècnics (amb l'adreça IP) duren al voltant d'una setmana, i els errors que recull Sentry, ja sense dades personals, 30 dies. Pots **esborrar el teu compte tu mateix** (Editar perfil → Esborrar el compte, amb confirmació per correu): és immediat i irreversible — el teu compte, les teves col·leccions, les teves coses amb les seves fotos i les teves sol·licituds s'eliminen. Les preguntes que vas fer en coses d'altres persones i l'historial de mans es conserven sense el teu nom («Antic membre»). Les còpies de seguretat es fan cada dia i roten soles: les de més d'una setmana desapareixen, i el mateix les imatges esborrades, que es poden recuperar durant 7 dies.

**Els teus drets:** accés, rectificació, supressió i portabilitat els exerceixes directament des del teu perfil: pots descarregar totes les teves dades en un fitxer quan vulguis i, si gestiones un grup, també el grup sencer —aquest segon fitxer porta dades d'altres persones, així que guarda'l bé—. Per a oposició o limitació escriu-me a legal@oiueei.com. També pots reclamar davant l'Agència Espanyola de Protecció de Dades (www.aepd.es).

**Si hi has arribat per una invitació:** el teu correu ens el va donar qui et va convidar, i només es fa servir per enviar-te aquesta invitació. Si no l'acceptes i ningú no torna a convidar-te, aquest compte pendent s'esborra sol als 60 dies. Guardem **12 mesos** una empremta de la teva adreça, de la qual no es pot llegir el correu, perquè, si no acceptes la invitació, ni qui et va convidar ni qui va fundar aquest grup et puguin tornar a convidar per correu, i per comptar quantes invitacions de cada compte s'accepten, cosa que ajuda a detectar abusos.

**Menors:** si tens menys de 14 anys, necessites l'autorització dels teus tutors per fer servir OIUEEI.

**Busques una resposta ràpida?** Les [preguntes freqüents](/faq) expliquen el mateix en llenguatge planer. Aquesta pàgina és la versió completa, i és la que val.

# Termes i condicions

1. **Què és.** OIUEEI és una plataforma per compartir coses entre persones que es coneixen. És en fase **alfa**: res no està acabat i hi trobaràs vores per polir.
2. **El teu compte.** S'hi accedeix amb enllaços màgics per correu; fes servir un email que puguis llegir. Pots esborrar el teu compte quan vulguis, des del teu perfil.
3. **Preu.** Mentre OIUEEI sigui en proves (alfa i beta), crear col·leccions és **gratuït**. Més endavant passarà a ser de pagament; ho anunciarem aquí i en aquests termes amb antelació, i qui tingui compte en aquell moment tindrà un any gratis des d'aleshores.
4. **Continuïtat.** Les eines per exportar les teves dades ja existeixen: des del teu perfil, quan vulguis, les teves en un fitxer i —si gestiones un grup— el grup sencer (les seves coses, els seus membres, l'historial). Si algun dia OIUEEI tanqués, avisaré amb un **mínim de 90 dies**, temps de sobra per emportar-t'ho a una altra plataforma o auto-hospedar l'aplicació des de GitHub (la llicència ho permet).
5. **El teu contingut.** És teu i n'ets responsable. No publiquis res il·legal, nociu o que no et pertanyi. Hi ha un botó per denunciar contingut i puc retirar el que incompleixi aquestes normes.
6. **Entre persones.** Els intercanvis (regals, vendes, préstecs, lloguers, reserves d'espai) són acords entre usuaris: OIUEEI no n'és part, no processa pagaments i no garanteix les transaccions. Una **fiança** anotada en una fitxa és informació que acorden les dues persones entre elles: OIUEEI no la cobra, no la reté, no la mou i no en garanteix la devolució.
7. **Garanties.** El servei es presta «tal com és», sense garanties, en la mesura que la llei ho permeti. Res d'això no limita els drets que la llei et reconegui com a consumidor.
8. **Canvis.** Si aquests termes canvien, avisaré amb antelació raonable.
9. **Si la teva biblioteca demana dades per prestar.** Si actives a la teva biblioteca l'opció de demanar les dades de contacte completes, ets tu qui decideix demanar-les i per a què: d'aquestes dades en ets **responsable del tractament** i OIUEEI n'és l'**encarregat** (art. 28 RGPD). Activar l'opció és acceptar aquest encàrrec: **Què i quant de temps:** el nom complet, l'adreça, el telèfon i el document d'identificació de qui demana prestat, mentre dura cada préstec. S'esborren en tornar-lo i, com a molt, 90 dies després de la data de devolució. **Només per a això:** OIUEEI les fa servir només per ensenyar-te-les a l'app. No les envia per correu i no entren a les estadístiques ni a la còpia del grup. **Seguretat:** van xifrades, només les veu qui presta aquesta cosa, i qui manté OIUEEI en guarda la confidencialitat. **Subencarregat:** Heroku/Salesforce, on hi ha la base de dades i les còpies. Ho avisaré aquí abans de canviar-ho, i hi pots oposar-te desactivant l'opció. **Ajuda:** t'ajudaré a atendre els drets de qui et va donar les seves dades i t'avisaré sense demora de qualsevol bretxa que els afecti. **En acabar:** si desactives l'opció o esborres la biblioteca, les dades que ja hi ha s'esborren amb cada devolució, com a dalt. Et donaré la informació que necessitis per comprovar que es compleix.
10. **Llei i fur.** Llei espanyola; per a qualsevol conflicte, els jutjats de Barcelona, llevat que com a consumidor et correspongui el fur del teu domicili.

# El codi

OIUEEI és programari de codi obert sota la llicència **EUPL-1.2**, un copyleft fort: pots llegir-lo, modificar-lo i auto-hospedar-lo en producció, també com a servei. El que la llicència demana a canvi és reciprocitat — si ofereixes un OIUEEI modificat com a servei en xarxa, has de posar el seu codi font a disposició dels teus usuaris sota la mateixa llicència; un desplegament sense modificar no deu res més enllà de conservar els avisos. El projecte viu a GitHub (github.com/oiueei/standalone). OIUEEI és en fase alfa: res no està acabat i hi trobaràs vores per polir.

---

*Darrera actualització: 8 de desembre de 2026.*
`;

# Sensor app

This app is for managing environmental monitoring stations: the physical sites, the sensors and series measured there, the field work done at them, and the quality of the data they produce. The domain language is Danish, and the Danish term is the canonical one here.

## Lokationer og tidsserier

**Lokation**:
A physical site where monitoring happens. It has stamdata, contacts, access information and resources, and belongs to the projekt of its udstyr.
_Avoid_: site, place

**Lokationstype**:
The kind of site a lokation is, for example boring, vandløb, sø or våd natur.

**Lokationsnavn**:
The name of a lokation. For a lokation of lokationstype "Boring" it is the DGU nummer followed by " - " and a suffix, for example a local number.

**Tidsseriestatus**:
The setup state of a tidsserie. Every tidsserie has exactly one:
- **Aktiv** (it has udstyr)
- **Enkeltmåling** (a kontrolhyppighed above 0 is set, but there is no udstyr, or it has been hjemtaget; _avoid_ enkeltmålestation, pejleboring)
- **Ny opsætning** (it has never had udstyr and nobody has set a kontrolhyppighed, even if it has been pejlet)
- **Inaktiv** (none of the above: its udstyr has been hjemtaget, the tidsserie has ended, or it has never had udstyr and its kontrolhyppighed is set to 0)

**Lokationsstatus**:
The state shown for a lokation on the map. It is the highest tidsseriestatus among its tidsserier, in the order Aktiv, Enkeltmåling, Ny opsætning, Inaktiv. One aktiv tidsserie makes the whole lokation aktiv.

**Kort**:
The map of lokationer and boringer in the field app, each shown with its lokationsstatus and what needs doing there. It can be filtered by lokationsstatus, notifikationer, opgaver (tildelt til mig, uplanlagte) and serviceansvar.
_Avoid_: overblik

**Fejlfri lokation**:
An aktiv lokation with no notifikationer and no opgaver, not on a tur.

**Tidsserie**:
One measured data series at a lokation, for example water level or temperature.
_Avoid_: station, timeseries

**Tidsserietype**:
What a tidsserie measures, for example vandstand or temperatur. It decides the korrektionstype and the default kontrolhyppighed.
_Avoid_: parameter

**Tidsserienavn**:
A short prefix followed by the tidsserietype name, shown after the lokationsnavn. For a DGU-boring the indtagsnummer is the prefix.

**Beregnet tidsserie**:
A tidsserie derived from other data by a function, with no udstyr of its own.

**QH-relation**:
The relation between vandstand (H) and vandføring (Q) at a lokation, valid from a given date. A beregnet flow tidsserie uses it to turn vandstand into vandføring.

**Måleenhed**:
The physical unit of a tidsserie's values, for example cm or °C.
_Avoid_: unit

**Terminal**:
The physical box placed at a lokation. It is identified by its terminal-ID, carries a Calypso ID label, and holds one or more udstyr.

**Sensor**:
A physical probe in a terminal. It can deliver several udstyr, for example vandstand and temperatur from the same probe.

**Udstyr**:
One measurement channel of a sensor, feeding one tidsserie for a period of time. A tidsserie keeps a history of its udstyr as hardware is swapped.
_Avoid_: enhed, unit, device

**Sensortype**:
The kind of measurement an udstyr makes. It must match the tidsserietype of the tidsserie it feeds.

**Terminal-ID**:
The hardware ID that identifies a terminal.

**Calypso ID**:
The ID on the QR label of a terminal or a boring. The label follows the terminal when it is moved. Scanning it opens the terminal's lokation (and one of its tidsserier), or a boring's indtag.
_Avoid_: label ID, labelid

**Hjemtagning**:
Ending an udstyr's period on a tidsserie, with a date and an **årsag**.
_Avoid_: end unit

**Handling**:
What happens to the hardware after a hjemtagning: nothing, or closing the udstyr, the whole sensor or the whole terminal. Closing a terminal can also end its abonnement or put it on lager.

**Abonnement**:
The customer's paid subscription for a terminal in a projekt.

**Lager**:
Watsonc's stock of terminals ready to be used again.

**Overført fakturering**:
Billing information carried over from the old udstyr to the udstyr that replaces it.

**Boring**:
A groundwater well registered in Jupiter, identified by its DGU nummer. Pejlinger are taken at a boring's indtag. A lokation of lokationstype "Boring" points to a boring by its DGU nummer.
_Avoid_: borehole, well

**Indtag**:
A specific intake (screen) in a boring.
_Avoid_: intake

**Anlæg**:
The waterworks plant a boring belongs to. Rights to boringer are given per anlæg.

**Pejlestatus**:
How close a boring is to its next due pejling: OK, **Skal snart pejles** or **Pejleinterval overskredet**.

**Målepunkt**:
The reference point that a manual water-level pejling is measured from. Its **placering** is picked from a fixed list, for example top rør, pejlestuds or overløbskant.
_Avoid_: MP, maalepunkt, watlevmp

**Jupiter-målepunkt**:
The latest målepunkt registered for a boring in Jupiter. It can be copied in as the boring's målepunkt.

**Terrænkote**:
The ground elevation at a lokation, taken from DTM or measured with dGPS.

**Stamdata**:
The master data that describes a lokation, tidsserie, udstyr or målepunkt.
_Avoid_: metadata, master data

**Opsætning**:
Setting up a målested: creating the lokation, tidsserier, udstyr and målepunkt together.
_Avoid_: opret station, create station

**Tjekliste**:
The stamdata areas that must be assessed for a lokation or tidsserie: billeder, adgang, ressourcer, kontakter, målepunkt, synkronisering, kontrolhyppighed, SLA and synlighed.
_Avoid_: station progress

**Synlighed**:
Who can see a tidsserie's data. It is two independent settings:
- **Kræver login** (only logged-in users with access can see the data)
- **Skjult offentligt** (the tidsserie is left out of public views)

**Station** (banned):
An old word that can mean a tidsserie, a lokation or an opsætning. Use one of those instead.

## Projekter, grupper og kontakter

**Organisation**:
The company a user belongs to. Funktionsadgang is given per organisation.

**Kunde**:
A customer organisation. In the map filter, "Kunde" is short for the kundeoverblik: the lokationer with Kundeservice.

**Projekt**:
The customer project that an udstyr is billed to. A lokation belongs to the projekt of its udstyr. A projekt has an **ejer**: the organisation that owns it.

**Initialt projekt**:
The projekt a lokation is given when it is created, before it has any udstyr.

**Serviceansvar**:
Who does the field work in a projekt: **Watsonc-service** or **Kundeservice**.
_Avoid_: service, serviceres af

**Gruppe**:
A user-defined tag that collects lokationer across projekter. Grupper are used across Watsonc's apps, for example to make an alarm cover many lokationer.

**Kontakt**:
A person tied to a lokation or a projekt, with a **kontaktrolle** describing their role there.

**Dataintegration**:
A customer sending its own measurements into a projekt from another system, rather than from Watsonc's udstyr. Terminaler and udstyr it reports are created when they arrive.

**API-nøgle**:
The credential a dataintegration sends its data with. It belongs to one projekt and organisation.
_Avoid_: nøgle (that is a physical key)

## Feltarbejde

**Pejling**:
A manual measurement used to check or correct a tidsserie. For vandstand it is measured from the målepunkt. A **kontrolpejling** only checks the data; a **korrektionspejling** changes it.
_Avoid_: kontrolmåling, kontrol, measurement

**Korrektionstype**:
How a korrektionspejling changes a tidsserie's data. It depends on the tidsserietype:
- **Parallelforskydning** (the data is shifted by a constant amount)
- **Lineær korrektion** (the data is scaled)
- **Simpel korrektion** (used for beregnede flow tidsserier)

Some tidsserier have no korrektionstype; their pejlinger are always kontrolpejlinger.
_Avoid_: translation, scale

**Korrektionsomfang**:
How far in time a korrektionspejling corrects the data. It never reaches data that is already godkendt:
- fremadrettet
- frem og tilbage til start af tidsserie
- lineær (used with lineær korrektion)
- frem og tilbage til udstyr
- frem og tilbage til niveauspring
- frem og tilbage til forrige pejling
- brugerdefineret dato

**Driftpejling**:
A pejling taken at a boring while the pump is running.

**Pumpestop**:
When the pump in a boring stopped before a pejling taken at rest.

**Måling ikke mulig**:
A pejling attempt that gave no value, because of overløb, a dry boring, or another reason.

**Kontrolhyppighed**:
The number of pejlinger required per year at a tidsserie.
_Avoid_: service interval, yearly controls

**Forvarsling**:
How many days before a pejling is due it is flagged.

**Tilsyn**:
The maintenance work done on a tidsserie's udstyr at the lokation, for example cleaning a disc, registered with a date and a comment. A **batteriskift** is registered the same way, alone or as a **tilsyn med batteriskift**.
_Avoid_: eftersyn, service, inspection

**Besøg**:
Someone working at a lokation: a pejling, a tilsyn (with or without batteriskift), or an opsætning, udskiftning or hjemtagning of udstyr. A tilsyn counts even when nothing could be fixed (the key didn't fit, wasps in the box). Changing an opgave's status is not a besøg on its own, also when it leaves Feltarbejde: that is often done from the office.
_Avoid_: visit

**Måleinterval** / **Sendeinterval**:
How often the udstyr measures, and how often it sends its data.

**Batteristatus**:
How much battery an udstyr has left and the estimated time until its next batteriskift. Udstyr on **faststrøm** (mains power) has none.

**Udstyrskonfiguration**:
Setting an udstyr's måleinterval and sendeinterval remotely, sent to its terminal.
_Avoid_: konfiguration

**Ressource**:
Something needed when visiting a lokation, such as equipment, safety gear, hygiene items or a certificate.

**Nøgle / adgang**:
How to get physical access to a lokation, such as a key or a code.
_Avoid_: location access

**Parkering**:
A parking spot used when visiting a lokation.
_Avoid_: parking

**Parkeringsrute**:
A route drawn on the map from a parkering to a lokation.

## Opgaver og ture

**Opgave**:
A piece of work to be done at one tidsserie, and through it at its lokation. There are two kinds:
- **Oprettet opgave**: created by hand or by konvertering. It has an opgavestatus, an ansvarlig and a forfaldsdato. It stays open until someone closes it, even if the notifikation it came from clears.
- **Notifikationsopgave**: an open notifikation shown in the opgave lists. It has an alvorlighed and a løsningsfrist.

Everyone with access to the lokation can see that it has opgaver (their name, tidsserietype and forfaldsdato), but opening one takes at least simpel opgaverettighed. Only users in the organisation that owns the opgave can change it; an opgave with no owner can be changed by anyone with simpel or avanceret opgaverettighed who can edit its tidsserie. While an opgave is on a tur, the tur's organisation owns it. Superbrugere get no exception.
_Avoid_: task

**Konvertering**:
Turning a notifikation into an oprettet opgave.

**Opgavestatus**:
The state of an oprettet opgave. Each status belongs to one category:
- **Ikke startet**: Åbent
- **Startet**: **Feltarbejde** (out for field work), **Kontorarbejde**, **Afventer**, and for superbrugere **Afventer kunde** and **Til fakturering**
- **Lukket**: **Færdiggjort** and **Aflyst**

**Simpel opgave**:
A notifikationsopgave for a single batteriskift or kontrolpejling notifikation.

**Blokering**:
An opgave muting chosen notifikationstyper, or all of them, on its tidsserie or on the whole lokation while it is open.

**Ansvarlig**:
The one user an opgave or a tur is assigned to.

**Forfaldsdato**:
The date a person plans for an opgave to be done.

**Uplanlagt**:
Not on a tur. An **uplanlagt opgave** is an open opgave that no tur includes; **uplanlagt feltarbejde** is an opgave in Feltarbejde that has not been put on a tur yet.

**Tur**:
A field trip with at most one ansvarlig and an optional name and date. Lokationer are put on a tur, and the tur remembers each of them through a tilknytning. An opgave is worked on through a tur only while its status is Feltarbejde: simpel opgaver get Feltarbejde automatically when their lokation is on a tur, oprettede opgaver must be set to Feltarbejde by hand. Only the organisation that created a tur can change it.
_Avoid_: trip, itinerary

**Tilknytning**:
One period a lokation is on a tur, from when it is added until it is besøgt, fjernet, frigivet or flettet ud. A lokation can have several tilknytninger to the same tur. How a tilknytning ended: **besøgt**, **fjernet**, **flyttet**, **frigivet** or **flettet ud**. A tilknytning that ended before Turhistorik without a recorded ending has **ukendt afslutning**.

**Besøgt lokation**:
A lokation that had a besøg while it was on the tur. It stays on the tur, shown as done, also when it is removed or moved afterwards. A besøg counts from the start of the minute the lokation was put on the tur, since a pejling's or tilsyn's time is saved to the whole minute, until an hour after the lokation left the tur, unless it was put on a tur again. A besøg earlier the same day, before the lokation was put on the tur, doesn't count. A lokation counts as besøgt on a tur if any of its tilknytninger to that tur ended besøgt.

**Fjernet lokation**:
A lokation that left a tur without a besøg: taken off by hand, or because its last opgave left Feltarbejde.

**Flyttet lokation**:
A fjernet lokation that was put on another tur right after (within a few seconds), for example with "Flyt til". Worked out from the lokation's next tilknytning, not stored.

**Frigivet lokation**:
A lokation that was still on the tur when the tur was afsluttet by hand, without a besøg. If it had a besøg (often a pejling while an opgave is still unfinished), it counts as besøgt instead. Either way its opgaver stay in Feltarbejde as uplanlagt feltarbejde.

**Afsluttet tur**:
A tur that is finished and can no longer be changed. A tur is afsluttet by hand, or automatically when its last tilknytning ends and at least one lokation is besøgt. Ending a tur by hand **frigiver** its remaining lokationer: their opgaver stay in Feltarbejde as uplanlagt feltarbejde.
_Avoid_: arkiveret tur

**Afslutningsårsag**:
Why a tur was afsluttet: manuel, automatisk, or flettet (merged into another tur; its open lokationer are **flettet ind** on the other tur, and leave this tur **flettet ud**, or besøgt if they had a besøg on it). Worked out from the tilknytninger, not stored. Ture afsluttet before Turhistorik have ukendt årsag.

**Turforløb**:
What happened on a tur: the besøg at its lokationer while they were on it and the opgaver lukket, plus the lokationer that left without a besøg. Shown oldest first, by day and by besøg, with a summary per projekt on top (the projekt of the udstyr at the time, else the initialt projekt).
_Avoid_: aktivitetslog, turlog

**Turhistorik**:
The list of afsluttede ture. A tur from before Turhistorik existed has **ufuldstændig historik**: its end times are guessed or missing. The app doesn't flag this.

**Turforberedelse**:
Gathering the kontakter, adgang, ressourcer and udstyr needed before a tur.

**Opgavestyring**:
Planning and assigning opgaver and preparing ture.
_Avoid_: task management

## Datakvalitet og alarmer

**Rådata**:
A tidsserie's values exactly as the udstyr delivered them.

**Kvalitetssikrede data**:
A tidsserie's values after justeringer and godkendelse.

**Nedbør**:
Precipitation data that can be shown alongside a tidsserie.

**Kvalitetssikring**:
Reviewing and adjusting a tidsserie's data so it can be trusted.
_Avoid_: QA

**Algoritme**:
An automatic quality check configured on a tidsserie.
_Avoid_: advarsel

**Alarmniveau** / **Opmærksomhedsniveau**:
A threshold of an algoritme: an upper or lower value the tidsserie is checked against. Crossing it raises a notifikation, which an alarm can send on. Not the same as an alarm.

**Label**:
A period of a tidsserie that an algoritme has marked with a **labeltype**, shown as a coloured band on the graph.
_Avoid_: QA-label, markering

**Genberegning**:
Rebuilding a tidsserie's kvalitetssikrede data from its rådata with the current pejlinger, justeringer and algoritmer.
_Avoid_: rerun QA, korrigering

**Justering**:
A manual adjustment made during kvalitetssikring. There are four kinds:
- **Godkendelse** (approval of the data up to a given date; godkendt data is never changed by later korrektioner; _avoid_ kvalitetsstempel, QA håndteret)
- **Fjernelse** (excluding data, either a time range or individual points)
- **Valide værdier** (the allowed value range; _avoid_ grænseværdier, bounds)
- **Springkorrektion** (correcting a level jump; only for tidsserier with parallelforskydning; _avoid_ niveaukorrektion)

_Avoid_: adjustment

**Notifikation**:
A system-generated flag on a tidsserie, shown on its lokation, such as low battery, missing data or not sending. A notifikation can be converted into an opgave.

**Notifikationstype**:
The kind of notifikation, for example batteriskift, kontrolpejling or fejl i tidsstempler.

**Alvorlighed**:
How serious a notifikation is: Kritisk, Advarsel, Info or OK.

**Alarm**:
A subscription that sends chosen notifikationer on a tidsserie to **alarmkontakter**, by SMS, email or call, each within a set time window. When an alarm is linked to a gruppe, it covers every lokation in the gruppe: a chosen notifikation on any of them triggers the alarm.

**SLA**:
The umbrella term for service deadlines on a lokation. So far it holds only the **løsningsfrist**: the latest date by which a notifikation must be resolved, counted from when it was created.

**Synkronisering**:
Sending a tidsserie's data on to external systems (DMP, Jupiter). DMP synkronisering requires a **dataejer**, the CVR owner of the data.
_Avoid_: sync

## Feltobservationer

**Feltobservation**:
Something a consultant or underleverandør documents on site, such as a drænbrønd, a jordprøve or a vandløbsopmåling. It has a geometry (punkt, linje or polygon), an observationstype, a note and photos, and optionally a projekt. Without a projekt, only the person who created it can see it.
_Avoid_: registrering, observation, field documentation

**Observationstype**:
The kind of feltobservation, for example generel or drænbrønd. It decides which geometries are allowed and which typefelter it has.

**Typefelt**:
A field defined on an observationstype, for example jordart on a jordprøve. Typefelter are data, not code. A typefelt can be archived but never removed or changed in kind.

**Feltgruppe**:
A named list of typefelter, defined once and used by several observationstyper as one typefelt holding a list of rows. Example: Geologi, with one row per layer (bund i m u.t., jordtype, kommentar), used by Fosforprøve and Boreprofil.
_Avoid_: underformular

**Projektlag**:
A reference layer uploaded to one projekt, for example a projekt area. It is shown on the map in Feltobservationer when its projekt is chosen, and is never a feltobservation: it has no type and nothing is registered on it.
_Avoid_: hjælpelag, baggrundslag

**Relation**:
A typefelt that points to another feltobservation, stored on the side that has many, for example a dræn/ledning's brønd. The other direction (a brønd's ledninger) is always computed, never stored.
_Avoid_: link, kobling

**Forberedelse**:
Drawing or importing feltobservationer before fieldwork, usually on desktop. In the field, the team fills in their typefelter.
Not the same as turforberedelse, which gathers what a tur needs (kontakter, adgang, ressourcer).

**Intern note**:
A note on a feltobservation that is never shown to customers.

**Overførsel**:
Exchanging feltobservationer between the device and the server: sending local changes and fetching colleagues' changes. Its mode is **Auto** (it pauses by itself on a poor connection) or **Manuel** (only when the user presses Overfør).
_Avoid_: synkronisering, sync (synkronisering means sending tidsserie data to DMP or Jupiter)

## Rettigheder

**Superbruger**:
A Watsonc employee with extra rights, such as some opgavestatuser only they can set. A superbruger cannot work with opgaver owned by another organisation.

**Egen service**:
A user whose organisation does its own field service. These users see Kundeservice lokationer by default.

**Funktionsadgang**:
Which features a user's organisation has:
- **IoT-adgang** (tidsserier with udstyr)
- **Pejleboringsadgang** (Jupiter boringer and their pejlinger)
- **Opgaverettighed** (ingen, which only shows that a lokation has opgaver; simpel, which can view, create, edit and delete opgaver but has no access to ture; or avanceret, which also gives access to ture)
- **Kontakter**
- **Nøgler**
- **Ressourcer**
- **Ruter og parkering**
- **Alarmer**
- **Tjekliste**

## Known contradictions in the UI

Some UI text still uses words this glossary avoids. Fix it when the code is touched:
- "Kontrolmåling", "Indberet kontrol", "Næste kontrol", "dage før kontrol" (should be pejling / kontrolpejling)
- "enhed" (should be udstyr)
- "Sensor" as a column header, "IoT-stationer", "Enkeltmålestationer og pejleboringer" (station is banned)
- "Tidsserie type" next to "Tidsserietype"
- "Afsluttet" as the ending of a lokation on a tur (should be ukendt afslutning; afsluttet is for ture)
- "Serviceres af: Kunde / WatsonC / Begge" in the map filter (should be Serviceansvar: Kundeservice / Watsonc-service)
- "Kræver rettigheder for at se tidsserien" and "Data tilgængelighed kræver login" for the same setting (Kræver login)

import type { Messages } from './index.ts';

/** Deutsche Texte. Typed as Messages, so a missing or extra key is a type error. */
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const de: Messages = {
	app: { name: 'Spieleturnier' },
	nav: { main: 'Hauptmenü', tournaments: 'Turniere', players: 'Spieler', teams: 'Teams', games: 'Spiele', settings: 'Einstellungen', toTournaments: 'Zu den Turnieren' },
	common: {
		add: 'Hinzufügen', save: 'Speichern', cancel: 'Abbrechen', close: 'Schließen', delete: 'Löschen', edit: 'Bearbeiten', done: 'Fertig', undo: 'Rückgängig',
		really: 'Wirklich?', reallyDelete: 'Wirklich löschen?', choose: 'Bitte wählen', unknown: 'Unbekannt', and: ' und ',
		sum: 'Zusammenzählen', average: 'Durchschnitt nehmen',
		points: (p) => `${p} Punkte`,
		moveUp: (name) => `${name} nach oben`,
		moveDown: (name) => `${name} nach unten`,
		remove: (name) => `${name} entfernen`,
		increase: (what) => `${what} erhöhen`,
		decrease: (what) => `${what} verringern`
	},
	colors: ['Rot', 'Blau', 'Grün', 'Lila', 'Orange', 'Pink', 'Petrol', 'Braun', 'Weinrot', 'Himmel', 'Oliv', 'Grau'],
	modes: { team: 'Teams gegeneinander', solo: 'Alle einzeln', split: 'Zwei Spiele parallel' },
	kinds: { rank: 'Reihenfolge', high: 'Höchste Zahl gewinnt', low: 'Niedrigste Zahl gewinnt' },
	rounds: {
		label: 'Runden', one: 'Eine Runde', two: 'Zwei Runden',
		count: (n) => (n === 1 ? 'eine Runde' : n === 2 ? 'zwei Runden' : `${n} Runden`),
		round: (n) => `Runde ${n}`,
		played: (done, of) => `${done} von ${of} Runden gespielt`
	},
	home: {
		title: 'Turniere', empty: 'Wer spielt mit?', newName: 'Name des neuen Turniers', create: 'Turnier anlegen', demo: 'Beispielturnier anlegen',
		summary: (date, players, done, total) => `${date}, ${players} Spieler, ${done} von ${total} Spielen gespielt`
	},
	players: {
		title: 'Spieler', addLabel: 'Namen neuer Spieler, mehrere mit Komma trennen', addPlaceholder: 'Anna, Ben, Clara',
		nameOf: (name) => `Name von ${name}`,
		played: (n) => `${n} ${plural(n, 'Turnier', 'Turniere')}`,
		deletedHint: 'Gelöschte Spieler bleiben in bestehenden Turnieren erhalten.',
		emptyHint: 'Trag hier alle ein, die bei euch mitspielen. Du kannst sie dann in jedem Turnier auswählen.'
	},
	teams: {
		title: 'Teams', new: 'Neues Team', name: 'Teamname', color: 'Farbe', members: 'Feste Spieler', noMembers: 'Noch keine Spieler.', addMember: 'Spieler hinzufügen…', delete: 'Team löschen',
		intro: 'Speichere Teams, mit denen ihr oft spielt, mit Name, Farbe, Bild und festen Spielern. Im Turnier holst du sie dann mit einem Klick dazu.',
		emptyHint: 'Noch keine gespeicherten Teams. Leg hier eines an oder speichere ein Team aus einem Turnier.',
		defaultName: (color, n) => `Team ${color}${n ? ` ${n}` : ''}`
	},
	games: {
		title: 'Spiele', new: 'Neues Spiel', edit: 'Spiel bearbeiten', create: 'Neues Spiel anlegen', save: 'Spiel speichern', name: 'Name',
		maxPlayers: 'Höchstens Spieler gleichzeitig', anyNumber: 'Beliebig viele', who: 'Wer tritt an?', entry: 'Was trägst du nach dem Spiel ein?',
		pointsWhen: 'Punkte gibt es', forTotal: 'Für den Gesamtplatz', everyRound: 'In jeder Runde',
		everyRoundHint: 'Jede Runde bringt die Punkte unten für den Platz in dieser Runde. Die Punkte beider Runden werden addiert.',
		forTotalHint: (rank) => `${rank ? 'Die Plätze beider Runden werden addiert. Die kleinste Summe gewinnt.' : 'Die Zahlen beider Runden werden addiert.'} Punkte gibt es erst für den Gesamtplatz.`,
		forAll: 'Diese Punkte für alle Spiele übernehmen',
		teamPoints: 'Wenn mehrere aus einem Team Punkte holen',
		noneChosen: 'Kein Spiel gewählt',
		changesHint: 'Änderungen gelten für alle Turniere, in denen das Spiel noch nicht gespielt wurde.',
		emptyHint: 'Leg hier eure Spiele mit Punkteverteilung und Runden an. Du kannst sie dann in jedem Turnier auswählen.',
		twoRounds: 'zwei Runden', twoRoundsPerRound: 'zwei Runden, Punkte je Runde',
		maxPlayersText: (n) => `höchstens ${n} Spieler`
	},
	score: {
		title: 'Punkteverteilung', kind: 'Art der Punkteverteilung', range: 'Höchste und niedrigste', places: 'Einzeln pro Platz',
		first: 'Punkte für Platz 1', last: 'Punkte für den letzten Platz', preview: 'Vorschau mit Teilnehmern',
		placeN: (n) => `Platz ${n}`, addPlace: 'Platz hinzufügen', removeLast: 'Letzten entfernen', restZero: 'Alle Plätze danach bekommen 0 Punkte.',
		rangeText: (max, min) => `${max} bis ${min} Punkte`,
		placesText: (list) => `${list} Punkte`
	},
	tournament: { nav: 'Turnier', dashboard: 'Dashboard', play: 'Spielen', setup: 'Setup' },
	dashboard: {
		start: 'Alle starten bei null', tiedTop: 'Gleichstand an der Spitze',
		win: (names) => `Turniersieg: ${names}`,
		sharedWin: (names) => `Geteilter Turniersieg: ${names}`,
		leading: (names, points) => `Vorne: ${names} mit ${points} Punkten`,
		progress: (done, total) => `${done} von ${total} Spielen gespielt`,
		noGames: 'Noch keine Spiele ausgewählt', standings: 'Punktestand', place: (n) => `Platz ${n}`,
		now: 'Jetzt dran', roundUp: (n) => `Runde ${n} ist dran`, enterResult: 'Ergebnis eintragen',
		whichNext: 'Welches Spiel kommt als Nächstes?', leftInWheel: (n) => `Noch im Rad: ${n}`, spinWheel: 'Glücksrad drehen',
		allPlayed: 'Alle Spiele sind gespielt', viewResults: 'Ergebnisse ansehen', gamesMissing: 'Es fehlen noch Spiele', chooseGames: 'Spiele auswählen',
		emptyTitle: 'Wer spielt mit?', emptyText: 'Wähl im Setup Spieler, Teams und Spiele aus. Der Punktestand erscheint dann hier.', setUp: 'Turnier einrichten',
		schedule: 'Spielplan', addGame: 'Spiel hinzufügen', result: 'Ergebnis', resultOf: (name) => `Ergebnis von ${name}`,
		singles: 'Einzelwertung', pointsPerGame: 'Punkte pro Spiel', team: 'Team', player: 'Spieler', total: 'Gesamt',
		wonBy: (names) => `Sieg: ${names}`, inWheel: 'Noch im Glücksrad', deletedTeam: 'Gelöschtes Team'
	},
	tiebreak: {
		prefix: 'Stechen: ', title: 'Stechen um Platz 1', start: 'Stechen ansetzen', added: 'Stechen angesetzt', noPoints: 'Stechen ohne Punkte',
		tiedBetween: (names) => `Gleichstand zwischen ${names}. Ein Stechen kann entscheiden.`,
		explain: (names, n, points) =>
			`${names} ${n === 2 ? 'haben beide' : 'haben alle'} ${points} Punkte. Im Stechen spielen nur sie. Es bringt keine Punkte, aber wer darin besser abschneidet, steht vorne.`
	},
	play: {
		chooseGame: 'Spiel wählen', playedSuffix: ' (gespielt)', overall: 'Gesamtwertung',
		nothingTitle: 'Noch nichts zu spielen', nothingText: 'Wähl zuerst Spieler und mindestens ein Spiel aus.',
		toFinal: 'Zum Endstand', toDashboard: 'Zum Dashboard',
		tooQuick: 'Ging zu schnell?', tooQuickHint: 'Hängt eine weitere Runde an. Die Ergebnisse aller Runden werden zusammengezählt, die Punkte gibt es dann für die neue Gesamtwertung.',
		anotherRound: 'Noch eine Runde spielen', roundAdded: 'Runde hinzugefügt', roundRemoved: 'Runde gestrichen',
		dropRound: (n) => `Runde ${n} streichen`, deleteResult: 'Ergebnis löschen', resultDeleted: 'Ergebnis gelöscht',
		whoPlaysWhat: 'Wer spielt was?', swapNow: 'Jetzt wird getauscht', redraw: 'Neu auslosen',
		gameFor: (name) => `Spiel für ${name}`, swapHint: 'In der nächsten Runde tauschen beide Gruppen das Spiel.',
		overLimit: (game, max, n) => `${game} ist für höchstens ${max} Spieler gedacht, eingeteilt sind ${n}.`,
		nobody: 'Hier spielt niemand mit.', nobodyShort: 'Niemand', placing: 'Platzierung', result: 'Ergebnis',
		tapInOrder: (n) => `Tippe in der Reihenfolge an: zuerst Platz ${n}.`, restTied: 'Rest gleichauf auf den letzten Platz',
		tieAbove: 'Gleichstand mit dem Platz darüber', pointsThisRound: (p) => `${p} Punkte in dieser Runde`,
		enterNumbers: (high) => `Trag für alle eine Zahl ein. Die ${high ? 'höchste' : 'niedrigste'} gewinnt.`,
		saveRound: (n) => `Runde ${n} speichern`, saveResult: 'Ergebnis speichern',
		roundSaved: (n) => `Runde ${n} gespeichert`, resultSaved: 'Ergebnis gespeichert',
		fillFirst: 'Erst alle Ergebnisse eintragen, dann speichern.', replaces: 'Das vorhandene Ergebnis wird ersetzt.'
	},
	board: {
		place: 'Platz', name: 'Name', total: 'Summe', points: 'Punkte', roundShort: (n) => `R${n}`, pointsShort: (p) => `${p} P.`,
		perRound: 'Jede Runde bringt Punkte für den Platz darin, die Punkte werden addiert.',
		summed: (rank, low, rounds) =>
			`${rank ? 'Plätze' : 'Ergebnisse'} ${rounds === 2 ? 'beider' : 'aller'} Runden addiert, die ${rank || low ? 'kleinste' : 'höchste'} Summe gewinnt.`
	},
	setup: {
		title: 'Turnier einrichten', name: 'Name des Turniers', tournamentPicture: 'Turnierbild ändern',
		players: 'Spieler', inCount: (n) => `${n} dabei`, fromLibrary: 'Aus der Spielerliste dazuholen', addAll: 'Alle dazuholen', newPlayers: 'Neue Spieler',
		teamOf: (name) => `Team von ${name}`, noTeam: 'Kein Team',
		removeFromTournament: (name) => `${name} aus dem Turnier nehmen`, playerOut: (name) => `${name} ist raus`,
		teams: 'Teams', perTeam: 'Spieler pro Team', teamSize: 'Teamgröße', addTeam: 'Team hinzufügen', addSaved: 'Gespeichertes Team dazuholen…',
		savedTeamAdded: (name) => `${name} ist dabei`,
		byWheel: 'Per Glücksrad zuteilen', mixAll: 'Alle zufällig verteilen', clearTeams: 'Zuteilung leeren', teamsMixed: 'Teams neu gemischt',
		teamsAppear: 'Sobald Spieler dabei sind, entstehen hier passende Teams.',
		noRoom: (n) => `Spieler ohne freien Platz: ${n}. Füge ein Team hinzu oder mach ein Team größer.`,
		removeFromTeam: (name) => `${name} aus dem Team nehmen`, freeSpot: 'Freier Platz', spots: 'Plätze', spotsIn: (name) => `Plätze in ${name}`,
		teamDeleted: 'Team gelöscht', saveToLibrary: 'In Teamliste speichern', updateLibrary: 'In Teamliste aktualisieren',
		librarySaved: (name) => `${name} in der Teamliste gespeichert`, libraryUpdated: (name) => `${name} in der Teamliste aktualisiert`,
		wheelTitle: 'Wer kommt in welches Team?', drawingFor: (team) => `Gezogen wird für ${team}`, playsFor: (player, team) => `${player} spielt für ${team}`,
		games: 'Spiele', order: 'Reihenfolge', fixedOrder: 'Feste Reihenfolge', wheelOrder: 'Glücksrad vor jedem Spiel', mixOrder: 'Reihenfolge zufällig mischen', orderMixed: 'Reihenfolge gemischt',
		noGames: 'Noch keine Spiele im Turnier.', kind: 'Art', oneGame: 'Ein Spiel', game: 'Spiel', firstGame: 'Erstes Spiel', secondGame: 'Zweites Spiel',
		addToTournament: 'Ins Turnier nehmen', needTwoGames: 'Dafür brauchst du mindestens zwei Spiele. Leg noch eines an.',
		gameAdded: (name) => `${name} ist dabei`, gameRemoved: 'Spiel entfernt', configure: (name) => `${name} einstellen`,
		removeGame: (name) => `${name} aus dem Turnier nehmen`,
		withSwap: ' mit Tausch', played: 'gespielt',
		locked: 'Für dieses Spiel gibt es schon Ergebnisse. Lösch sie zuerst unter „Spielen“, um Runden oder Spiele zu ändern.',
		inRoundTwo: 'In der zweiten Runde', fromRoundTwo: 'Ab der zweiten Runde', swap: 'Gruppen tauschen das Spiel', stay: 'Gruppen bleiben',
		bothGamesPoints: 'Punkte aus beiden Spielen', scoreWhere: 'Die Punkteverteilung änderst du unter „Spiele“.',
		deleteAllResults: 'Alle Ergebnisse löschen', reallyAll: 'Wirklich alle löschen?', resultsDeleted: 'Ergebnisse gelöscht'
	},
	wheel: {
		nextGame: 'Nächstes Spiel', spinHint: 'Dreh das Rad', spin: 'Drehen', drawAll: 'Alle nacheinander ziehen', allDrawn: 'Alles ist vergeben',
		label: (n) => `Glücksrad mit ${n} Feldern`, nextUp: (name) => `${name} ist dran`
	},
	pictures: {
		title: 'Bild wählen', source: 'Bildquelle', presets: 'Avatare', link: 'Link', upload: 'Hochladen', remove: 'Bild entfernen',
		none: 'Noch kein Bild: Es werden die Initialen gezeigt.', fromPreset: 'Fertiger Avatar', fromLink: 'Bild von einem Link', fromUpload: 'Hochgeladenes Bild',
		linkLabel: 'Link zu einem Bild', useLink: 'Link übernehmen', linkHint: 'Füg die Adresse eines Bildes im Netz ein (https://…). Es wird jedes Mal von dort geladen.',
		badLink: 'Das ist kein gültiger Link. Er muss mit https:// beginnen.', linkFailed: 'Unter diesem Link konnte kein Bild geladen werden.',
		chooseFile: 'Bild auswählen…', working: 'Wird vorbereitet…', badFile: 'Diese Datei konnte nicht als Bild gelesen werden.',
		uploadHint: 'Das Bild wird quadratisch zugeschnitten und verkleinert, bevor es gespeichert wird.',
		changeFor: (name) => `Bild von ${name} ändern`
	},
	settings: {
		title: 'Einstellungen', intro: 'Diese Einstellungen gelten nur für dieses Gerät. So kann jedes Handy und Tablet seine eigenen haben.', saved: 'Gespeichert',
		language: 'Sprache', languageHint: 'Namen von Spielern, Teams und Spielen bleiben so, wie ihr sie eingetragen habt.',
		look: 'Aussehen', theme: 'Farbschema', themeSystem: 'Wie das Gerät', themeLight: 'Hell', themeDark: 'Dunkel',
		accent: 'Akzentfarbe', accents: { sun: 'Sonne', mint: 'Minze', coral: 'Koralle', sky: 'Himmel', lilac: 'Flieder', lime: 'Limette' },
		size: 'Schriftgröße', sizeNormal: 'Normal', sizeLarge: 'Groß',
		display: 'Anzeige', shapes: 'Team-Formen', shapesHint: 'Jede Teamfarbe bekommt zusätzlich eine Form, damit man Teams auch ohne Farbsehen unterscheiden kann.',
		pictures: 'Bilder in Listen', picturesHint: 'Bilder von Spielern und Teams in Ranglisten, Ergebnissen und Listen zeigen.',
		motion: 'Weniger Animationen', motionHint: 'Schaltet das drehende Glücksrad und andere Bewegungen ab.'
	},
	sync: {
		conflict: 'Jemand anderes hat gleichzeitig gespeichert. Bitte wiederhole deinen letzten Schritt.',
		failed: 'Speichern hat nicht geklappt. Neuer Versuch läuft.',
		offline: 'Keine Verbindung. Gespeichert wird, sobald sie wieder da ist.'
	},
	errors: {
		generic: 'Das hat nicht geklappt', offline: 'Keine Verbindung zum Server', notFound: 'Das gibt es hier nicht',
		badRequest: 'Ungültige Anfrage', badData: 'Ungültige Turnierdaten', badPicture: 'Ungültiges Bild',
		nameMissing: 'Der Name fehlt', namesMissing: 'Es fehlen Namen', nameTaken: 'Diesen Namen gibt es schon',
		gameName: 'Der Name des Spiels fehlt', teamName: 'Der Teamname fehlt', tournamentName: 'Der Name des Turniers fehlt',
		playerMissing: 'Spieler nicht gefunden', gameMissing: 'Spiel nicht gefunden', teamMissing: 'Team nicht gefunden', tournamentMissing: 'Turnier nicht gefunden',
		tournamentGone: 'Dieses Turnier wurde gelöscht oder der Link stimmt nicht.'
	},
	demo: { name: 'Beispielturnier', players: ['Anna', 'Ben', 'Clara', 'David', 'Emma', 'Finn', 'Greta', 'Hannes'], foosball: 'Tischkicker', racing: 'Kartrennen' }
};

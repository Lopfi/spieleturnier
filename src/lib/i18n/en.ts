/** English texts. This file defines the keys; every other language follows its shape. */
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const en = {
	app: { name: 'Game Tournament' },
	nav: { main: 'Main menu', tournaments: 'Tournaments', players: 'Players', teams: 'Teams', games: 'Games', settings: 'Settings', toTournaments: 'Back to tournaments' },
	common: {
		add: 'Add', save: 'Save', cancel: 'Cancel', close: 'Close', delete: 'Delete', edit: 'Edit', done: 'Done', undo: 'Undo',
		really: 'Sure?', reallyDelete: 'Really delete?', choose: 'Please choose', unknown: 'Unknown', and: ' and ',
		sum: 'Add up', average: 'Take the average',
		points: (p: string) => `${p} points`,
		moveUp: (name: string) => `Move ${name} up`,
		moveDown: (name: string) => `Move ${name} down`,
		remove: (name: string) => `Remove ${name}`,
		increase: (what: string) => `Increase ${what}`,
		decrease: (what: string) => `Decrease ${what}`
	},
	colors: ['Red', 'Blue', 'Green', 'Purple', 'Orange', 'Pink', 'Teal', 'Brown', 'Wine', 'Sky', 'Olive', 'Grey'],
	modes: { team: 'Teams against each other', solo: 'Everyone for themselves', split: 'Two games in parallel' },
	kinds: { rank: 'Finishing order', high: 'Highest number wins', low: 'Lowest number wins' },
	rounds: {
		label: 'Rounds', one: 'One round', two: 'Two rounds',
		count: (n: number) => (n === 1 ? 'one round' : n === 2 ? 'two rounds' : `${n} rounds`),
		round: (n: number) => `Round ${n}`,
		played: (done: number, of: number) => `${done} of ${of} rounds played`
	},
	home: {
		title: 'Tournaments', empty: "Who's playing?", newName: 'Name of the new tournament', create: 'Create tournament', demo: 'Create a sample tournament',
		summary: (date: string, players: number, done: number, total: number) => `${date}, ${players} ${plural(players, 'player', 'players')}, ${done} of ${total} games played`
	},
	players: {
		title: 'Players', addLabel: 'Names of new players, separate several with commas', addPlaceholder: 'Anna, Ben, Clara',
		nameOf: (name: string) => `Name of ${name}`,
		played: (n: number) => `${n} ${plural(n, 'tournament', 'tournaments')}`,
		deletedHint: 'Deleted players stay in existing tournaments.',
		emptyHint: 'Add everyone who plays with you. You can then pick them in every tournament.'
	},
	teams: {
		title: 'Teams', new: 'New team', name: 'Team name', color: 'Colour', members: 'Usual players', noMembers: 'No players yet.', addMember: 'Add a player…', delete: 'Delete team',
		intro: 'Save teams you play with often, with name, colour, picture and usual players. In a tournament you can then add them in one go.',
		emptyHint: 'No saved teams yet. Create one here, or save a team from a tournament.',
		defaultName: (color: string, n: number) => `Team ${color}${n ? ` ${n}` : ''}`
	},
	games: {
		title: 'Games', new: 'New game', edit: 'Edit game', create: 'Create new game', save: 'Save game', name: 'Name',
		maxPlayers: 'Most players at a time', anyNumber: 'Any number', who: 'Who plays?', entry: 'What do you enter after the game?',
		pointsWhen: 'Points are given', forTotal: 'For the overall place', everyRound: 'In every round',
		everyRoundHint: 'Every round earns the points below for the place in that round. The points of both rounds are added up.',
		forTotalHint: (rank: boolean) => `${rank ? 'The places of both rounds are added up and the lowest total wins.' : 'The numbers of both rounds are added up.'} Points are only given for the overall place.`,
		forAll: 'Use these points for all games',
		teamPoints: 'When several players of one team score',
		noneChosen: 'No game chosen',
		changesHint: 'Changes apply to all tournaments in which the game has not been played yet.',
		emptyHint: 'Add your games here with their points and rounds. You can then pick them in every tournament.',
		twoRounds: 'two rounds', twoRoundsPerRound: 'two rounds, points every round',
		maxPlayersText: (n: number) => `at most ${n} players`
	},
	score: {
		title: 'Points', kind: 'Kind of points', range: 'Highest and lowest', places: 'Per place',
		first: 'Points for 1st place', last: 'Points for last place', preview: 'Preview with entrants',
		placeN: (n: number) => `Place ${n}`, addPlace: 'Add place', removeLast: 'Remove last', restZero: 'All places after that get 0 points.',
		rangeText: (max: number, min: number) => `${max} to ${min} points`,
		placesText: (list: string) => `${list} points`
	},
	tournament: { nav: 'Tournament', dashboard: 'Dashboard', play: 'Play', setup: 'Setup' },
	dashboard: {
		start: 'Everyone starts at zero', tiedTop: "It's a tie at the top",
		win: (names: string) => `Tournament winner: ${names}`,
		sharedWin: (names: string) => `Shared win: ${names}`,
		leading: (names: string, points: string) => `In the lead: ${names} with ${points} points`,
		progress: (done: number, total: number) => `${done} of ${total} games played`,
		noGames: 'No games chosen yet', standings: 'Standings', place: (n: number) => `Place ${n}`,
		now: 'Up now', roundUp: (n: number) => `Round ${n} is up`, enterResult: 'Enter result',
		whichNext: 'Which game is next?', leftInWheel: (n: number) => `Left in the wheel: ${n}`, spinWheel: 'Spin the wheel',
		allPlayed: 'All games are played', viewResults: 'See results', gamesMissing: 'Games are missing', chooseGames: 'Choose games',
		emptyTitle: "Who's playing?", emptyText: 'Choose players, teams and games in the setup. The standings will appear here.', setUp: 'Set up tournament',
		schedule: 'Schedule', addGame: 'Add game', result: 'Result', resultOf: (name: string) => `Result of ${name}`,
		singles: 'Individual standings', pointsPerGame: 'Points per game', team: 'Team', player: 'Player', total: 'Total',
		wonBy: (names: string) => `Won by ${names}`, inWheel: 'Still in the wheel', deletedTeam: 'Deleted team'
	},
	tiebreak: {
		prefix: 'Tie-breaker: ', title: 'Tie-breaker for 1st place', start: 'Set up tie-breaker', added: 'Tie-breaker set up', noPoints: 'tie-breaker without points',
		tiedBetween: (names: string) => `Tie between ${names}. A tie-breaker can decide.`,
		explain: (names: string, n: number, points: string) =>
			`${names} ${n === 2 ? 'both have' : 'all have'} ${points} points. Only they play the tie-breaker. It gives no points, but whoever does better in it ranks ahead.`
	},
	play: {
		chooseGame: 'Choose game', playedSuffix: ' (played)', overall: 'Overall',
		nothingTitle: 'Nothing to play yet', nothingText: 'First choose players and at least one game.',
		toFinal: 'To the final standings', toDashboard: 'To the dashboard',
		tooQuick: 'Over too quickly?', tooQuickHint: 'Add another round. The results of all rounds are added up, and points are then given for the new overall ranking.',
		anotherRound: 'Play another round', roundAdded: 'Round added', roundRemoved: 'Round removed',
		dropRound: (n: number) => `Drop round ${n}`, deleteResult: 'Delete result', resultDeleted: 'Result deleted',
		whoPlaysWhat: 'Who plays what?', swapNow: 'Time to swap', redraw: 'Draw again',
		gameFor: (name: string) => `Game for ${name}`, swapHint: 'In the next round both groups swap games.',
		overLimit: (game: string, max: number, n: number) => `${game} is meant for at most ${max} players, ${n} are assigned.`,
		nobody: 'Nobody plays here.', nobodyShort: 'Nobody', placing: 'Placing', result: 'Result',
		tapInOrder: (n: number) => `Tap in order: place ${n} first.`, restTied: 'Rest tied for last place',
		tieAbove: 'Tie with the place above', pointsThisRound: (p: string) => `${p} points this round`,
		enterNumbers: (high: boolean) => `Enter a number for everyone. The ${high ? 'highest' : 'lowest'} wins.`,
		saveRound: (n: number) => `Save round ${n}`, saveResult: 'Save result',
		roundSaved: (n: number) => `Round ${n} saved`, resultSaved: 'Result saved',
		fillFirst: 'Enter all results first, then save.', replaces: 'This replaces the existing result.'
	},
	board: {
		place: 'Place', name: 'Name', total: 'Total', points: 'Points', roundShort: (n: number) => `R${n}`, pointsShort: (p: string) => `${p} pts`,
		perRound: 'Every round earns points for the place in it; the points are added up.',
		summed: (rank: boolean, low: boolean, rounds: number) =>
			`${rank ? 'Places' : 'Results'} of ${rounds === 2 ? 'both' : 'all'} rounds added up, the ${rank || low ? 'lowest' : 'highest'} total wins.`
	},
	setup: {
		title: 'Set up tournament', name: 'Tournament name', tournamentPicture: 'Change tournament picture',
		players: 'Players', inCount: (n: number) => `${n} taking part`, fromLibrary: 'Add from the player list', addAll: 'Add everyone', newPlayers: 'New players',
		teamOf: (name: string) => `Team of ${name}`, noTeam: 'No team',
		removeFromTournament: (name: string) => `Remove ${name} from the tournament`, playerOut: (name: string) => `${name} is out`,
		teams: 'Teams', perTeam: 'Players per team', teamSize: 'Team size', addTeam: 'Add team', addSaved: 'Add a saved team…',
		savedTeamAdded: (name: string) => `${name} joined`,
		byWheel: 'Assign by wheel', mixAll: 'Shuffle everyone', clearTeams: 'Clear teams', teamsMixed: 'Teams reshuffled',
		teamsAppear: 'As soon as players join, matching teams appear here.',
		noRoom: (n: number) => `Players without a free spot: ${n}. Add a team or make a team bigger.`,
		removeFromTeam: (name: string) => `Take ${name} out of the team`, freeSpot: 'Free spot', spots: 'Spots', spotsIn: (name: string) => `Spots in ${name}`,
		teamDeleted: 'Team deleted', saveToLibrary: 'Save to team list', updateLibrary: 'Update in team list',
		librarySaved: (name: string) => `${name} saved to the team list`, libraryUpdated: (name: string) => `${name} updated in the team list`,
		wheelTitle: 'Who goes into which team?', drawingFor: (team: string) => `Drawing for ${team}`, playsFor: (player: string, team: string) => `${player} plays for ${team}`,
		games: 'Games', order: 'Order', fixedOrder: 'Fixed order', wheelOrder: 'Wheel before every game', mixOrder: 'Shuffle the order', orderMixed: 'Order shuffled',
		noGames: 'No games in the tournament yet.', kind: 'Kind', oneGame: 'One game', game: 'Game', firstGame: 'First game', secondGame: 'Second game',
		addToTournament: 'Add to tournament', needTwoGames: 'You need at least two games for this. Create another one.',
		gameAdded: (name: string) => `${name} added`, gameRemoved: 'Game removed', configure: (name: string) => `Settings for ${name}`,
		removeGame: (name: string) => `Remove ${name} from the tournament`,
		withSwap: ' with swap', played: 'played',
		locked: 'This game already has results. Delete them under "Play" first to change rounds or games.',
		inRoundTwo: 'In round two', fromRoundTwo: 'From round two on', swap: 'Groups swap games', stay: 'Groups stay',
		bothGamesPoints: 'Points from both games', scoreWhere: 'You can change the points under "Games".',
		deleteAllResults: 'Delete all results', reallyAll: 'Really delete all?', resultsDeleted: 'Results deleted'
	},
	wheel: {
		nextGame: 'Next game', spinHint: 'Spin the wheel', spin: 'Spin', drawAll: 'Draw everyone in a row', allDrawn: 'Everything is drawn',
		label: (n: number) => `Wheel of fortune with ${n} fields`, nextUp: (name: string) => `${name} is up`
	},
	pictures: {
		title: 'Choose a picture', source: 'Picture source', presets: 'Avatars', link: 'Link', upload: 'Upload', remove: 'Remove picture',
		none: 'No picture yet: initials are shown.', fromPreset: 'Premade avatar', fromLink: 'Picture from a link', fromUpload: 'Uploaded picture',
		linkLabel: 'Link to a picture', useLink: 'Use link', linkHint: 'Paste the address of a picture on the web (https://…). It is loaded from there every time.',
		badLink: 'That is not a valid link. It has to start with https://', linkFailed: 'The picture could not be loaded from this link.',
		chooseFile: 'Choose a picture…', working: 'Preparing…', badFile: 'This file could not be read as a picture.',
		uploadHint: 'The picture is cropped to a square and made smaller before it is saved.',
		changeFor: (name: string) => `Change picture of ${name}`
	},
	settings: {
		title: 'Settings', intro: 'These settings apply to this device only, so every phone or tablet can have its own.', saved: 'Saved',
		language: 'Language', languageHint: 'Names of players, teams and games stay as you entered them.',
		look: 'Appearance', theme: 'Theme', themeSystem: 'Like the device', themeLight: 'Light', themeDark: 'Dark',
		accent: 'Accent colour', accents: { sun: 'Sun', mint: 'Mint', coral: 'Coral', sky: 'Sky', lilac: 'Lilac', lime: 'Lime' },
		size: 'Text size', sizeNormal: 'Normal', sizeLarge: 'Large',
		display: 'Display', shapes: 'Team shapes', shapesHint: 'Every team colour also gets a shape, so teams can be told apart without seeing colours.',
		pictures: 'Pictures in lists', picturesHint: 'Show player and team pictures in standings, results and lists.',
		motion: 'Fewer animations', motionHint: 'Turns off the spinning wheel and other movement.'
	},
	sync: {
		conflict: 'Someone else saved at the same time. Please repeat your last step.',
		failed: 'Saving failed. Trying again.',
		offline: 'No connection. Your changes are saved as soon as it is back.'
	},
	errors: {
		generic: 'That did not work', offline: 'No connection to the server', notFound: "That doesn't exist here",
		badRequest: 'Invalid request', badData: 'Invalid tournament data', badPicture: 'Invalid picture',
		nameMissing: 'The name is missing', namesMissing: 'Names are missing', nameTaken: 'This name already exists',
		gameName: 'The name of the game is missing', teamName: 'The team name is missing', tournamentName: 'The name of the tournament is missing',
		playerMissing: 'Player not found', gameMissing: 'Game not found', teamMissing: 'Team not found', tournamentMissing: 'Tournament not found',
		tournamentGone: 'This tournament was deleted or the link is wrong.'
	},
	demo: { name: 'Sample tournament', players: ['Anna', 'Ben', 'Clara', 'David', 'Emma', 'Finn', 'Greta', 'Hannes'], foosball: 'Table football', racing: 'Kart racing' }
};

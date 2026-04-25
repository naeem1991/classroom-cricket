import { writable } from 'svelte/store';

export type Outcome =
	| number
	| 'Bold' | 'LBW' | 'Catch' | 'RunOut'
	| 'NoBall' | 'Wide';

export type OutcomeCategory = 'run' | 'wicket' | 'extra';

export interface BallEvent {
	outcome: Outcome;
	category: OutcomeCategory;
	over: number;
	ball: number;
}

export interface SectionDef {
	label: string;
	outcome: Outcome;
	category: OutcomeCategory;
}

export interface TeamInnings {
	name: string;
	runs: number;
	wickets: number;
	extras: number;
	overs: number;
	balls: number;
	events: BallEvent[];
	completed: boolean;
}

export interface GameState {
	phase: 'setup' | 'playing' | 'switching' | 'result';
	totalOvers: number;
	team1: string;
	team2: string;
	batting: number;
	innings: [TeamInnings, TeamInnings];
	isSpinning: boolean;
	lastOutcome: Outcome | null;
	showOutcome: boolean;
	circleLayout: SectionDef[];
}

// 12 equal sections: run values 0-6 (one each), 4 wicket types, 2 extra types
const SECTION_POOL: SectionDef[] = [
	{ label: '0',      outcome: 0,        category: 'run'    },
	{ label: '1',      outcome: 1,        category: 'run'    },
	{ label: '2',      outcome: 2,        category: 'run'    },
	{ label: '3',      outcome: 3,        category: 'run'    },
	{ label: '4',      outcome: 4,        category: 'run'    },
	{ label: '6',      outcome: 6,        category: 'run'    },
	{ label: 'Bold',   outcome: 'Bold',   category: 'wicket' },
	{ label: 'LBW',    outcome: 'LBW',    category: 'wicket' },
	{ label: 'Catch',  outcome: 'Catch',  category: 'wicket' },
	{ label: 'RunOut', outcome: 'RunOut', category: 'wicket' },
	{ label: 'NoBall', outcome: 'NoBall', category: 'extra'  },
	{ label: 'Wide',   outcome: 'Wide',   category: 'extra'  },
];

function shuffle(arr: SectionDef[]): SectionDef[] {
	for (let i = arr.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[arr[i], arr[j]] = [arr[j], arr[i]];
	}
	return arr;
}

function hasAdjacentWickets(layout: SectionDef[]): boolean {
	const n = layout.length;
	for (let i = 0; i < n; i++) {
		// check wrap-around too (circle)
		if (layout[i].category === 'wicket' && layout[(i + 1) % n].category === 'wicket') {
			return true;
		}
	}
	return false;
}

// Reshuffle until no two wicket sections sit next to each other on the circle
function generateLayout(): SectionDef[] {
	let pool: SectionDef[];
	do {
		pool = shuffle([...SECTION_POOL]);
	} while (hasAdjacentWickets(pool));
	return pool;
}

function createEmptyInnings(name: string): TeamInnings {
	return { name, runs: 0, wickets: 0, extras: 0, overs: 0, balls: 0, events: [], completed: false };
}

function getInitial(): GameState {
	return {
		phase: 'setup',
		totalOvers: 6,
		team1: 'Team 1',
		team2: 'Team 2',
		batting: 1,
		innings: [createEmptyInnings('Team 1'), createEmptyInnings('Team 2')],
		isSpinning: false,
		lastOutcome: null,
		showOutcome: false,
		circleLayout: generateLayout(),
	};
}

function createGameStore() {
	const { subscribe, set, update } = writable<GameState>(getInitial());

	function startGame(opts: { team1: string; team2: string; overs: number; batting: number }) {
		update(s => ({
			...s,
			phase: 'playing',
			totalOvers: opts.overs,
			team1: opts.team1,
			team2: opts.team2,
			batting: opts.batting,
			innings: [createEmptyInnings(opts.team1), createEmptyInnings(opts.team2)],
			isSpinning: false,
			lastOutcome: null,
			showOutcome: false,
			circleLayout: generateLayout(), // fresh random layout each game
		}));
	}

	// Called when the circle starts spinning (before player places pen)
	function startSpin() {
		update(s => ({ ...s, isSpinning: true, showOutcome: false, lastOutcome: null }));
	}

	// Called after player selects a section — applies the outcome to game state
	function applyOutcome(outcome: Outcome, category: OutcomeCategory) {
		update(s => {
			const idx = s.batting - 1;
			const innings = s.innings.map(i => ({ ...i, events: [...i.events] })) as [TeamInnings, TeamInnings];
			const cur = innings[idx];

			const legalBall = outcome !== 'NoBall' && outcome !== 'Wide';
			cur.events.push({ outcome, category, over: cur.overs, ball: cur.balls });

			if (category === 'run') {
				cur.runs += typeof outcome === 'number' ? outcome : 0;
			} else if (category === 'wicket') {
				cur.wickets += 1;
			} else {
				cur.extras += 1;
				cur.runs += 1;
			}

			if (legalBall) {
				cur.balls += 1;
				if (cur.balls >= 6) { cur.balls = 0; cur.overs += 1; }
			}

			if (s.batting === 2) {
				const target = innings[0].runs + 1;
				if (cur.runs >= target) {
					cur.completed = true;
					return { ...s, innings, isSpinning: false, lastOutcome: outcome, showOutcome: true, phase: 'result' };
				}
			}

			const done = cur.overs >= s.totalOvers || cur.wickets >= 10;
			if (done) {
				cur.completed = true;
				const phase = s.batting === 1 ? 'switching' : 'result';
				return { ...s, innings, isSpinning: false, lastOutcome: outcome, showOutcome: true, phase };
			}

			return { ...s, innings, isSpinning: false, lastOutcome: outcome, showOutcome: true };
		});
	}

	function startSecondInnings() {
		update(s => ({ ...s, batting: 2, phase: 'playing' }));
	}

	function reset() { set(getInitial()); }

	return { subscribe, startGame, startSpin, applyOutcome, startSecondInnings, reset };
}

export const game = createGameStore();

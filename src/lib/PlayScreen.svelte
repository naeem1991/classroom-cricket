<script lang="ts">
	import { game } from '$lib/store';
	import CricketCircle from '$lib/CricketCircle.svelte';
	import ScoreCard from '$lib/ScoreCard.svelte';
	import type { GameState } from '$lib/store';

	let { state }: { state: GameState } = $props();

	let innings = $derived(state.innings[state.batting - 1]);
	let isSecond = $derived(state.batting === 2);
	let target = $derived(isSecond ? state.innings[0].runs + 1 : null);
	let needed = $derived(isSecond && target ? target - innings.runs : null);
	let runRate = $derived(
		innings.overs > 0 || innings.balls > 0
			? (innings.runs / (innings.overs + innings.balls / 6)).toFixed(2)
			: '0.00'
	);
</script>

<div class="play-screen">

	<!-- ── Game panel (top on mobile · right on desktop) ── -->
	<main class="game-panel">
		<div class="game-inner">

			<div class="top-bar">
				<div class="match-info">
					<span class="badge font-mono">{innings.overs}.{innings.balls}/{state.totalOvers} ov</span>
					<span class="badge font-mono">RR {runRate}</span>
				</div>

				<div class="teams-row">
					<div class="team-chip" class:batting-chip={state.batting === 1}>
						{state.team1}
						{#if state.batting === 1}<span class="bat-icon">🏏</span>{/if}
					</div>
					<div class="vs">VS</div>
					<div class="team-chip" class:batting-chip={state.batting === 2}>
						{#if state.batting === 2}<span class="bat-icon">🏏</span>{/if}
						{state.team2}
					</div>
				</div>

				{#if isSecond && target}
					<div class="target-banner">
						Target: <strong>{target}</strong> &nbsp;·&nbsp; Need: <strong>{Math.max(0, needed ?? 0)}</strong>
					</div>
				{/if}
			</div>

			<div class="score-mini">
				<div class="mini-runs">
					{innings.runs}<span class="mini-wk">/{innings.wickets}</span>
				</div>
				<div class="mini-team">{innings.name}</div>
			</div>

			<div class="circle-section">
				<CricketCircle layout={state.circleLayout} />
			</div>

			<div class="legend">
				<span class="legend-item legend-run">● Runs</span>
				<span class="legend-item legend-wicket">● Wickets</span>
				<span class="legend-item legend-extra">● Extras</span>
			</div>

		</div>
	</main>

	<!-- ── Scorecard panel (left on desktop · bottom on mobile) ── -->
	<aside class="scorecard-panel">
		<div class="sc-label">SCORECARD</div>
		<ScoreCard {innings} totalOvers={state.totalOvers} isTarget={isSecond} {target} />
		{#if isSecond}
			<div class="innings1-mini">
				{state.innings[0].name}:
				{state.innings[0].runs}/{state.innings[0].wickets}
				({state.innings[0].overs}.{state.innings[0].balls} ov)
			</div>
		{/if}
	</aside>

</div>

<style>
	/* ── Outer shell ───────────────────────────────────────── */
	.play-screen {
		display: flex;
		flex-direction: column;   /* mobile: stacked */
		min-height: 100vh;
		width: 100%;
	}

	@media (min-width: 900px) {
		.play-screen {
			flex-direction: row-reverse; /* scorecard ends up LEFT, game RIGHT */
			height: 100vh;
			overflow: hidden;
		}
	}

	/* ── Game panel ────────────────────────────────────────── */
	.game-panel {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 16px;
		gap: 0;
	}

	.game-inner {
		width: 100%;
		max-width: 500px;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	@media (min-width: 900px) {
		.game-panel {
			flex: 1;
			height: 100vh;
			overflow-y: auto;
			justify-content: center;
			padding: 32px 24px;
		}
	}

	/* ── Scorecard panel ───────────────────────────────────── */
	.scorecard-panel {
		border-top: 1px solid var(--border);
		padding: 20px 16px;
		display: flex;
		flex-direction: column;
		gap: 12px;
		background: var(--surface);
	}

	@media (min-width: 900px) {
		.scorecard-panel {
			flex: 0 0 380px;
			height: 100vh;
			overflow-y: auto;
			border-top: none;
			border-right: 1px solid var(--border);
			padding: 28px 20px;
		}
	}

	.sc-label {
		font-family: 'JetBrains Mono', monospace;
		font-size: 11px;
		letter-spacing: 3px;
		color: var(--accent2);
	}

	.innings1-mini {
		background: var(--surface2);
		border: 1px solid var(--border);
		border-radius: 10px;
		padding: 10px 16px;
		font-size: 12px;
		color: var(--text-dim);
		text-align: center;
		font-family: 'JetBrains Mono', monospace;
	}

	/* ── Top bar ───────────────────────────────────────────── */
	.top-bar {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 14px;
		padding: 14px 16px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.match-info { display: flex; gap: 8px; }

	.badge {
		font-size: 11px;
		padding: 3px 10px;
		border-radius: 20px;
		background: var(--surface2);
		border: 1px solid var(--border);
		color: var(--text-dim);
	}

	.teams-row {
		display: flex;
		align-items: center;
		gap: 8px;
		justify-content: center;
	}

	.team-chip {
		flex: 1;
		padding: 8px 12px;
		border-radius: 8px;
		background: var(--surface2);
		border: 1px solid var(--border);
		font-size: 13px;
		font-weight: 600;
		color: var(--text-dim);
		text-align: center;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		transition: all 0.3s;
	}

	.batting-chip {
		background: rgba(99,102,241,0.15);
		border-color: var(--accent);
		color: var(--text);
	}

	.bat-icon { font-size: 14px; }

	.vs {
		font-family: 'Bebas Neue', sans-serif;
		font-size: 16px;
		color: var(--text-dim);
		flex-shrink: 0;
	}

	.target-banner {
		text-align: center;
		font-size: 13px;
		color: var(--extra);
		background: var(--extra-bg);
		border: 1px solid var(--extra-border);
		border-radius: 8px;
		padding: 6px 12px;
	}

	/* ── Score display ─────────────────────────────────────── */
	.score-mini { text-align: center; }

	.mini-runs {
		font-family: 'Bebas Neue', sans-serif;
		font-size: 72px;
		line-height: 1;
		color: var(--text);
	}

	.mini-wk {
		font-size: 48px;
		color: var(--wicket);
	}

	.mini-team {
		font-size: 12px;
		letter-spacing: 2px;
		color: var(--text-dim);
		text-transform: uppercase;
		margin-top: -4px;
	}

	/* ── Circle ────────────────────────────────────────────── */
	.circle-section {
		display: flex;
		justify-content: center;
	}

	/* ── Legend ────────────────────────────────────────────── */
	.legend {
		display: flex;
		justify-content: center;
		gap: 16px;
	}

	.legend-item { font-size: 11px; letter-spacing: 1px; }
	.legend-run    { color: var(--runs); }
	.legend-wicket { color: var(--wicket); }
	.legend-extra  { color: var(--extra); }
</style>

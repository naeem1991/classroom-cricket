<script lang="ts">
	import { game } from '$lib/store';
	import type { TeamInnings } from '$lib/store';

	let { innings1, innings2 }: { innings1: TeamInnings; innings2: TeamInnings } = $props();

	let winner = $derived(
		innings2.runs > innings1.runs ? innings2.name :
		innings2.runs === innings1.runs ? null : innings1.name
	);

	let margin = $derived(
		innings2.runs > innings1.runs ? `by ${10 - innings2.wickets} wickets` :
		innings1.runs > innings2.runs ? `by ${innings1.runs - innings2.runs} runs` : ''
	);
</script>

<div class="result-screen">
	<div class="inner">
		<div class="confetti-row">🎉 🏆 🎉</div>

		{#if winner}
			<h2 class="font-display winner-title">{winner}</h2>
			<p class="winner-sub">WINS {margin.toUpperCase()}</p>
		{:else}
			<h2 class="font-display winner-title">IT'S A TIE!</h2>
			<p class="winner-sub">What a match!</p>
		{/if}

		<div class="scorelines">
			<div class="score-row">
				<span class="r-team">{innings1.name}</span>
				<span class="r-score">{innings1.runs}/{innings1.wickets}</span>
				<span class="r-ov">({innings1.overs}.{innings1.balls} ov)</span>
			</div>
			<div class="score-row">
				<span class="r-team">{innings2.name}</span>
				<span class="r-score">{innings2.runs}/{innings2.wickets}</span>
				<span class="r-ov">({innings2.overs}.{innings2.balls} ov)</span>
			</div>
		</div>

		<div class="stats-grid">
			<div class="stat-card">
				<div class="s-label">Highest Score</div>
				<div class="s-val">{Math.max(innings1.runs, innings2.runs)}</div>
			</div>
			<div class="stat-card">
				<div class="s-label">Total Wickets</div>
				<div class="s-val">{innings1.wickets + innings2.wickets}</div>
			</div>
			<div class="stat-card">
				<div class="s-label">Total Extras</div>
				<div class="s-val">{innings1.extras + innings2.extras}</div>
			</div>
			<div class="stat-card">
				<div class="s-label">Total Balls</div>
				<div class="s-val">{innings1.events.length + innings2.events.length}</div>
			</div>
		</div>

		<button class="play-again" onclick={() => game.reset()}>
			<span class="font-display">🏏 PLAY AGAIN</span>
		</button>
	</div>
</div>

<style>
	.result-screen {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px;
		background: radial-gradient(ellipse at 50% 20%, rgba(99,102,241,0.2) 0%, transparent 60%);
	}

	.inner {
		max-width: 480px;
		width: 100%;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 20px;
	}

	.confetti-row { font-size: 40px; filter: drop-shadow(0 0 20px rgba(99,102,241,0.5)); }

	.winner-title {
		font-size: 48px;
		letter-spacing: 4px;
		margin: 0;
		background: linear-gradient(135deg, #e8eaf6, var(--accent2));
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
	}

	.winner-sub { font-size: 14px; letter-spacing: 3px; color: var(--extra); margin: -12px 0 0; }

	.scorelines {
		width: 100%;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 12px;
		overflow: hidden;
	}

	.score-row {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 14px 20px;
		justify-content: space-between;
		border-bottom: 1px solid var(--border);
	}

	.score-row:last-child { border-bottom: none; }

	.r-team { font-size: 14px; color: var(--text-dim); flex: 1; text-align: left; text-transform: uppercase; letter-spacing: 1px; }
	.r-score { font-family: 'Bebas Neue', sans-serif; font-size: 30px; color: var(--text); }
	.r-ov { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--text-dim); }

	.stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%; }

	.stat-card {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 10px;
		padding: 14px;
		text-align: center;
	}

	.s-label { font-size: 10px; letter-spacing: 1.5px; color: var(--text-dim); text-transform: uppercase; margin-bottom: 6px; }
	.s-val { font-family: 'Bebas Neue', sans-serif; font-size: 32px; color: var(--accent2); }

	.play-again {
		padding: 16px 48px;
		background: linear-gradient(135deg, var(--accent), var(--accent2));
		border: none;
		border-radius: 50px;
		color: white;
		font-size: 18px;
		letter-spacing: 3px;
		cursor: pointer;
		transition: all 0.2s;
		box-shadow: 0 6px 20px rgba(99,102,241,0.3);
	}

	.play-again:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 28px rgba(99,102,241,0.4);
	}
</style>

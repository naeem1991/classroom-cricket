<script lang="ts">
	import type { TeamInnings, Outcome, OutcomeCategory } from '$lib/store';

	let { innings, totalOvers, isTarget = false, target = null }: {
		innings: TeamInnings;
		totalOvers: number;
		isTarget?: boolean;
		target?: number | null;
	} = $props();

	let byOver = $derived(() => {
		const map: Record<number, TeamInnings['events']> = {};
		for (const e of innings.events) {
			if (!map[e.over]) map[e.over] = [];
			map[e.over].push(e);
		}
		return map;
	});

	let overs = $derived(Array.from({ length: totalOvers }, (_, i) => i));

	function getLabel(outcome: Outcome): string {
		if (outcome === 'NoBall') return 'NB';
		if (outcome === 'Wide') return 'WD';
		if (typeof outcome === 'number') return outcome === 0 ? '·' : String(outcome);
		return (outcome as string)[0];
	}

	function getBallClass(category: OutcomeCategory): string {
		if (category === 'run') return 'ball-run';
		if (category === 'wicket') return 'ball-wicket';
		return 'ball-extra';
	}

	function overRuns(events: TeamInnings['events']): number {
		return events.reduce((s, b) => {
			if (b.category === 'run') return s + (typeof b.outcome === 'number' ? b.outcome : 0);
			if (b.category === 'extra') return s + 1;
			return s;
		}, 0);
	}
</script>

<div class="scorecard">
	<div class="score-header">
		<div class="team-block">
			<div class="team-name">{innings.name}</div>
			<div class="score-big">
				<span class="runs">{innings.runs}</span>
				<span class="sep">/</span>
				<span class="wickets">{innings.wickets}</span>
			</div>
			<div class="overs-info">{innings.overs}.{innings.balls} ov · Extras: {innings.extras}</div>
		</div>

		{#if isTarget && target !== null}
			<div class="target-block">
				<div class="target-label">TARGET</div>
				<div class="target-val">{target}</div>
				<div class="target-sub">Need {Math.max(0, target - innings.runs)} more</div>
			</div>
		{/if}
	</div>

	<div class="stat-pills">
		<div class="pill pill-run">
			<span class="pill-icon">🏏</span>
			<span class="pill-val">{innings.runs - innings.extras}</span>
			<span class="pill-label">Runs</span>
		</div>
		<div class="pill pill-wicket">
			<span class="pill-icon">⚡</span>
			<span class="pill-val">{innings.wickets}</span>
			<span class="pill-label">Wkts</span>
		</div>
		<div class="pill pill-extra">
			<span class="pill-icon">✦</span>
			<span class="pill-val">{innings.extras}</span>
			<span class="pill-label">Extras</span>
		</div>
	</div>

	<div class="over-cards">
		{#each overs as ov}
			<div class="over-card">
				<div class="over-label">Ov {ov + 1}</div>
				<div class="balls-row">
					{#if byOver()[ov]}
						{#each byOver()[ov] as ball}
							<span class="ball {getBallClass(ball.category)}" title={String(ball.outcome)}>
								{getLabel(ball.outcome)}
							</span>
						{/each}
					{:else}
						<span class="ball-empty">—</span>
					{/if}
				</div>
				{#if byOver()[ov]}
					<div class="over-runs">{overRuns(byOver()[ov])} r</div>
				{/if}
			</div>
		{/each}
	</div>
</div>

<style>
	.scorecard {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 16px;
		overflow: hidden;
	}

	.score-header {
		padding: 20px;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		background: linear-gradient(135deg, rgba(99,102,241,0.1), transparent);
		border-bottom: 1px solid var(--border);
	}

	.team-name {
		font-size: 12px;
		letter-spacing: 2px;
		color: var(--text-dim);
		text-transform: uppercase;
		margin-bottom: 4px;
	}

	.score-big { display: flex; align-items: baseline; gap: 4px; }

	.runs { font-family: 'Bebas Neue', sans-serif; font-size: 52px; color: var(--text); line-height: 1; }
	.sep { font-family: 'Bebas Neue', sans-serif; font-size: 36px; color: var(--text-dim); }
	.wickets { font-family: 'Bebas Neue', sans-serif; font-size: 36px; color: var(--wicket); }

	.overs-info {
		font-size: 12px;
		color: var(--text-dim);
		margin-top: 4px;
		font-family: 'JetBrains Mono', monospace;
	}

	.target-block { text-align: right; }
	.target-label { font-size: 10px; letter-spacing: 2px; color: var(--extra); margin-bottom: 4px; }
	.target-val { font-family: 'Bebas Neue', sans-serif; font-size: 40px; color: var(--extra); line-height: 1; }
	.target-sub { font-size: 11px; color: var(--text-dim); margin-top: 2px; }

	.stat-pills {
		display: flex;
		gap: 8px;
		padding: 12px 20px;
		border-bottom: 1px solid var(--border);
	}

	.pill {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 12px;
		border-radius: 8px;
		border: 1px solid;
	}

	.pill-run { background: var(--runs-bg); border-color: var(--runs-border); }
	.pill-wicket { background: var(--wicket-bg); border-color: var(--wicket-border); }
	.pill-extra { background: var(--extra-bg); border-color: var(--extra-border); }

	.pill-icon { font-size: 14px; }
	.pill-val { font-family: 'Bebas Neue', sans-serif; font-size: 22px; line-height: 1; color: var(--text); }
	.pill-label { font-size: 10px; color: var(--text-dim); text-transform: uppercase; letter-spacing: 1px; }

	.over-cards { display: flex; flex-direction: column; }

	.over-card {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 20px;
		border-bottom: 1px solid rgba(46,51,82,0.5);
	}

	.over-card:last-child { border-bottom: none; }

	.over-label {
		font-size: 11px;
		color: var(--text-dim);
		font-family: 'JetBrains Mono', monospace;
		width: 36px;
		flex-shrink: 0;
	}

	.balls-row { display: flex; flex-wrap: wrap; gap: 4px; flex: 1; }

	.ball {
		width: 26px;
		height: 26px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 11px;
		font-weight: 700;
		font-family: 'JetBrains Mono', monospace;
		border: 1px solid;
	}

	.ball-run { background: var(--runs-bg); border-color: var(--runs-border); color: var(--runs); }
	.ball-wicket { background: var(--wicket-bg); border-color: var(--wicket-border); color: var(--wicket); }
	.ball-extra { background: var(--extra-bg); border-color: var(--extra-border); color: var(--extra); }

	.ball-empty { color: var(--text-dim); font-size: 13px; padding: 0 4px; }

	.over-runs {
		font-family: 'JetBrains Mono', monospace;
		font-size: 11px;
		color: var(--text-dim);
		flex-shrink: 0;
		min-width: 32px;
		text-align: right;
	}
</style>

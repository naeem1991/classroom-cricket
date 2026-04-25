<script lang="ts">
	import { game } from '$lib/store';
	import type { TeamInnings } from '$lib/store';

	let { innings1, team2, totalOvers }: {
		innings1: TeamInnings;
		team2: string;
		totalOvers: number;
	} = $props();
</script>

<div class="switch-screen">
	<div class="inner">
		<div class="icon">🔄</div>
		<h2 class="font-display title">INNINGS BREAK</h2>

		<div class="summary">
			<div class="team-score">
				<span class="t-name">{innings1.name}</span>
				<span class="t-score">{innings1.runs}/{innings1.wickets}</span>
				<span class="t-overs">({innings1.overs}.{innings1.balls} ov)</span>
			</div>
		</div>

		<div class="target-card">
			<div class="t-label">TARGET FOR {team2.toUpperCase()}</div>
			<div class="t-number">{innings1.runs + 1}</div>
			<div class="t-sub">in {totalOvers} overs</div>
		</div>

		<button class="start-btn" onclick={() => game.startSecondInnings()}>
			<span class="font-display">START 2ND INNINGS →</span>
		</button>
	</div>
</div>

<style>
	.switch-screen {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px;
		background: radial-gradient(ellipse at 50% 30%, rgba(245,158,11,0.1) 0%, transparent 60%);
	}

	.inner {
		max-width: 420px;
		width: 100%;
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 20px;
	}

	.icon { font-size: 52px; filter: drop-shadow(0 0 20px rgba(245,158,11,0.5)); }

	.title { font-size: 42px; letter-spacing: 4px; color: var(--text); margin: 0; }

	.summary {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 12px;
		padding: 16px 24px;
		width: 100%;
	}

	.team-score {
		display: flex;
		align-items: center;
		gap: 12px;
		justify-content: center;
	}

	.t-name { color: var(--text-dim); font-size: 14px; text-transform: uppercase; letter-spacing: 1px; }
	.t-score { font-family: 'Bebas Neue', sans-serif; font-size: 36px; color: var(--text); }
	.t-overs { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: var(--text-dim); }

	.target-card {
		background: var(--extra-bg);
		border: 1px solid var(--extra-border);
		border-radius: 16px;
		padding: 24px 40px;
	}

	.t-label { font-size: 11px; letter-spacing: 2px; color: var(--extra); margin-bottom: 8px; }
	.t-number { font-family: 'Bebas Neue', sans-serif; font-size: 72px; color: var(--extra); line-height: 1; }
	.t-sub { font-size: 13px; color: var(--text-dim); margin-top: 4px; }

	.start-btn {
		padding: 16px 40px;
		background: linear-gradient(135deg, var(--extra), #d97706);
		border: none;
		border-radius: 50px;
		color: white;
		font-size: 18px;
		letter-spacing: 2px;
		cursor: pointer;
		transition: all 0.2s;
		box-shadow: 0 6px 20px rgba(245,158,11,0.3);
	}

	.start-btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 28px rgba(245,158,11,0.4);
	}
</style>

<script lang="ts">
	import { game } from '$lib/store';

	let team1 = $state('Team Alpha');
	let team2 = $state('Team Beta');
	let overs = $state(6);
	let tossWinner = $state(1);
	let choice = $state<'bat' | 'bowl'>('bat');

	type TossPhase = 'idle' | 'flipping' | 'landed';
	let tossPhase = $state<TossPhase>('idle');
	let pendingResult = $state<1 | 2>(1);

	function handleToss() {
		if (tossPhase !== 'idle') return;
		pendingResult = Math.random() < 0.5 ? 1 : 2;
		tossPhase = 'flipping';
		setTimeout(() => {
			tossPhase = 'landed';
			tossWinner = pendingResult;
		}, 2000);
	}

	function dismissToss() {
		if (tossPhase !== 'landed') return;
		tossPhase = 'idle';
	}

	function handleStart() {
		const batting = choice === 'bat' ? tossWinner : tossWinner === 1 ? 2 : 1;
		game.startGame({ team1: team1 || 'Team 1', team2: team2 || 'Team 2', overs, batting });
	}
</script>

{#if tossPhase !== 'idle'}
<div
	class="toss-overlay"
	onclick={dismissToss}
	onkeydown={(e) => e.key === 'Escape' && dismissToss()}
	role="dialog"
	aria-modal="true"
	aria-label="Coin toss"
	tabindex="-1"
>
	<div
		class="toss-modal"
		role="presentation"
		onclick={(e) => e.stopPropagation()}
		onkeydown={(e) => e.stopPropagation()}
	>
		<p class="toss-title">COIN TOSS</p>

		<div class="coin-scene">
			<div
				class="coin"
				class:flip-win1={pendingResult === 1}
				class:flip-win2={pendingResult === 2}
			>
				<div class="coin-face coin-front">
					<span class="coin-abbr">{(team1 || 'Team 1').slice(0, 2).toUpperCase()}</span>
					<span class="coin-name">{team1 || 'Team 1'}</span>
				</div>
				<div class="coin-face coin-back">
					<span class="coin-abbr">{(team2 || 'Team 2').slice(0, 2).toUpperCase()}</span>
					<span class="coin-name">{team2 || 'Team 2'}</span>
				</div>
			</div>
		</div>

		{#if tossPhase === 'flipping'}
			<p class="flip-hint">Flipping<span class="dots">...</span></p>
		{:else}
			<div class="winner-reveal">
				<div class="winner-emoji">🎉</div>
				<div class="winner-team">
					{pendingResult === 1 ? (team1 || 'Team 1') : (team2 || 'Team 2')}
				</div>
				<p class="winner-sub">wins the toss!</p>
				<button class="continue-btn" onclick={dismissToss}>Continue →</button>
			</div>
		{/if}
	</div>
</div>
{/if}

<div class="setup-screen">
	<div class="setup-inner">
		<div class="header">
			<div class="trophy-icon">🏏</div>
			<h1 class="font-display title">PAPER CRICKET</h1>
			<p class="subtitle">The classic pen & paper game, reimagined</p>
		</div>

		<div class="form-card">
			<div class="section-label">MATCH SETUP</div>

			<div class="field-group">
				<div class="field">
					<label for="t1">Team 1 Name</label>
					<input id="t1" type="text" bind:value={team1} placeholder="Enter team name" maxlength={20} />
				</div>
				<div class="vs-divider">VS</div>
				<div class="field">
					<label for="t2">Team 2 Name</label>
					<input id="t2" type="text" bind:value={team2} placeholder="Enter team name" maxlength={20} />
				</div>
			</div>

			<div class="overs-section">
				<label>Select Overs</label>
				<div class="overs-grid">
					{#each [6, 7, 8, 9, 10] as o}
						<button
							class="over-btn"
							class:active={overs === o}
							onclick={() => overs = o}
						>
							{o}
						</button>
					{/each}
				</div>
			</div>

			<div class="toss-section">
				<div class="toss-label-row">
					<span class="toss-label">Toss Winner</span>
					<button class="toss-btn" onclick={handleToss}>🪙 Toss</button>
				</div>
				<div class="toss-toggle">
					<button class:active={tossWinner === 1} onclick={() => tossWinner = 1}>{team1 || 'Team 1'}</button>
					<button class:active={tossWinner === 2} onclick={() => tossWinner = 2}>{team2 || 'Team 2'}</button>
				</div>
				<label style="margin-top: 12px;">Choose to</label>
				<div class="toss-toggle">
					<button class:active={choice === 'bat'} onclick={() => choice = 'bat'}>🏏 Bat</button>
					<button class:active={choice === 'bowl'} onclick={() => choice = 'bowl'}>⚾ Bowl</button>
				</div>
			</div>

			<button class="start-btn" onclick={handleStart}>
				<span>START MATCH</span>
				<span>→</span>
			</button>
		</div>
	</div>
</div>

<style>
	/* ── Toss overlay ─────────────────────────────────────────── */
	.toss-overlay {
		position: fixed;
		inset: 0;
		background: rgba(8, 8, 18, 0.88);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 200;
		animation: overlay-in 0.2s ease-out;
	}

	.toss-modal {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 28px;
		padding: 44px 52px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 28px;
		min-width: 300px;
		animation: modal-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.toss-title {
		font-family: 'JetBrains Mono', monospace;
		font-size: 11px;
		letter-spacing: 4px;
		color: var(--accent2);
		margin: 0;
		text-transform: uppercase;
	}

	/* ── 3-D coin ─────────────────────────────────────────────── */
	.coin-scene {
		perspective: 600px;
		width: 148px;
		height: 148px;
	}

	.coin {
		width: 148px;
		height: 148px;
		position: relative;
		transform-style: preserve-3d;
	}

	/* win1 → front face visible (1800 = 5 × 360) */
	.coin.flip-win1 { animation: coin-flip-win1 1.8s linear forwards; }
	/* win2 → back face visible  (1980 = 5 × 360 + 180) */
	.coin.flip-win2 { animation: coin-flip-win2 1.8s linear forwards; }

	.coin-face {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 4px;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		border: 5px solid #a07628;
		box-shadow: inset 0 2px 8px rgba(255,255,255,0.2), 0 8px 24px rgba(0,0,0,0.6);
	}

	.coin-front {
		background: radial-gradient(circle at 38% 32%, #ffe878, #d4a017, #7c5a0e);
	}

	.coin-back {
		background: radial-gradient(circle at 62% 68%, #ffe878, #d4a017, #7c5a0e);
		transform: rotateY(180deg);
	}

	.coin-abbr {
		font-family: 'Bebas Neue', sans-serif;
		font-size: 42px;
		color: #fff;
		text-shadow: 0 2px 6px rgba(0,0,0,0.45);
		line-height: 1;
		letter-spacing: 2px;
	}

	.coin-name {
		font-family: 'DM Sans', sans-serif;
		font-size: 10px;
		color: rgba(255,255,255,0.72);
		text-transform: uppercase;
		letter-spacing: 1.5px;
		text-shadow: 0 1px 3px rgba(0,0,0,0.4);
	}

	/* Deceleration: same increments from 18% onward; win2 front-loads 180° */
	@keyframes coin-flip-win1 {
		0%   { transform: rotateY(0deg); }
		18%  { transform: rotateY(720deg); }
		38%  { transform: rotateY(1260deg); }
		58%  { transform: rotateY(1584deg); }
		73%  { transform: rotateY(1728deg); }
		87%  { transform: rotateY(1800deg); }
		100% { transform: rotateY(1800deg); }
	}

	@keyframes coin-flip-win2 {
		0%   { transform: rotateY(0deg); }
		18%  { transform: rotateY(900deg); }
		38%  { transform: rotateY(1440deg); }
		58%  { transform: rotateY(1764deg); }
		73%  { transform: rotateY(1908deg); }
		87%  { transform: rotateY(1980deg); }
		100% { transform: rotateY(1980deg); }
	}

	/* ── Flipping hint ────────────────────────────────────────── */
	.flip-hint {
		font-family: 'DM Sans', sans-serif;
		font-size: 15px;
		color: var(--text-dim);
		margin: 0;
		letter-spacing: 1px;
	}

	.dots { animation: dot-pulse 1.2s ease-in-out infinite; }

	/* ── Winner reveal ────────────────────────────────────────── */
	.winner-reveal {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
	}

	.winner-emoji {
		font-size: 44px;
		line-height: 1;
		animation: emoji-pop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.winner-team {
		font-family: 'Bebas Neue', sans-serif;
		font-size: 34px;
		letter-spacing: 3px;
		color: var(--accent);
		text-align: center;
		animation: slide-up 0.4s 0.12s cubic-bezier(0.34, 1.56, 0.64, 1) both;
	}

	.winner-sub {
		font-size: 12px;
		letter-spacing: 2px;
		text-transform: uppercase;
		color: var(--text-dim);
		margin: 0;
		animation: slide-up 0.4s 0.22s cubic-bezier(0.34, 1.56, 0.64, 1) both;
	}

	.continue-btn {
		margin-top: 12px;
		padding: 10px 28px;
		background: linear-gradient(135deg, var(--accent), var(--accent2));
		border: none;
		border-radius: 10px;
		color: white;
		font-family: 'Bebas Neue', sans-serif;
		font-size: 16px;
		letter-spacing: 2px;
		cursor: pointer;
		transition: all 0.2s;
		box-shadow: 0 4px 16px rgba(99,102,241,0.3);
		animation: slide-up 0.4s 0.32s cubic-bezier(0.34, 1.56, 0.64, 1) both;
	}

	.continue-btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 8px 24px rgba(99,102,241,0.45);
	}

	/* ── Shared keyframes ─────────────────────────────────────── */
	@keyframes overlay-in {
		from { opacity: 0; }
		to   { opacity: 1; }
	}

	@keyframes modal-in {
		from { opacity: 0; transform: scale(0.85) translateY(12px); }
		to   { opacity: 1; transform: scale(1) translateY(0); }
	}

	@keyframes emoji-pop {
		from { transform: scale(0) rotate(-20deg); opacity: 0; }
		to   { transform: scale(1) rotate(0deg);   opacity: 1; }
	}

	@keyframes slide-up {
		from { transform: translateY(16px); opacity: 0; }
		to   { transform: translateY(0);    opacity: 1; }
	}

	@keyframes dot-pulse {
		0%, 100% { opacity: 0.25; }
		50%       { opacity: 1; }
	}

	/* ── Setup screen (unchanged) ─────────────────────────────── */
	.setup-screen {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px;
		background: radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.15) 0%, transparent 60%);
	}

	.setup-inner { width: 100%; max-width: 520px; }

	.header { text-align: center; margin-bottom: 32px; }

	.trophy-icon {
		font-size: 48px;
		margin-bottom: 8px;
		filter: drop-shadow(0 0 20px rgba(99,102,241,0.6));
	}

	.title {
		font-size: 52px;
		letter-spacing: 4px;
		margin: 0;
		background: linear-gradient(135deg, #e8eaf6, #6366f1);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
	}

	.subtitle { color: var(--text-dim); margin: 8px 0 0; font-size: 14px; letter-spacing: 1px; }

	.form-card {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 20px;
		padding: 32px;
	}

	.section-label {
		font-family: 'JetBrains Mono', monospace;
		font-size: 11px;
		letter-spacing: 3px;
		color: var(--accent2);
		margin-bottom: 24px;
	}

	.field-group { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; }
	.field { flex: 1; }

	.vs-divider {
		font-family: 'Bebas Neue', sans-serif;
		font-size: 20px;
		color: var(--accent);
		padding-top: 20px;
		flex-shrink: 0;
	}

	label {
		display: block;
		font-size: 11px;
		letter-spacing: 1.5px;
		color: var(--text-dim);
		text-transform: uppercase;
		margin-bottom: 8px;
	}

	input {
		width: 100%;
		background: var(--surface2);
		border: 1px solid var(--border);
		border-radius: 10px;
		color: var(--text);
		font-family: 'DM Sans', sans-serif;
		font-size: 15px;
		padding: 10px 14px;
		outline: none;
		transition: border-color 0.2s;
	}

	input:focus { border-color: var(--accent); }

	.overs-section { margin-bottom: 24px; }
	.overs-grid { display: flex; gap: 8px; }

	.over-btn {
		flex: 1;
		padding: 12px;
		background: var(--surface2);
		border: 1px solid var(--border);
		border-radius: 10px;
		color: var(--text-dim);
		font-family: 'Bebas Neue', sans-serif;
		font-size: 22px;
		cursor: pointer;
		transition: all 0.2s;
	}

	.over-btn.active {
		background: var(--accent);
		border-color: var(--accent);
		color: white;
		box-shadow: 0 0 16px rgba(99,102,241,0.4);
	}

	.toss-section { margin-bottom: 28px; }

	.toss-label-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }

	.toss-label {
		font-size: 11px;
		letter-spacing: 1.5px;
		color: var(--text-dim);
		text-transform: uppercase;
	}

	.toss-btn {
		padding: 4px 12px;
		background: var(--surface2);
		border: 1px solid var(--border);
		border-radius: 8px;
		color: var(--text);
		font-family: 'DM Sans', sans-serif;
		font-size: 13px;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s;
	}

	.toss-btn:hover { border-color: var(--accent); color: var(--accent); }

	.toss-toggle {
		display: flex;
		background: var(--surface2);
		border: 1px solid var(--border);
		border-radius: 10px;
		overflow: hidden;
		margin-bottom: 4px;
	}

	.toss-toggle button {
		flex: 1;
		padding: 11px 16px;
		background: transparent;
		border: none;
		color: var(--text-dim);
		font-family: 'DM Sans', sans-serif;
		font-size: 14px;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.toss-toggle button.active { background: var(--accent); color: white; }

	.start-btn {
		width: 100%;
		padding: 16px;
		background: linear-gradient(135deg, var(--accent), var(--accent2));
		border: none;
		border-radius: 12px;
		color: white;
		font-family: 'Bebas Neue', sans-serif;
		font-size: 20px;
		letter-spacing: 3px;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		transition: all 0.2s;
		box-shadow: 0 8px 24px rgba(99,102,241,0.3);
	}

	.start-btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 12px 32px rgba(99,102,241,0.4);
	}
</style>

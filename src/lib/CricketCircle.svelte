<script lang="ts">
	import { game, type Outcome, type OutcomeCategory, type SectionDef } from '$lib/store';

	let { layout }: { layout: SectionDef[] } = $props();

	const SIZE    = 300;
	const CX      = SIZE / 2;
	const CY      = SIZE / 2;
	const R       = 130;
	const INNER_R = 30;

	// ── Geometry ──────────────────────────────────────────────
	function polarToXY(angle: number, r: number) {
		return { x: CX + r * Math.cos(angle), y: CY + r * Math.sin(angle) };
	}

	function buildPath(startAngle: number, endAngle: number): string {
		const s1 = polarToXY(startAngle, R);
		const e1 = polarToXY(endAngle, R);
		const s2 = polarToXY(endAngle, INNER_R);
		const e2 = polarToXY(startAngle, INNER_R);
		const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
		return `M ${s1.x} ${s1.y} A ${R} ${R} 0 ${largeArc} 1 ${e1.x} ${e1.y} L ${s2.x} ${s2.y} A ${INNER_R} ${INNER_R} 0 ${largeArc} 0 ${e2.x} ${e2.y} Z`;
	}

	// All 12 sections get equal arc (30° each)
	let slices = $derived(() => {
		const n     = layout.length;
		const sweep = (2 * Math.PI) / n;
		let angle   = -Math.PI / 2;
		return layout.map(sec => {
			const mid   = angle + sweep / 2;
			const textR = (R + INNER_R) / 2;
			const path  = buildPath(angle, angle + sweep);
			const midX  = CX + textR * Math.cos(mid);
			const midY  = CY + textR * Math.sin(mid);
			angle += sweep;
			return { path, midX, midY, label: sec.label, cat: sec.category };
		});
	});

	// ── Phase state machine ────────────────────────────────────
	// idle  → spinning (5s WAAPI) → placing (gray, click to select)
	//       → revealing (section lit, badge shown) → idle
	type Phase = 'idle' | 'spinning' | 'placing' | 'revealing';
	let phase       = $state<Phase>('idle');
	let selectedIdx = $state<number | null>(null);
	let revealedSec = $state<SectionDef | null>(null);

	// Accumulated CSS rotation — circle never resets between balls
	let totalDeg = $state(0);

	let containerEl: HTMLDivElement;

	function handlePlacePen() {
		if (phase !== 'idle') return;

		const prevDeg = totalDeg;
		// 4-6 full rotations + random final angle
		totalDeg = prevDeg + (Math.floor(Math.random() * 3) + 4) * 360 + Math.random() * 360;

		phase = 'spinning';
		game.startSpin();

		// Use Web Animations API so the endpoint can be dynamic
		requestAnimationFrame(() => {
			containerEl.getAnimations().forEach(a => a.cancel());
			containerEl.animate(
				[
					{ transform: `rotate(${prevDeg}deg)` },
					{ transform: `rotate(${totalDeg}deg)` }
				],
				{ duration: 5000, easing: 'cubic-bezier(0.15, 0, 0.05, 1)', fill: 'forwards' }
			);
		});

		setTimeout(() => { phase = 'placing'; }, 5000);
	}

	// SVG path onclick — browser hit-tests against the CSS-rotated element
	// so the index already corresponds to the visually clicked section.
	function handleSectionClick(idx: number) {
		if (phase !== 'placing') return;

		selectedIdx = idx;
		revealedSec = layout[idx];
		phase       = 'revealing';

		// Let reveal animation play, then commit outcome to store
		setTimeout(() => {
			game.applyOutcome(revealedSec!.outcome, revealedSec!.category);

			// Reset local UI state; keep containerEl rotation via WAAPI fill:forwards
			setTimeout(() => {
				phase       = 'idle';
				selectedIdx = null;
				revealedSec = null;
			}, 500);
		}, 1500);
	}

	// ── Phase-aware fill / stroke / text helpers ───────────────
	function getFill(cat: OutcomeCategory): string {
		if (phase === 'spinning' || phase === 'placing') return '#191c30';
		if (phase === 'revealing') {
			if (cat === 'run')    return 'rgba(34,197,94,0.18)';
			if (cat === 'wicket') return 'rgba(239,68,68,0.18)';
			return 'rgba(245,158,11,0.18)';
		}
		// idle: normal colours
		if (cat === 'run')    return 'rgba(34,197,94,0.18)';
		if (cat === 'wicket') return 'rgba(239,68,68,0.18)';
		return 'rgba(245,158,11,0.18)';
	}

	function getStroke(cat: OutcomeCategory): string {
		if (phase === 'spinning' || phase === 'placing') return '#2a2e50';
		if (cat === 'run')    return 'rgba(34,197,94,0.5)';
		if (cat === 'wicket') return 'rgba(239,68,68,0.5)';
		return 'rgba(245,158,11,0.5)';
	}

	function getTextFill(cat: OutcomeCategory): string {
		if (cat === 'run')    return '#22c55e';
		if (cat === 'wicket') return '#ef4444';
		return '#f59e0b';
	}

	function outcomeColor(o: Outcome): string {
		if (['Bold','LBW','Catch','RunOut'].includes(o as string)) return '#ef4444';
		if (['NoBall','Wide'].includes(o as string))               return '#f59e0b';
		return '#22c55e';
	}

	function outcomeLabel(o: Outcome): string {
		if (o === 'NoBall') return 'No Ball!';
		if (o === 'Wide')   return 'Wide!';
		if (typeof o === 'number') return o === 0 ? 'Dot Ball' : `${o} Runs!`;
		return `${o}!`;
	}

	const showLabels = $derived(phase === 'idle' || phase === 'revealing');
</script>

<div class="circle-wrapper">

	<!-- Circle ─────────────────────────────────────────────── -->
	<div
		class="circle-container"
		class:phase-spinning={phase === 'spinning'}
		class:phase-placing={phase === 'placing'}
		class:phase-revealing={phase === 'revealing'}
		bind:this={containerEl}
	>
		<svg width={SIZE} height={SIZE} viewBox="0 0 {SIZE} {SIZE}">
			{#each slices() as slice, i}
				<path
					d={slice.path}
					fill={getFill(slice.cat)}
					stroke={getStroke(slice.cat)}
					stroke-width="1.5"
					style={phase === 'placing' ? 'cursor:crosshair' : 'pointer-events:none'}
					role="button"
					tabindex="-1"
					onclick={() => handleSectionClick(i)}
					onkeydown={(e) => e.key === 'Enter' && handleSectionClick(i)}
				/>
				{#if showLabels}
					<text
						x={slice.midX}
						y={slice.midY}
						text-anchor="middle"
						dominant-baseline="middle"
						fill={getTextFill(slice.cat)}
						font-size={slice.label.length > 3 ? '8' : '11'}
						font-family="'Bebas Neue', sans-serif"
						font-weight="bold"
						opacity={phase === 'revealing' && i !== selectedIdx ? '0.25' : '1'}
						pointer-events="none"
					>{slice.label}</text>
				{/if}
			{/each}

			<!-- Pen-point marker on the selected section -->
			{#if phase === 'revealing' && selectedIdx !== null}
				<g class="pen-marker" pointer-events="none">
					<circle
						cx={slices()[selectedIdx].midX}
						cy={slices()[selectedIdx].midY}
						r="8" fill="white" stroke="#6366f1" stroke-width="2.5"
					/>
					<text
						x={slices()[selectedIdx].midX}
						y={slices()[selectedIdx].midY}
						text-anchor="middle" dominant-baseline="middle"
						font-size="10" fill="#6366f1"
					>✏</text>
				</g>
			{/if}

			<!-- Centre hub -->
			<circle
				cx={CX} cy={CY} r={INNER_R}
				fill={phase === 'placing' ? '#191c30' : '#1a1d27'}
				stroke={phase === 'spinning' ? '#818cf8' : '#2e3352'}
				stroke-width="2"
				pointer-events="none"
			/>
			{#if showLabels}
				<text
					x={CX} y={CY} text-anchor="middle" dominant-baseline="middle"
					fill="#6366f1" font-size="18" font-family="'Bebas Neue', sans-serif"
					pointer-events="none"
				>✦</text>
			{/if}
		</svg>
	</div>

	<!-- Outcome badge (shown immediately on reveal, locally) ── -->
	{#if phase === 'revealing' && revealedSec}
		{@const col = outcomeColor(revealedSec.outcome)}
		<div
			class="outcome-badge"
			style="color:{col}; border-color:{col}40; background:{col}18;"
		>
			{outcomeLabel(revealedSec.outcome)}
		</div>
	{/if}

	<!-- Hint ─────────────────────────────────────────────────── -->
	<p class="hint">
		{#if phase === 'idle'}
			Blindfolded player places pen on the circle
		{:else if phase === 'spinning'}
			Paper is spinning — watch the circle!
		{:else if phase === 'placing'}
			Tap a section to place the pen
		{:else}
			&nbsp;
		{/if}
	</p>

	<!-- Action button ─────────────────────────────────────────── -->
	{#if phase === 'idle'}
		<button class="spin-btn" onclick={handlePlacePen}>
			🎯 Place Pen
		</button>
	{:else if phase === 'spinning'}
		<button class="spin-btn spinning" disabled>
			Spinning...
		</button>
	{/if}

</div>

<style>
	.circle-wrapper {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
	}

	/* ── Container ──────────────────────────────────────────── */
	.circle-container {
		position: relative;
		border-radius: 50%;
		border: 2px solid var(--border);
		background: var(--surface);
		box-shadow: 0 0 40px rgba(99,102,241,0.1);
		overflow: hidden;
		transition: border-color 0.4s, box-shadow 0.4s;
	}

	.circle-container.phase-spinning {
		border-color: var(--accent);
		box-shadow: 0 0 40px rgba(99,102,241,0.45), 0 0 80px rgba(99,102,241,0.1);
	}

	.circle-container.phase-placing {
		border-color: #f59e0b;
		animation: placing-pulse 1.4s ease-in-out infinite;
		cursor: crosshair;
	}

	.circle-container.phase-revealing {
		border-color: var(--accent);
		box-shadow: 0 0 40px rgba(99,102,241,0.3);
	}

	/* ── Pen marker animation ───────────────────────────────── */
	.pen-marker {
		animation: marker-pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both;
	}

	/* ── Outcome badge ──────────────────────────────────────── */
	.outcome-badge {
		font-family: 'Bebas Neue', sans-serif;
		font-size: 28px;
		letter-spacing: 2px;
		padding: 8px 24px;
		border-radius: 50px;
		border: 1px solid;
		animation: bounce-in 0.4s ease-out both;
	}

	/* ── Hint ───────────────────────────────────────────────── */
	.hint {
		font-size: 12px;
		color: var(--text-dim);
		text-align: center;
		letter-spacing: 0.5px;
		margin: 0;
		min-height: 1.4em;
		transition: opacity 0.2s;
	}

	/* ── Spin button ────────────────────────────────────────── */
	.spin-btn {
		width: 200px;
		padding: 14px 28px;
		background: linear-gradient(135deg, var(--accent), var(--accent2));
		border: none;
		border-radius: 50px;
		color: white;
		font-family: 'Bebas Neue', sans-serif;
		font-size: 18px;
		letter-spacing: 2px;
		cursor: pointer;
		transition: all 0.2s;
		box-shadow: 0 6px 20px rgba(99,102,241,0.3);
	}

	.spin-btn:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow: 0 10px 28px rgba(99,102,241,0.4);
	}

	.spin-btn.spinning {
		background: var(--surface2);
		cursor: not-allowed;
		box-shadow: none;
		opacity: 0.7;
	}

	/* ── Keyframes ──────────────────────────────────────────── */
	@keyframes placing-pulse {
		0%, 100% { box-shadow: 0 0 18px rgba(245,158,11,0.2); border-color: #f59e0b; }
		50%       { box-shadow: 0 0 48px rgba(245,158,11,0.55), 0 0 90px rgba(245,158,11,0.12); border-color: #fbbf24; }
	}

	@keyframes marker-pop {
		from { transform: scale(0) rotate(-30deg); opacity: 0; }
		to   { transform: scale(1) rotate(0deg);   opacity: 1; }
	}

	@keyframes bounce-in {
		from { transform: translateY(10px) scale(0.9); opacity: 0; }
		to   { transform: translateY(0)    scale(1);   opacity: 1; }
	}
</style>

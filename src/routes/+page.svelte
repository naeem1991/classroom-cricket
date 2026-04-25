<script lang="ts">
	import '../app.css';
	import { fade } from 'svelte/transition';
	import { game } from '$lib/store';
	import Setup from '$lib/Setup.svelte';
	import PlayScreen from '$lib/PlayScreen.svelte';
	import InningsSwitch from '$lib/InningsSwitch.svelte';
	import ResultScreen from '$lib/ResultScreen.svelte';
</script>

<svelte:head>
	<title>Paper Cricket</title>
	<link rel="preconnect" href="https://fonts.googleapis.com">
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous">
</svelte:head>

{#key $game.phase}
	<div in:fade={{ duration: 280 }}>
		{#if $game.phase === 'setup'}
			<Setup />
		{:else if $game.phase === 'playing'}
			<PlayScreen state={$game} />
		{:else if $game.phase === 'switching'}
			<InningsSwitch
				innings1={$game.innings[0]}
				team2={$game.team2}
				totalOvers={$game.totalOvers}
			/>
		{:else if $game.phase === 'result'}
			<ResultScreen innings1={$game.innings[0]} innings2={$game.innings[1]} />
		{/if}
	</div>
{/key}

<script lang="ts">
	import { page } from '$app/state';
	import { L } from '#lib/settings.svelte.ts';
</script>

<div class="w empty">
	<h1>{page.status === 404 ? L().errors.notFound : L().errors.generic}</h1>
	<p>{page.error?.message}</p>
	<a class="btn p" href="/">{L().nav.toTournaments}</a>
</div>

<script lang="ts">
	import { page } from '$app/state';
</script>

<div class="w empty">
	<h1>{page.status === 404 ? 'Das gibt es hier nicht' : 'Das hat nicht geklappt'}</h1>
	<p>{page.error?.message}</p>
	<a class="btn p" href="/">Zu den Turnieren</a>
</div>

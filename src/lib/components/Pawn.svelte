<script lang="ts">
	let { color }: { color: string } = $props();
</script>

<svg viewBox="0 0 80 104" aria-hidden="true">
	<path d="M40 4a21 21 0 0 1 13 37c1 20 8 33 17 43 5 6 4 16-4 16H14c-8 0-9-10-4-16 9-10 16-23 17-43A21 21 0 0 1 40 4z" fill={color} stroke="#21143a" stroke-width="4" />
	<path d="M53 41c1 20 8 33 17 43 4 5 4 13-2 15-14-9-24-33-24-55 4 0 7-1 9-3z" fill="#0003" />
	<circle cx="33" cy="19" r="5" fill="#fff9" />
</svg>

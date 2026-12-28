<script lang="ts">
	let { label, confirm, onconfirm }: { label: string; confirm: string; onconfirm: () => void } = $props();
	let armed = $state(false);
	function click() {
		if (armed) onconfirm();
		armed = !armed;
		if (armed) setTimeout(() => (armed = false), 4000);
	}
</script>

<button type="button" onclick={click}>{armed ? confirm : label}</button>

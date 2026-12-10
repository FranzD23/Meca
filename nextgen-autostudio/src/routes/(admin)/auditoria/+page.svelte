<script lang="ts">
	import { ShieldCheck, ShieldAlert, FileSearch } from 'lucide-svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>Audit Log Inalterable — AutoStudio</title>
</svelte:head>

<div class="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<span class="text-[11px] font-bold uppercase tracking-wider text-amber-400">Capa 3 • Trazabilidad Inalterable</span>
			<h1 class="text-2xl font-extrabold text-white flex items-center gap-2">
				<FileSearch class="h-6 w-6 text-amber-400" /> Audit Log Criptográfico
			</h1>
			<p class="text-xs text-slate-400 mt-1">
				Registra cambios de precios, aprobaciones, eliminaciones, accesos y creadores con encadenamiento SHA-256.
			</p>
		</div>

		<div class="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold {data.chainValid ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' : 'border-rose-500/40 bg-rose-500/15 text-rose-300'}">
			{#if data.chainValid}
				<ShieldCheck class="h-4 w-4" /> Integridad SHA-256 Verificada ({data.logs.length} bloques)
			{:else}
				<ShieldAlert class="h-4 w-4" /> Alerta de Manipulación en Cadena
			{/if}
		</div>
	</div>

	<div class="space-y-2.5">
		{#each data.logs as log}
			<div class="rounded-xl border border-slate-800 bg-slate-900/75 p-4 text-xs space-y-1.5">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<div class="flex items-center gap-2">
						<span class="rounded bg-cyan-500/15 px-2 py-0.5 font-bold text-cyan-300">{log.action}</span>
						<span class="rounded bg-slate-800 px-2 py-0.5 text-slate-300">{log.actor_role}</span>
						<span class="text-slate-400">{log.entity_type} ({log.entity_id})</span>
					</div>
					<span class="text-[11px] text-slate-500">{log.created_at}</span>
				</div>
				{#if log.new_values_json}
					<p class="font-mono text-[11px] text-slate-300 bg-slate-950 rounded px-2.5 py-1.5 overflow-x-auto">
						{log.new_values_json}
					</p>
				{/if}
				<p class="font-mono text-[10px] text-slate-500">
					prev: {log.prev_entry_hash.slice(0, 16)}... → hash: {log.entry_hash.slice(0, 24)}...
				</p>
			</div>
		{/each}
	</div>
</div>

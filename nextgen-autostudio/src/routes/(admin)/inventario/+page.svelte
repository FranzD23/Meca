<script lang="ts">
	import { enhance } from '$app/forms';
	import { Package, AlertTriangle, Plus } from 'lucide-svelte';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Inventario & Alertas de Reorden — AutoStudio</title>
</svelte:head>

<div class="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
	<div>
		<span class="text-[11px] font-bold uppercase tracking-wider text-amber-400">Capa 3 • Gestión de Stock</span>
		<h1 class="text-2xl font-extrabold text-white flex items-center gap-2">
			<Package class="h-6 w-6 text-amber-400" /> Inventario y Deducción Automática
		</h1>
		<p class="text-xs text-slate-400 mt-1">
			El stock se descuenta automáticamente cuando un cliente aprueba un repuesto en su portal o orden de trabajo.
		</p>
	</div>

	{#if data.alerts.length > 0}
		<div class="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 space-y-1.5">
			<p class="text-xs font-bold text-rose-300 flex items-center gap-1.5">
				<AlertTriangle class="h-4 w-4" /> Alertas de Reordenamiento Activas ({data.alerts.length})
			</p>
			<div class="flex flex-wrap gap-2">
				{#each data.alerts as al}
					<span class="rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs text-rose-200">
						{al.sku}: {al.name} (Stock: {al.stock_qty} / Mín: {al.min_reorder_qty})
					</span>
				{/each}
			</div>
		</div>
	{/if}

	{#if form?.restocked}
		<div class="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs text-emerald-200">
			Reposición registrada para <strong>{form.restocked}</strong> (nuevo stock: {form.nextQty} uds).
		</div>
	{/if}

	<div class="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/80">
		<table class="w-full text-left text-xs">
			<thead class="border-b border-slate-800 bg-slate-950/70 text-[11px] uppercase text-slate-400">
				<tr>
					<th class="px-4 py-3">SKU</th>
					<th class="px-4 py-3">Repuesto</th>
					<th class="px-4 py-3">Ubicación</th>
					<th class="px-4 py-3">Stock</th>
					<th class="px-4 py-3">Costo</th>
					<th class="px-4 py-3">PVP</th>
					{#if !data.isReadOnly}
						<th class="px-4 py-3 text-right">Acción</th>
					{/if}
				</tr>
			</thead>
			<tbody class="divide-y divide-slate-800">
				{#each data.items as item}
					{@const low = item.stock_qty <= item.min_reorder_qty}
					<tr class="hover:bg-slate-800/30">
						<td class="px-4 py-3 font-mono text-cyan-300">{item.sku}</td>
						<td class="px-4 py-3">
							<p class="font-semibold text-white">{item.name}</p>
							<span class="text-[10px] text-slate-400">{item.category}</span>
						</td>
						<td class="px-4 py-3 text-slate-300">{item.location}</td>
						<td class="px-4 py-3">
							<span class="rounded px-2 py-0.5 font-bold {low ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}">
								{item.stock_qty} uds
							</span>
						</td>
						<td class="px-4 py-3 text-slate-400">${item.unit_cost.toFixed(2)}</td>
						<td class="px-4 py-3 font-bold text-white">${item.unit_price.toFixed(2)}</td>
						{#if !data.isReadOnly}
							<td class="px-4 py-3 text-right">
								<form method="POST" action="?/restock" use:enhance class="inline-flex">
									<input type="hidden" name="id" value={item.id} />
									<input type="hidden" name="addQty" value="5" />
									<button type="submit" class="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 px-2.5 py-1 text-[11px] font-bold text-slate-200 transition cursor-pointer">
										<Plus class="h-3 w-3" /> +5 uds
									</button>
								</form>
							</td>
						{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

<script lang="ts">
	import { enhance } from '$app/forms';
	import { LayoutDashboard, Clock, DollarSign, AlertTriangle, Users, ArrowRight } from 'lucide-svelte';

	let { data } = $props();

	const columns = [
		{ key: 'RECEPCION', title: 'Recepción', accent: 'border-slate-600 text-slate-200' },
		{ key: 'DIAGNOSTICO', title: 'Diagnóstico', accent: 'border-amber-500/50 text-amber-300' },
		{ key: 'EN_REPARACION', title: 'En Reparación', accent: 'border-cyan-500/50 text-cyan-300' },
		{ key: 'LISTO_ENTREGA', title: 'Listo para Entrega', accent: 'border-emerald-500/50 text-emerald-300' }
	];
</script>

<svelte:head>
	<title>Kanban & KPIs Admin — NextGen AutoStudio</title>
</svelte:head>

<div class="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<span class="text-[11px] font-bold uppercase tracking-wider text-amber-400">Capa 3 • Panel de Administración Central</span>
			<h1 class="text-2xl font-extrabold text-white flex items-center gap-2">
				<LayoutDashboard class="h-6 w-6 text-amber-400" /> Tablero Kanban en Tiempo Real
			</h1>
		</div>
		{#if data.isReadOnly}
			<span class="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-200">
				Modo Solo Lectura ({data.userRole})
			</span>
		{/if}
	</div>

	<!-- KPIs -->
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		<div class="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
			<p class="text-xs text-slate-400">Órdenes Activas</p>
			<p class="mt-1 text-2xl font-black text-white">{data.kpis.totalOrders}</p>
		</div>
		<div class="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
			<p class="text-xs text-slate-400 flex items-center gap-1"><DollarSign class="h-3.5 w-3.5 text-emerald-400" /> Ingresos Aprobados</p>
			<p class="mt-1 text-2xl font-black text-emerald-400">${data.kpis.totalApprovedRevenue.toFixed(2)}</p>
		</div>
		<div class="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
			<p class="text-xs text-slate-400 flex items-center gap-1"><Clock class="h-3.5 w-3.5 text-cyan-400" /> Permanencia Promedio</p>
			<p class="mt-1 text-2xl font-black text-cyan-300">{data.kpis.avgStayHours} h</p>
		</div>
		<div class="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
			<p class="text-xs text-slate-400 flex items-center gap-1"><AlertTriangle class="h-3.5 w-3.5 text-rose-400" /> Alertas Stock Crítico</p>
			<p class="mt-1 text-2xl font-black {data.kpis.lowStockCount > 0 ? 'text-rose-400' : 'text-emerald-400'}">{data.kpis.lowStockCount}</p>
		</div>
	</div>

	<!-- Kanban -->
	<div class="grid gap-4 lg:grid-cols-4">
		{#each columns as col, colIdx}
			{@const colOrders = data.orders.filter((o) => o.status === col.key)}
			<div class="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 flex flex-col gap-3">
				<div class="flex items-center justify-between border-b pb-2 {col.accent}">
					<h2 class="text-xs font-extrabold uppercase tracking-wider">{col.title}</h2>
					<span class="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-white">{colOrders.length}</span>
				</div>

				<div class="space-y-3">
					{#each colOrders as order}
						<div class="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
							<div class="flex items-center justify-between">
								<span class="text-xs font-bold text-white">{order.order_number}</span>
								<span class="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">{order.plate}</span>
							</div>
							<p class="text-xs font-medium text-slate-200">{order.brand} {order.model}</p>
							<p class="text-[11px] text-slate-400">Cliente: {order.customer_name}</p>
							<div class="flex items-center justify-between text-[11px] text-slate-400 pt-1">
								<span>Estancia: <strong class="text-slate-200">{order.stayHours}h</strong></span>
								<span class="text-emerald-400 font-bold">${Number(order.approved_total).toFixed(0)}</span>
							</div>

							{#if !data.isReadOnly && colIdx < columns.length - 1}
								<form method="POST" action="?/moveKanban" use:enhance>
									<input type="hidden" name="workOrderId" value={order.id} />
									<input type="hidden" name="status" value={columns[colIdx + 1].key} />
									<button
										type="submit"
										class="mt-1 w-full inline-flex items-center justify-center gap-1 rounded-lg bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition cursor-pointer"
									>
										Avanzar a {columns[colIdx + 1].title} <ArrowRight class="h-3 w-3" />
									</button>
								</form>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>

	<!-- Productividad de Técnicos -->
	<div class="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
		<h2 class="text-sm font-bold text-white flex items-center gap-2 mb-3">
			<Users class="h-4 w-4 text-cyan-400" /> Productividad por Técnico
		</h2>
		<div class="grid gap-3 sm:grid-cols-2">
			{#each data.productivity as tech}
				<div class="rounded-xl border border-slate-800 bg-slate-950 p-3.5 flex items-center justify-between text-xs">
					<div>
						<p class="font-bold text-white">{tech.full_name}</p>
						<p class="text-slate-400">{tech.orders_count} orden(es) asignada(s)</p>
					</div>
					<span class="rounded-lg bg-cyan-500/15 px-3 py-1 font-mono font-bold text-cyan-300">
						{Math.round(tech.total_seconds / 60)} min fichados
					</span>
				</div>
			{/each}
		</div>
	</div>
</div>

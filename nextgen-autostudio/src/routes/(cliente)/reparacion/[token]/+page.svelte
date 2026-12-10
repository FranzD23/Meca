<script lang="ts">
	import { enhance } from '$app/forms';
	import {
		CheckCircle2,
		XCircle,
		Clock,
		FileDown,
		AlertTriangle,
		Car,
		Wrench,
		ShieldCheck,
		SlidersHorizontal,
		History
	} from 'lucide-svelte';

	let { data, form } = $props();

	const stages = [
		{ key: 'RECEPCION', label: 'Recepción' },
		{ key: 'DIAGNOSTICO', label: 'Diagnóstico' },
		{ key: 'EN_REPARACION', label: 'En Reparación' },
		{ key: 'LISTO_ENTREGA', label: 'Listo para Entrega' }
	];

	let activeStageIdx = $derived(stages.findIndex((s) => s.key === data.order.status));
	let compareSlider = $state(50);

	let pairedComparison = $derived.by(() => {
		const oldEv = data.evidences.find((e) => e.evidence_type === 'PIEZA_VIEJA');
		const newEv = data.evidences.find((e) => e.evidence_type === 'REPUESTO_NUEVO');
		return oldEv && newEv ? { oldEv, newEv } : null;
	});

	let approvedTotal = $derived(
		data.items
			.filter((i) => i.approval_status === 'APROBADO')
			.reduce((sum, i) => sum + i.quantity * i.unit_price, 0)
	);
	let pendingTotal = $derived(
		data.items
			.filter((i) => i.approval_status === 'PENDIENTE')
			.reduce((sum, i) => sum + i.quantity * i.unit_price, 0)
	);
</script>

<svelte:head>
	<title>Seguimiento {data.order.order_number} — Portal Cliente AutoStudio</title>
</svelte:head>

<div class="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
	<!-- Cabecera del Vehículo y Token -->
	<div class="rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-5 sm:p-6 shadow-xl">
		<div class="flex flex-wrap items-start justify-between gap-4">
			<div>
				<div class="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
					<ShieldCheck class="h-3.5 w-3.5" /> Acceso Seguro Tokenizado (Sin Contraseña)
				</div>
				<h1 class="mt-2 text-2xl font-extrabold text-white flex items-center gap-2">
					<Car class="h-6 w-6 text-cyan-400" />
					{data.order.brand} {data.order.model} ({data.order.year})
				</h1>
				<p class="mt-1 text-xs text-slate-400">
					Orden <strong class="text-slate-200">{data.order.order_number}</strong> • Placa <strong class="text-cyan-300">{data.order.plate}</strong> • {Number(data.order.mileage).toLocaleString()} km • Técnico: {data.order.mechanic_name || 'Por asignar'}
				</p>
			</div>
			<div class="text-right">
				<p class="text-[11px] uppercase tracking-wider text-slate-400">Presupuesto Aprobado</p>
				<p class="text-2xl font-black text-emerald-400">${approvedTotal.toFixed(2)}</p>
				{#if pendingTotal > 0}
					<p class="text-xs text-amber-300">+ ${pendingTotal.toFixed(2)} pendiente de tu decisión</p>
				{/if}
			</div>
		</div>

		<!-- Alerta preventiva por kilometraje -->
		{#if data.preventiveAlert}
			<div class="mt-4 flex items-center gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
				<AlertTriangle class="h-4 w-4 text-amber-400 shrink-0" />
				<div>
					<strong class="font-semibold">Alerta Preventiva por Kilometraje:</strong> {data.preventiveAlert.message}
				</div>
			</div>
		{/if}
	</div>

	<!-- Live Status Tracker -->
	<div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
		<h2 class="text-sm font-bold uppercase tracking-wider text-slate-300 mb-4">Estado en Vivo de Reparación</h2>
		<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
			{#each stages as stage, idx}
				{@const completed = idx < activeStageIdx}
				{@const current = idx === activeStageIdx}
				<div
					class="rounded-xl border p-3.5 transition {current
						? 'border-cyan-400 bg-cyan-500/15 shadow-lg shadow-cyan-500/10'
						: completed
							? 'border-emerald-500/40 bg-emerald-500/10'
							: 'border-slate-800 bg-slate-950/60 opacity-60'}"
				>
					<div class="flex items-center justify-between">
						<span class="text-[11px] font-bold {current ? 'text-cyan-300' : completed ? 'text-emerald-300' : 'text-slate-500'}">
							PASO {idx + 1}
						</span>
						{#if completed}
							<CheckCircle2 class="h-4 w-4 text-emerald-400" />
						{:else if current}
							<Clock class="h-4 w-4 text-cyan-400 animate-pulse" />
						{/if}
					</div>
					<p class="mt-1.5 text-sm font-bold text-white">{stage.label}</p>
				</div>
			{/each}
		</div>
	</div>

	{#if form?.success}
		<div class="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200">
			Decisión registrada: el ítem quedó marcado como <strong>{form.decision}</strong> y sincronizado con el taller.
		</div>
	{/if}

	<!-- Presupuesto Desglosado: Aprobación / Rechazo en 1-clic -->
	<div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
		<div class="flex items-center justify-between mb-4">
			<div>
				<h2 class="text-base font-bold text-white flex items-center gap-2">
					<Wrench class="h-4 w-4 text-cyan-400" /> Presupuesto Desglosado (Aprobación en 1-Clic)
				</h2>
				<p class="text-xs text-slate-400">Aprueba o rechaza cada repuesto y mano de obra de forma individual.</p>
			</div>
		</div>

		<div class="space-y-3">
			{#each data.items as item}
				<div class="rounded-xl border border-slate-800 bg-slate-950/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
					<div class="space-y-1">
						<div class="flex flex-wrap items-center gap-2">
							<span
								class="rounded px-2 py-0.5 text-[10px] font-bold {item.item_type === 'REPUESTO'
									? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
									: 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'}"
							>
								{item.item_type === 'REPUESTO' ? 'REPUESTO' : 'MANO DE OBRA'}
							</span>
							<span
								class="rounded px-2 py-0.5 text-[10px] font-bold {item.approval_status === 'APROBADO'
									? 'bg-emerald-500/20 text-emerald-300'
									: item.approval_status === 'RECHAZADO'
										? 'bg-rose-500/20 text-rose-300'
										: 'bg-amber-500/20 text-amber-300'}"
							>
								{item.approval_status}
							</span>
							{#if item.estimated_minutes > 0}
								<span class="text-[11px] text-slate-400">~{item.estimated_minutes} min</span>
							{/if}
						</div>
						<p class="text-sm font-semibold text-white">{item.description}</p>
						<p class="text-xs text-slate-400">Cantidad: {item.quantity} × ${item.unit_price.toFixed(2)}</p>
					</div>

					<div class="flex items-center gap-3 shrink-0">
						<span class="text-lg font-extrabold text-white">${(item.quantity * item.unit_price).toFixed(2)}</span>
						<form method="POST" action="?/decideItem" use:enhance class="flex items-center gap-2">
							<input type="hidden" name="itemId" value={item.id} />
							<button
								type="submit"
								name="decision"
								value="APROBADO"
								disabled={item.approval_status === 'APROBADO'}
								class="inline-flex items-center gap-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 px-3 py-1.5 text-xs font-bold text-slate-950 transition cursor-pointer"
							>
								<CheckCircle2 class="h-3.5 w-3.5" /> Aprobar
							</button>
							<button
								type="submit"
								name="decision"
								value="RECHAZADO"
								disabled={item.approval_status === 'RECHAZADO'}
								class="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-40 px-3 py-1.5 text-xs font-bold text-rose-300 transition cursor-pointer"
							>
								<XCircle class="h-3.5 w-3.5" /> Rechazar
							</button>
						</form>
					</div>
				</div>
			{/each}
		</div>
	</div>

	<!-- Galería Interactiva: Piezas Viejas vs Repuestos Nuevos -->
	{#if data.evidences.length > 0}
		<div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6 space-y-5">
			<div class="flex items-center justify-between">
				<div>
					<h2 class="text-base font-bold text-white flex items-center gap-2">
						<SlidersHorizontal class="h-4 w-4 text-cyan-400" /> Galería Interactiva de Evidencias
					</h2>
					<p class="text-xs text-slate-400">Comparativa directa entre pieza sustituida y repuesto nuevo instalado.</p>
				</div>
			</div>

			{#if pairedComparison}
				<div class="space-y-3">
					<div class="relative mx-auto max-w-2xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 aspect-[16/10] select-none">
						<img
							src={pairedComparison.newEv.file_url}
							alt={pairedComparison.newEv.caption}
							class="absolute inset-0 h-full w-full object-cover"
						/>
						<div
							class="absolute inset-0 overflow-hidden"
							style="clip-path: inset(0 {100 - compareSlider}% 0 0);"
						>
							<img
								src={pairedComparison.oldEv.file_url}
								alt={pairedComparison.oldEv.caption}
								class="h-full w-full object-cover"
							/>
						</div>
						<div
							class="absolute top-0 bottom-0 w-0.5 bg-cyan-400 shadow-[0_0_10px_#22d3ee]"
							style="left: {compareSlider}%;"
						></div>
					</div>
					<div class="mx-auto max-w-2xl flex items-center gap-3 text-xs text-slate-300">
						<span class="text-rose-300 font-semibold">Pieza Retirada</span>
						<input
							type="range"
							min="0"
							max="100"
							bind:value={compareSlider}
							aria-label="Comparar pieza retirada y repuesto nuevo"
							class="flex-1 accent-cyan-400"
						/>
						<span class="text-emerald-300 font-semibold">Repuesto Nuevo</span>
					</div>
				</div>
			{/if}

			<div class="grid gap-4 sm:grid-cols-2">
				{#each data.evidences as ev}
					<div class="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
						<img src={ev.file_url} alt={ev.caption} class="w-full h-44 object-cover" />
						<div class="p-3">
							<span class="text-[10px] font-bold uppercase tracking-wider text-cyan-400">{ev.evidence_type.replace('_', ' ')}</span>
							<p class="text-xs text-slate-200 mt-0.5">{ev.caption}</p>
						</div>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<!-- Facturas Descargables PDF + Historial Digital -->
	<div class="grid gap-6 md:grid-cols-2">
		<div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
			<h2 class="text-sm font-bold text-white flex items-center gap-2 mb-3">
				<FileDown class="h-4 w-4 text-emerald-400" /> Facturas Descargables (PDF)
			</h2>
			{#if data.currentInvoices.length === 0}
				<p class="text-xs text-slate-400">La factura legal se habilitará automáticamente al finalizar la orden.</p>
			{:else}
				<div class="space-y-2.5">
					{#each data.currentInvoices as inv}
						<div class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3">
							<div>
								<p class="text-sm font-bold text-white">{inv.invoice_number}</p>
								<p class="text-[11px] text-slate-400">{inv.regime} • Total ${inv.total.toFixed(2)}</p>
							</div>
							<a
								href="/api/cliente/{data.token}/factura/{inv.id}/pdf"
								class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
							>
								<FileDown class="h-3.5 w-3.5" /> PDF
							</a>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<div class="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
			<h2 class="text-sm font-bold text-white flex items-center gap-2 mb-3">
				<History class="h-4 w-4 text-cyan-400" /> Historial Digital de Servicios
			</h2>
			{#if data.pastOrders.length === 0}
				<p class="text-xs text-slate-400">Primera visita registrada para este vehículo en NextGen AutoStudio.</p>
			{:else}
				<div class="space-y-2.5">
					{#each data.pastOrders as past}
						<div class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
							<div>
								<p class="font-bold text-slate-200">{past.order_number}</p>
								<p class="text-slate-400">{String(past.created_at).slice(0, 10)} • {Number(past.mileage_at_intake).toLocaleString()} km</p>
							</div>
							<span class="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-cyan-300">{past.status}</span>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</div>

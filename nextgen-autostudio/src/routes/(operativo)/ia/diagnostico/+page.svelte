<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { Cpu, ShieldCheck, PlusCircle, Wrench, ListChecks, Sparkles } from 'lucide-svelte';

	let { data, form } = $props();

	let workOrderId = $state(untrack(() => form?.selectedOrderId || data.orders[0]?.id || ''));
	let obdCode = $state('P0401');
	let symptoms = $state(
		'Vehículo de Martín Echeverría placa 4829KLM tel +34 612 340 890 presenta testigo motor y pérdida de potencia en bajas RPM.'
	);
</script>

<svelte:head>
	<title>Motor IA Diagnóstico OBD-II — AutoStudio</title>
</svelte:head>

<div class="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
	<div>
		<span class="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Capa 2 • Inteligencia Artificial & Privacidad</span>
		<h1 class="text-2xl font-extrabold text-white flex items-center gap-2">
			<Cpu class="h-6 w-6 text-cyan-400" /> Motor de Diagnóstico OBD-II con Guardrails PII
		</h1>
		<p class="text-xs text-slate-400 mt-1">
			Los datos personales (nombre, matrícula, teléfono, email, VIN de serie) se despersonalizan automáticamente en servidor antes de consultar el modelo.
		</p>
	</div>

	<form method="POST" action="?/analyze" use:enhance class="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
		<div class="grid gap-4 sm:grid-cols-2">
			<div>
				<label class="text-xs text-slate-400" for="wo">Orden de Trabajo</label>
				<select id="wo" name="workOrderId" bind:value={workOrderId} class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white">
					{#each data.orders as o}
						<option value={o.id}>{o.order_number} — {o.brand} {o.model} ({o.plate})</option>
					{/each}
				</select>
			</div>
			<div>
				<label class="text-xs text-slate-400" for="obd">Código OBD-II (ej. P0401, P0300, P0171)</label>
				<input id="obd" name="obdCode" bind:value={obdCode} class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white uppercase font-mono" />
			</div>
		</div>

		<div>
			<label class="text-xs text-slate-400" for="sym">Síntomas y notas técnicas (puedes incluir PII para probar el guardrail de despersonalización)</label>
			<textarea id="sym" name="symptoms" rows="3" bind:value={symptoms} class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"></textarea>
		</div>

		<button type="submit" class="inline-flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 cursor-pointer">
			<Sparkles class="h-4 w-4" /> Analizar con IA Despersonalizada
		</button>
	</form>

	{#if form?.insertedMessage}
		<div class="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200">
			{form.insertedMessage}
		</div>
	{/if}

	{#if form?.diagnostic}
		{@const diag = form.diagnostic}
		<!-- Evidencia de Guardrail PII -->
		<div class="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-2">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<span class="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
					<ShieldCheck class="h-4 w-4" /> PII Guardrail Verificado — {diag.privacyGuard.redactedCount} dato(s) sensible(s) anonimizado(s)
				</span>
				<div class="flex flex-wrap gap-1.5">
					{#each diag.privacyGuard.redactedCategories as cat}
						<span class="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">{cat}</span>
					{/each}
				</div>
			</div>
			<p class="rounded-lg bg-slate-950/80 border border-slate-800 px-3 py-2 font-mono text-[11px] text-slate-300">
				Prompt sanitizado enviado al motor IA: {diag.privacyGuard.sanitizedPromptPreview}
			</p>
		</div>

		<!-- Resultados Diagnóstico -->
		<div class="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-5">
			<div>
				<span class="rounded bg-cyan-500/20 px-2 py-0.5 text-xs font-bold text-cyan-300">{diag.obdCode}</span>
				<h2 class="mt-2 text-lg font-bold text-white">{diag.summary}</h2>
			</div>

			<div class="grid gap-4 md:grid-cols-2">
				<div class="space-y-2.5">
					<h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">Causas Probables</h3>
					{#each diag.probableCauses as cause}
						<div class="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
							<div class="flex items-center justify-between gap-2">
								<p class="text-sm font-bold text-white">{cause.title}</p>
								<span class="rounded px-2 py-0.5 text-[10px] font-bold {cause.probability === 'ALTA' ? 'bg-rose-500/20 text-rose-300' : cause.probability === 'MEDIA' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-300'}">{cause.probability}</span>
							</div>
							<p class="text-xs text-slate-400 mt-1">{cause.explanation}</p>
						</div>
					{/each}
				</div>

				<div class="space-y-2.5">
					<h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
						<ListChecks class="h-3.5 w-3.5 text-cyan-400" /> Pruebas Guiadas Recomendadas
					</h3>
					<div class="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs text-slate-300">
						{#each diag.guidedTests as test}
							<p>{test}</p>
						{/each}
					</div>
				</div>
			</div>

			<!-- Inserción 1-clic de Mano de Obra y Repuestos -->
			<div class="space-y-3 pt-2 border-t border-slate-800">
				<h3 class="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
					<Wrench class="h-3.5 w-3.5 text-emerald-400" /> Inserción de Mano de Obra y Repuestos en 1-Clic
				</h3>
				<div class="grid gap-3 sm:grid-cols-2">
					{#each diag.suggestedLabor as labor}
						<form method="POST" action="?/insertLabor" use:enhance class="rounded-xl border border-slate-800 bg-slate-950 p-3.5 flex items-center justify-between gap-3">
							<input type="hidden" name="workOrderId" value={workOrderId} />
							<input type="hidden" name="itemType" value="MANO_OBRA" />
							<input type="hidden" name="description" value={labor.description} />
							<input type="hidden" name="estimatedMinutes" value={labor.estimatedMinutes} />
							<input type="hidden" name="unitPrice" value={labor.suggestedPrice} />
							<div>
								<span class="text-[10px] font-bold text-cyan-400">MANO DE OBRA • {labor.estimatedMinutes} min</span>
								<p class="text-xs font-semibold text-white mt-0.5">{labor.description}</p>
							</div>
							<button type="submit" class="inline-flex items-center gap-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-950 shrink-0 cursor-pointer">
								<PlusCircle class="h-3.5 w-3.5" /> 1-Clic
							</button>
						</form>
					{/each}

					{#each diag.suggestedParts as part}
						<form method="POST" action="?/insertLabor" use:enhance class="rounded-xl border border-slate-800 bg-slate-950 p-3.5 flex items-center justify-between gap-3">
							<input type="hidden" name="workOrderId" value={workOrderId} />
							<input type="hidden" name="itemType" value="REPUESTO" />
							<input type="hidden" name="description" value={part.description} />
							<input type="hidden" name="estimatedMinutes" value="0" />
							<input type="hidden" name="unitPrice" value={part.suggestedPrice} />
							<div>
								<span class="text-[10px] font-bold text-indigo-400">REPUESTO • {part.skuHint}</span>
								<p class="text-xs font-semibold text-white mt-0.5">{part.description}</p>
							</div>
							<button type="submit" class="inline-flex items-center gap-1 rounded-lg bg-indigo-500 hover:bg-indigo-400 px-3 py-1.5 text-xs font-bold text-white shrink-0 cursor-pointer">
								<PlusCircle class="h-3.5 w-3.5" /> 1-Clic
							</button>
						</form>
					{/each}
				</div>
			</div>
		</div>
	{/if}
</div>

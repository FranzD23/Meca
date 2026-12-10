<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { enqueueOfflineMutation } from '$lib/offline/sync-queue';
	import type { AutoPilotDraftAction } from '$lib/types';
	import {
		Wrench,
		Play,
		Square,
		Mic,
		Sparkles,
		CheckCircle2,
		X,
		ShieldAlert,
		Clock,
		Cpu
	} from 'lucide-svelte';

	let { data } = $props();

	let selectedOrderId = $state(untrack(() => data.orders[0]?.id || ''));
	let activeTimerOrderId = $state<string | null>(null);
	let elapsedSeconds = $state(0);
	let timerInterval: ReturnType<typeof setInterval> | null = null;

	// AutoPilot Voz/Texto
	let autopilotInput = $state('');
	let isListening = $state(false);
	let drafts = $state<AutoPilotDraftAction[]>([]);
	let autopilotStatus = $state<string | null>(null);

	function formatTime(totalSec: number): string {
		const h = Math.floor(totalSec / 3600);
		const m = Math.floor((totalSec % 3600) / 60);
		const s = totalSec % 60;
		return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
	}

	function startTimer(orderId: string) {
		if (timerInterval) clearInterval(timerInterval);
		activeTimerOrderId = orderId;
		elapsedSeconds = 0;
		timerInterval = setInterval(() => {
			elapsedSeconds += 1;
		}, 1000);
	}

	async function stopAndSaveTimer(orderId: string) {
		if (timerInterval) clearInterval(timerInterval);
		timerInterval = null;
		const duration = Math.max(1, elapsedSeconds);
		activeTimerOrderId = null;
		elapsedSeconds = 0;

		const body = { workOrderId: orderId, durationSeconds: duration, notes: 'Fichaje cronómetro PWA' };
		if (!navigator.onLine) {
			enqueueOfflineMutation({
				endpoint: '/api/operativo/timer',
				method: 'POST',
				body,
				label: `Fichaje ${duration}s`
			});
			autopilotStatus = `Fichaje (${duration}s) guardado offline para sincronizar.`;
			return;
		}

		await fetch('/api/operativo/timer', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(body)
		});
		await invalidateAll();
	}

	async function parseAutoPilot() {
		if (!selectedOrderId || !autopilotInput.trim()) return;
		autopilotStatus = null;
		const res = await fetch('/api/operativo/autopilot', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				mode: 'PARSE',
				workOrderId: selectedOrderId,
				command: autopilotInput
			})
		});
		if (res.ok) {
			const payload = await res.json();
			drafts = payload.drafts || [];
		}
	}

	async function confirmDraft(draft: AutoPilotDraftAction) {
		const res = await fetch('/api/operativo/autopilot', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				mode: 'COMMIT',
				workOrderId: selectedOrderId,
				draft
			})
		});
		if (res.ok) {
			drafts = drafts.filter((d) => d.id !== draft.id);
			autopilotStatus = `Acción confirmada: ${draft.title}`;
			await invalidateAll();
		}
	}

	function toggleVoiceDictation() {
		const w = window as unknown as {
			SpeechRecognition?: new () => {
				lang: string;
				onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
				onend: () => void;
				start: () => void;
			};
			webkitSpeechRecognition?: new () => {
				lang: string;
				onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
				onend: () => void;
				start: () => void;
			};
		};
		const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
		if (!Recognition) {
			autopilotInput = 'Agregar cambio de junta EGR 45 minutos y pasar a en reparación';
			return;
		}
		const rec = new Recognition();
		rec.lang = 'es-ES';
		isListening = true;
		rec.onresult = (e) => {
			autopilotInput = e.results[0][0].transcript;
		};
		rec.onend = () => {
			isListening = false;
		};
		rec.start();
	}

	onMount(() => {
		return () => {
			if (timerInterval) clearInterval(timerInterval);
		};
	});
</script>

<svelte:head>
	<title>Órdenes de Taller & AutoPilot — AutoStudio PWA</title>
</svelte:head>

<div class="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<span class="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Capa 2 • Operativa de Taller</span>
			<h1 class="text-2xl font-extrabold text-white">Órdenes Asignadas & Cronómetro</h1>
			<p class="text-xs text-slate-400">Sesión: <strong class="text-slate-200">{data.userName}</strong> • Rol: <strong class="text-cyan-300">{data.userRole}</strong></p>
		</div>
		<a
			href="/ia/diagnostico"
			class="inline-flex items-center gap-2 rounded-xl bg-cyan-500/15 border border-cyan-500/40 px-4 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25"
		>
			<Cpu class="h-4 w-4" /> Abrir Diagnóstico IA OBD-II
		</a>
	</div>

	{#if data.userRole === 'MECANICO'}
		<div class="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs text-indigo-200 flex items-center gap-2">
			<ShieldAlert class="h-4 w-4 text-indigo-400 shrink-0" />
			<span><strong>RBAC Activo:</strong> Vista filtrada estrictamente a tus órdenes asignadas. Los precios de costo y métricas financieras globales están ocultos para este perfil.</span>
		</div>
	{/if}

	<!-- Asistente AutoPilot por Texto / Voz -->
	<div class="rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-5 space-y-4">
		<div class="flex items-center justify-between">
			<h2 class="text-sm font-bold text-white flex items-center gap-2">
				<Sparkles class="h-4 w-4 text-cyan-400" /> Asistente AutoPilot (Texto / Voz con Borrador Confirmable)
			</h2>
			<select bind:value={selectedOrderId} class="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white">
				{#each data.orders as ord}
					<option value={String(ord.id)}>{ord.order_number} — {ord.plate}</option>
				{/each}
			</select>
		</div>

		<div class="flex flex-col sm:flex-row gap-2.5">
			<input
				type="text"
				bind:value={autopilotInput}
				placeholder="Ej: 'Agregar limpieza de válvula EGR 60 minutos, añadir junta EGR y pasar a en reparación'"
				class="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
			/>
			<button
				type="button"
				onclick={toggleVoiceDictation}
				class="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs font-semibold {isListening ? 'text-rose-400 border-rose-500' : 'text-slate-200 hover:border-cyan-400'} cursor-pointer"
			>
				<Mic class="h-4 w-4" /> {isListening ? 'Escuchando...' : 'Dictar Voz'}
			</button>
			<button
				type="button"
				onclick={parseAutoPilot}
				class="rounded-xl bg-cyan-500 hover:bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950 cursor-pointer"
			>
				Generar Borradores
			</button>
		</div>

		{#if drafts.length > 0}
			<div class="space-y-2.5 pt-2">
				<p class="text-[11px] font-bold uppercase tracking-wider text-amber-300">Tarjetas de Confirmación en Borrador (Revisa antes de guardar):</p>
				<div class="grid gap-3 md:grid-cols-2">
					{#each drafts as draft}
						<div class="rounded-xl border border-amber-500/40 bg-slate-950 p-3.5 flex items-start justify-between gap-3">
							<div>
								<span class="text-[10px] font-bold text-amber-300">{draft.actionType} • Confianza {Math.round(draft.confidence * 100)}%</span>
								<p class="text-sm font-bold text-white mt-0.5">{draft.title}</p>
								<p class="text-xs text-slate-400 mt-0.5">{draft.summary}</p>
							</div>
							<div class="flex items-center gap-1.5 shrink-0">
								<button
									type="button"
									onclick={() => confirmDraft(draft)}
									class="rounded-lg bg-emerald-500 hover:bg-emerald-400 p-2 text-slate-950 cursor-pointer"
									title="Confirmar y guardar"
								>
									<CheckCircle2 class="h-4 w-4" />
								</button>
								<button
									type="button"
									onclick={() => (drafts = drafts.filter((d) => d.id !== draft.id))}
									class="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-400 hover:text-rose-300 cursor-pointer"
									title="Descartar borrador"
								>
									<X class="h-4 w-4" />
								</button>
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		{#if autopilotStatus}
			<p class="text-xs text-emerald-300">{autopilotStatus}</p>
		{/if}
	</div>

	<!-- Lista de Órdenes -->
	<div class="space-y-4">
		{#each data.orders as order}
			{@const isTiming = activeTimerOrderId === order.id}
			{@const totalLoggedSec = (order.timeLogs as Array<{ duration_seconds: number }>).reduce((acc, l) => acc + Number(l.duration_seconds), 0)}
			<div class="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
				<div class="flex flex-wrap items-start justify-between gap-4">
					<div>
						<div class="flex items-center gap-2">
							<span class="text-base font-extrabold text-white">{order.order_number}</span>
							<span class="rounded bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 text-xs font-bold text-cyan-300">{order.plate}</span>
							<span class="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-amber-300">{order.status}</span>
						</div>
						<p class="text-xs text-slate-300 mt-1">
							{order.brand} {order.model} ({order.year}) • {Number(order.mileage_at_intake).toLocaleString()} km
							{#if data.userRole !== 'MECANICO'}
								• Cliente: {order.customer_name}
							{/if}
						</p>
						<p class="text-xs text-slate-400 mt-1">{order.intake_notes}</p>
					</div>

					<!-- Cronómetro Integrado de Técnico -->
					<div class="flex flex-wrap items-center gap-2">
						<div class="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs flex items-center gap-2">
							<Clock class="h-3.5 w-3.5 text-cyan-400" />
							<span class="font-mono font-bold text-white">
								{isTiming ? formatTime(elapsedSeconds) : formatTime(totalLoggedSec)}
							</span>
							<span class="text-[10px] text-slate-400">{isTiming ? 'EN CURSO' : 'acumulado'}</span>
						</div>
						{#if isTiming}
							<button
								type="button"
								onclick={() => stopAndSaveTimer(String(order.id))}
								class="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
							>
								<Square class="h-3.5 w-3.5" /> Fichar & Detener
							</button>
						{:else}
							<button
								type="button"
								onclick={() => startTimer(String(order.id))}
								class="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3.5 py-2 text-xs font-bold text-slate-950 cursor-pointer"
							>
								<Play class="h-3.5 w-3.5" /> Iniciar Crono
							</button>
						{/if}
					</div>
				</div>

				<!-- Tareas e Ítems (Sin unitCost ni totales financieros para MECANICO) -->
				<div class="grid gap-2 sm:grid-cols-2">
					{#each order.items as item}
						<div class="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2">
							<div>
								<span class="text-[10px] font-bold text-cyan-400">{item.itemType}</span>
								<p class="font-medium text-slate-200">{item.description}</p>
								{#if item.estimatedMinutes > 0}
									<span class="text-[11px] text-slate-400">Tiempo est.: {item.estimatedMinutes} min</span>
								{/if}
							</div>
							<span class="rounded px-2 py-0.5 text-[10px] font-bold {item.approvalStatus === 'APROBADO' ? 'bg-emerald-500/20 text-emerald-300' : item.approvalStatus === 'RECHAZADO' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'}">
								{item.approvalStatus}
							</span>
						</div>
					{/each}
				</div>

				<!-- Cambio rápido de estado -->
				<form method="POST" action="?/changeStatus" use:enhance class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
					<input type="hidden" name="workOrderId" value={order.id} />
					<span class="text-[11px] text-slate-400 flex items-center gap-1"><Wrench class="h-3 w-3" /> Mover etapa:</span>
					{#each ['RECEPCION', 'DIAGNOSTICO', 'EN_REPARACION', 'LISTO_ENTREGA'] as st}
						<button
							type="submit"
							name="status"
							value={st}
							class="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer {order.status === st ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}"
						>
							{st}
						</button>
					{/each}
				</form>
			</div>
		{/each}
	</div>
</div>

<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { enqueueOfflineMutation } from '$lib/offline/sync-queue';
	import type { DamageMarker } from '$lib/types';
	import {
		Search,
		Timer,
		Fuel,
		Camera,
		PenTool,
		CheckCircle2,
		AlertCircle,
		Trash2,
		QrCode
	} from 'lucide-svelte';

	let { data } = $props();

	let searchQuery = $state('');
	let lookupStatus = $state<'idle' | 'found' | 'new'>('idle');
	let vehicleHistory = $state<Array<Record<string, unknown>>>([]);
	let intakeSeconds = $state(0);

	// Campos del formulario de recepción
	let plate = $state('');
	let vin = $state('');
	let brand = $state('');
	let model = $state('');
	let year = $state(2022);
	let mileage = $state(45000);
	let fuelLevel = $state(60);
	let customerName = $state('');
	let customerPhone = $state('');
	let customerEmail = $state('');
	let customerTaxId = $state('');
	let assignedMechanicId = $state(untrack(() => data.mechanics[0]?.id || ''));
	let intakeNotes = $state('');

	let severity = $state<DamageMarker['severity']>('LEVE');
	let damageNote = $state('Roce / abolladura detectada en patio');
	let damageMarkers = $state<DamageMarker[]>([]);
	let evidencePreview = $state<string | null>(null);

	let signatureCanvas: HTMLCanvasElement | undefined = $state();
	let isDrawing = $state(false);
	let hasSigned = $state(false);

	let submitResult = $state<{ message: string; portalPath?: string; offline?: boolean } | null>(null);
	let submitting = $state(false);

	onMount(() => {
		const timer = setInterval(() => {
			intakeSeconds += 1;
		}, 1000);
		return () => clearInterval(timer);
	});

	async function lookupVehicle(q = searchQuery) {
		const trimmed = q.trim();
		if (!trimmed) return;
		try {
			const res = await fetch(`/api/operativo/recepcion?q=${encodeURIComponent(trimmed)}`);
			if (!res.ok) return;
			const payload = await res.json();
			if (payload.found && payload.vehicle) {
				const v = payload.vehicle;
				plate = v.plate;
				vin = v.vin;
				brand = v.brand;
				model = v.model;
				year = Number(v.year);
				mileage = Number(v.mileage);
				customerName = v.customer_name;
				customerPhone = v.customer_phone;
				customerEmail = v.customer_email;
				customerTaxId = v.customer_tax_id;
				vehicleHistory = payload.history || [];
				lookupStatus = 'found';
			} else {
				plate = trimmed.length <= 10 ? trimmed.toUpperCase() : '';
				vin = trimmed.length > 10 ? trimmed.toUpperCase() : '';
				vehicleHistory = [];
				lookupStatus = 'new';
			}
		} catch {
			lookupStatus = 'new';
		}
	}

	function handleCarClick(e: MouseEvent) {
		const svg = e.currentTarget as SVGSVGElement;
		const rect = svg.getBoundingClientRect();
		const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
		const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
		const zone =
			x < 28 ? 'Frontal' : x > 72 ? 'Trasera' : y < 40 ? 'Lateral Izq.' : y > 60 ? 'Lateral Der.' : 'Techo/Capó';

		damageMarkers = [
			...damageMarkers,
			{
				id: `dmg_${Date.now()}`,
				x,
				y,
				zone,
				severity,
				note: damageNote
			}
		];
	}

	function handleFileChange(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			evidencePreview = String(reader.result);
		};
		reader.readAsDataURL(file);
	}

	function startDraw(e: PointerEvent) {
		if (!signatureCanvas) return;
		const ctx = signatureCanvas.getContext('2d');
		if (!ctx) return;
		const rect = signatureCanvas.getBoundingClientRect();
		isDrawing = true;
		hasSigned = true;
		ctx.strokeStyle = '#22d3ee';
		ctx.lineWidth = 2.5;
		ctx.lineCap = 'round';
		ctx.beginPath();
		ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
	}

	function moveDraw(e: PointerEvent) {
		if (!isDrawing || !signatureCanvas) return;
		const ctx = signatureCanvas.getContext('2d');
		if (!ctx) return;
		const rect = signatureCanvas.getBoundingClientRect();
		ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
		ctx.stroke();
	}

	function endDraw() {
		isDrawing = false;
	}

	function clearSignature() {
		if (!signatureCanvas) return;
		const ctx = signatureCanvas.getContext('2d');
		if (!ctx) return;
		ctx.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);
		hasSigned = false;
	}

	async function submitIntake(e: Event) {
		e.preventDefault();
		submitting = true;
		submitResult = null;

		const signatureDataUrl = hasSigned && signatureCanvas ? signatureCanvas.toDataURL('image/png') : undefined;
		const payload = {
			plate,
			vin,
			brand,
			model,
			year,
			mileage,
			fuelLevel,
			customerName,
			customerPhone,
			customerEmail,
			customerTaxId,
			assignedMechanicId,
			intakeNotes,
			damageMarkers,
			signatureDataUrl,
			evidenceDataUrl: evidencePreview || undefined
		};

		if (!navigator.onLine) {
			enqueueOfflineMutation({
				endpoint: '/api/operativo/recepcion',
				method: 'POST',
				body: payload,
				label: `Recepción ${plate}`
			});
			submitResult = {
				message: `Sin conexión: recepción de ${plate} guardada localmente en cola PWA offline-first. Se sincronizará automáticamente al reconectar.`,
				offline: true
			};
			submitting = false;
			return;
		}

		try {
			const res = await fetch('/api/operativo/recepcion', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});
			const result = await res.json();
			if (!res.ok) {
				submitResult = { message: result.message || 'Error al guardar recepción.' };
			} else {
				submitResult = {
					message: `Orden ${result.orderNumber} creada en ${intakeSeconds}s. Token QR listo para el cliente.`,
					portalPath: result.portalPath
				};
			}
		} catch {
			enqueueOfflineMutation({
				endpoint: '/api/operativo/recepcion',
				method: 'POST',
				body: payload,
				label: `Recepción ${plate}`
			});
			submitResult = {
				message: `Error de red: recepción de ${plate} almacenada en cola offline PWA.`,
				offline: true
			};
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:head>
	<title>Recepción en Patio (&lt;60s) — PWA AutoStudio</title>
</svelte:head>

<div class="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<span class="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Capa 2 • PWA Patio de Servicio</span>
			<h1 class="text-2xl font-extrabold text-white">Recepción Digital Express (&lt;60s)</h1>
		</div>
		<div class="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold {intakeSeconds <= 60 ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' : 'border-amber-500/40 bg-amber-500/10 text-amber-300'}">
			<Timer class="h-4 w-4" /> Tiempo de recepción: {intakeSeconds}s / 60s
		</div>
	</div>

	<!-- Búsqueda rápida por Placa o VIN -->
	<div class="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-3">
		<div class="flex flex-col sm:flex-row gap-3">
			<div class="relative flex-1">
				<Search class="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
				<input
					type="text"
					bind:value={searchQuery}
					placeholder="Buscar Placa/Patente (ej. 4829KLM) o escanear VIN..."
					class="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
				/>
			</div>
			<button
				type="button"
				onclick={() => lookupVehicle()}
				class="rounded-xl bg-cyan-500 hover:bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 cursor-pointer"
			>
				Recuperar Historial
			</button>
		</div>

		<div class="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
			<span>Atajos de prueba:</span>
			{#each data.recentPlates as rp}
				<button
					type="button"
					onclick={() => {
						searchQuery = rp.plate;
						void lookupVehicle(rp.plate);
					}}
					class="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-cyan-300 hover:border-cyan-400 cursor-pointer"
				>
					{rp.plate} ({rp.brand})
				</button>
			{/each}
		</div>

		{#if lookupStatus === 'found'}
			<div class="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
				Vehículo e historial recuperados ({vehicleHistory.length} orden(es) previa(s)). Datos pre-rellenados automáticamente.
			</div>
		{/if}
	</div>

	{#if submitResult}
		<div class="rounded-2xl border {submitResult.offline ? 'border-amber-500/40 bg-amber-500/15 text-amber-200' : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'} p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
			<div class="flex items-center gap-2">
				{#if submitResult.offline}
					<AlertCircle class="h-5 w-5 text-amber-400 shrink-0" />
				{:else}
					<CheckCircle2 class="h-5 w-5 text-emerald-400 shrink-0" />
				{/if}
				<span>{submitResult.message}</span>
			</div>
			{#if submitResult.portalPath}
				<a
					href={submitResult.portalPath}
					class="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
				>
					<QrCode class="h-4 w-4" /> Abrir Portal Cliente Generado
				</a>
			{/if}
		</div>
	{/if}

	<form onsubmit={submitIntake} class="grid gap-6 lg:grid-cols-2">
		<!-- Datos del vehículo y cliente -->
		<div class="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
			<h2 class="text-sm font-bold uppercase tracking-wider text-slate-300">1. Datos Vehículo & Cliente</h2>
			<div class="grid grid-cols-2 gap-3">
				<div>
					<label class="text-xs text-slate-400" for="plate">Placa / Patente *</label>
					<input id="plate" required bind:value={plate} class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white uppercase" />
				</div>
				<div>
					<label class="text-xs text-slate-400" for="vin">VIN (17 dígitos) *</label>
					<input id="vin" required bind:value={vin} class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white uppercase" />
				</div>
				<div>
					<label class="text-xs text-slate-400" for="brand">Marca</label>
					<input id="brand" required bind:value={brand} class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
				</div>
				<div>
					<label class="text-xs text-slate-400" for="model">Modelo</label>
					<input id="model" required bind:value={model} class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
				</div>
				<div>
					<label class="text-xs text-slate-400" for="mileage">Kilometraje actual</label>
					<input id="mileage" type="number" required bind:value={mileage} class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
				</div>
				<div>
					<label class="text-xs text-slate-400" for="mechanic">Mecánico Asignado</label>
					<select id="mechanic" bind:value={assignedMechanicId} class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white">
						{#each data.mechanics as mech}
							<option value={mech.id}>{mech.full_name}</option>
						{/each}
					</select>
				</div>
			</div>

			<div class="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
				<div>
					<label class="text-xs text-slate-400" for="cname">Nombre Cliente</label>
					<input id="cname" required bind:value={customerName} class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
				</div>
				<div>
					<label class="text-xs text-slate-400" for="cphone">WhatsApp / Teléfono</label>
					<input id="cphone" required bind:value={customerPhone} class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
				</div>
			</div>

			<div>
				<label class="text-xs text-slate-400 flex items-center justify-between" for="fuel">
					<span class="flex items-center gap-1.5"><Fuel class="h-3.5 w-3.5 text-amber-400" /> Nivel de Combustible</span>
					<strong class="text-cyan-300">{fuelLevel}%</strong>
				</label>
				<input id="fuel" type="range" min="0" max="100" step="5" bind:value={fuelLevel} class="mt-2 w-full accent-cyan-400" />
			</div>

			<div>
				<label class="text-xs text-slate-400" for="notes">Síntomas reportados / Motivo de ingreso</label>
				<textarea id="notes" rows="3" bind:value={intakeNotes} placeholder="Ej. Testigo motor encendido, ruido metálico al frenar..." class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"></textarea>
			</div>
		</div>

		<!-- Inspección Visual 2D, Evidencia y Firma -->
		<div class="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="text-sm font-bold uppercase tracking-wider text-slate-300">2. Mapa de Daños 2D, Fotos & Firma</h2>
				<div class="flex items-center gap-1.5">
					<select bind:value={severity} class="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white">
						<option value="LEVE">Leve</option>
						<option value="MODERADO">Moderado</option>
						<option value="SEVERO">Severo</option>
					</select>
				</div>
			</div>

			<p class="text-[11px] text-slate-400">Haz clic sobre el diagrama del vehículo para marcar golpes o rayones previos.</p>

			<!-- Esquema 2D SVG interactivo -->
			<div class="rounded-xl border border-slate-800 bg-slate-950 p-3">
				<svg
					viewBox="0 0 400 180"
					class="w-full h-44 cursor-crosshair select-none"
					onclick={handleCarClick}
					onkeydown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							damageMarkers = [
								...damageMarkers,
								{ id: `dmg_${Date.now()}`, x: 50, y: 50, zone: 'Techo/Capó', severity, note: damageNote }
							];
						}
					}}
					tabindex="0"
					role="button"
					aria-label="Mapa interactivo de daños del vehículo"
				>
					<!-- Silueta cenital 2D estilizada -->
					<rect x="45" y="30" width="310" height="120" rx="34" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5" />
					<rect x="115" y="44" width="160" height="92" rx="16" fill="#1e293b" stroke="#64748b" stroke-width="1.5" />
					<line x1="115" y1="90" x2="45" y2="90" stroke="#334155" stroke-dasharray="4 4" />
					<line x1="275" y1="90" x2="355" y2="90" stroke="#334155" stroke-dasharray="4 4" />
					<text x="78" y="94" fill="#64748b" font-size="11" text-anchor="middle">FRONT</text>
					<text x="322" y="94" fill="#64748b" font-size="11" text-anchor="middle">REAR</text>

					{#each damageMarkers as marker}
						<circle
							cx={(marker.x / 100) * 400}
							cy={(marker.y / 100) * 180}
							r="8"
							fill={marker.severity === 'SEVERO' ? '#f43f5e' : marker.severity === 'MODERADO' ? '#f59e0b' : '#22d3ee'}
							fill-opacity="0.85"
							stroke="#ffffff"
							stroke-width="2"
						/>
					{/each}
				</svg>

				{#if damageMarkers.length > 0}
					<div class="mt-2 flex flex-wrap gap-1.5">
						{#each damageMarkers as m, idx}
							<span class="inline-flex items-center gap-1 rounded-md bg-slate-900 border border-slate-700 px-2 py-0.5 text-[11px] text-slate-200">
								{m.zone} ({m.severity})
								<button
									type="button"
									onclick={() => (damageMarkers = damageMarkers.filter((_, i) => i !== idx))}
									class="text-rose-400 hover:text-rose-300 cursor-pointer"
								>
									<Trash2 class="h-3 w-3" />
								</button>
							</span>
						{/each}
					</div>
				{/if}
			</div>

			<!-- Foto / Video de avería -->
			<div>
				<label class="text-xs text-slate-400 flex items-center gap-1.5" for="photo">
					<Camera class="h-3.5 w-3.5 text-cyan-400" /> Foto / Video de Avería
				</label>
				<input
					id="photo"
					type="file"
					accept="image/*,video/*"
					onchange={handleFileChange}
					class="mt-1 block w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-cyan-300 hover:file:bg-slate-700"
				/>
				{#if evidencePreview}
					<img src={evidencePreview} alt="Vista previa ingreso" class="mt-2 h-24 rounded-lg border border-slate-700 object-cover" />
				{/if}
			</div>

			<!-- Firma digital -->
			<div>
				<div class="flex items-center justify-between mb-1">
					<span class="text-xs text-slate-400 flex items-center gap-1.5">
						<PenTool class="h-3.5 w-3.5 text-cyan-400" /> Firma Digital de Conformidad
					</span>
					<button type="button" onclick={clearSignature} class="text-[11px] text-rose-300 hover:underline cursor-pointer">
						Limpiar firma
					</button>
				</div>
				<canvas
					bind:this={signatureCanvas}
					width="420"
					height="110"
					onpointerdown={startDraw}
					onpointermove={moveDraw}
					onpointerup={endDraw}
					onpointerleave={endDraw}
					class="w-full h-28 rounded-xl border border-slate-700 bg-slate-950 touch-none cursor-crosshair"
				></canvas>
			</div>

			<button
				type="submit"
				disabled={submitting}
				class="w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 py-3 text-sm font-extrabold text-slate-950 transition cursor-pointer"
			>
				{submitting ? 'Registrando Recepción...' : 'Completar Recepción & Generar Token QR'}
			</button>
		</div>
	</form>
</div>

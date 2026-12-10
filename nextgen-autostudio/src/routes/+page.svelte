<script lang="ts">
	import { QrCode, Smartphone, ShieldCheck, ArrowRight, MessageCircle, Cpu, LockKeyhole } from 'lucide-svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>NextGen AutoStudio — Arquitectura 3 Capas</title>
</svelte:head>

<section class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
	<div class="mb-10 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-8 shadow-2xl">
		<div class="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
			<Cpu class="h-3.5 w-3.5" /> NextGen AutoStudio • SvelteKit 5 + Offline PWA + RBAC + AI PII Guard
		</div>
		<h1 class="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
			Plataforma Integral de Gestión para Talleres Mecánicos
		</h1>
		<p class="mt-3 max-w-3xl text-sm text-slate-300 leading-relaxed">
			Sistema modular de 3 capas con portal web cliente sin contraseña vía QR/JWT, PWA operativa offline-first para recepción y mecánicos con diagnóstico OBD-II por IA despersonalizada, y backoffice con 2FA, inventario automático, facturación multi-país (Veri*factu / TicketBAI / ARCA) y audit log inalterable.
		</p>
	</div>

	<div class="grid gap-6 lg:grid-cols-3">
		<!-- CAPA 1 -->
		<div class="rounded-2xl border border-cyan-500/30 bg-slate-900/70 p-6 flex flex-col justify-between">
			<div>
				<div class="flex items-center justify-between">
					<span class="rounded-lg bg-cyan-500/15 px-2.5 py-1 text-xs font-bold text-cyan-300">CAPA 1</span>
					<QrCode class="h-5 w-5 text-cyan-400" />
				</div>
				<h2 class="mt-3 text-xl font-bold text-white">Portal Web del Cliente</h2>
				<p class="mt-1 text-xs text-slate-400">
					Acceso tokenizado (Signed JWT) sin contraseña vía QR o WhatsApp, tracker en vivo, comparativa de piezas y aprobación en 1-clic.
				</p>

				<div class="mt-5 space-y-4">
					{#each data.customerPortals as portal}
						<div class="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
							<div class="flex items-center gap-3">
								<img src={portal.qrDataUrl} alt="QR {portal.orderNumber}" class="h-16 w-16 rounded-lg bg-white p-1" />
								<div class="min-w-0 flex-1">
									<div class="flex items-center justify-between gap-2">
										<span class="text-xs font-bold text-cyan-300">{portal.orderNumber}</span>
										<span class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">{portal.plate}</span>
									</div>
									<p class="truncate text-xs text-slate-200 mt-0.5">{portal.customerName}</p>
									<p class="text-[11px] text-amber-300 mt-0.5">Estado: {portal.status}</p>
									<div class="mt-2 flex flex-wrap gap-2">
										<a
											href={portal.portalPath}
											class="inline-flex items-center gap-1 rounded-md bg-cyan-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-cyan-400"
										>
											Abrir Portal <ArrowRight class="h-3 w-3" />
										</a>
										<a
											href={portal.whatsappUrl}
											target="_blank"
											rel="noreferrer"
											class="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-1 text-[11px] text-emerald-300 hover:bg-emerald-500/25"
										>
											<MessageCircle class="h-3 w-3" /> WhatsApp
										</a>
									</div>
								</div>
							</div>
						</div>
					{/each}
				</div>
			</div>
		</div>

		<!-- CAPA 2 -->
		<div class="rounded-2xl border border-emerald-500/30 bg-slate-900/70 p-6 flex flex-col justify-between">
			<div>
				<div class="flex items-center justify-between">
					<span class="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-300">CAPA 2</span>
					<Smartphone class="h-5 w-5 text-emerald-400" />
				</div>
				<h2 class="mt-3 text-xl font-bold text-white">PWA Operativa de Taller</h2>
				<p class="mt-1 text-xs text-slate-400">
					Offline-first con RBAC estricto. Recepción en &lt;60s, mapa de daños 2D, diagnóstico IA OBD-II, AutoPilot voz/texto y cronómetro técnico.
				</p>

				<div class="mt-5 space-y-2.5">
					<a href="/patio/recepcion" class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 hover:border-emerald-500/50 transition">
						<div>
							<p class="text-sm font-semibold text-white">Recepción en Patio (&lt;60s)</p>
							<p class="text-[11px] text-slate-400">Placa/VIN, mapa daños, nivel combustible, firma</p>
						</div>
						<ArrowRight class="h-4 w-4 text-emerald-400" />
					</a>
					<a href="/taller/ordenes" class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 hover:border-emerald-500/50 transition">
						<div>
							<p class="text-sm font-semibold text-white">Órdenes & Cronómetro Mecánico</p>
							<p class="text-[11px] text-slate-400">RBAC sin costos globales + AutoPilot Voz/Texto</p>
						</div>
						<ArrowRight class="h-4 w-4 text-emerald-400" />
					</a>
					<a href="/ia/diagnostico" class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 hover:border-emerald-500/50 transition">
						<div>
							<p class="text-sm font-semibold text-white">Motor IA Diagnóstico OBD-II</p>
							<p class="text-[11px] text-slate-400">Guardrails PII + inserción mano de obra 1-clic</p>
						</div>
						<ArrowRight class="h-4 w-4 text-emerald-400" />
					</a>
				</div>
			</div>

			<div class="mt-5 rounded-xl bg-slate-950/80 border border-slate-800 p-3 text-[11px] text-slate-400">
				<strong class="text-slate-200">Credenciales demo Capa 2:</strong><br />
				Recepción: <code>recepcion@autostudio.io</code><br />
				Mecánico: <code>mecanico@autostudio.io</code> (Clave: <code>AutoStudio2026!</code>)
			</div>
		</div>

		<!-- CAPA 3 -->
		<div class="rounded-2xl border border-amber-500/30 bg-slate-900/70 p-6 flex flex-col justify-between">
			<div>
				<div class="flex items-center justify-between">
					<span class="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-300">CAPA 3</span>
					<ShieldCheck class="h-5 w-5 text-amber-400" />
				</div>
				<h2 class="mt-3 text-xl font-bold text-white">Administración Central & 2FA</h2>
				<p class="mt-1 text-xs text-slate-400">
					Acceso protegido con OAuth/Passkeys + 2FA TOTP/SMS. Kanban en tiempo real, inventario automático, facturación legal y Audit Log encadenado.
				</p>

				<div class="mt-5 space-y-2.5">
					<a href="/dashboard" class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 hover:border-amber-500/50 transition">
						<div>
							<p class="text-sm font-semibold text-white">Tablero Kanban & KPIs</p>
							<p class="text-[11px] text-slate-400">Tiempo de permanencia y productividad técnica</p>
						</div>
						<ArrowRight class="h-4 w-4 text-amber-400" />
					</a>
					<a href="/inventario" class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 hover:border-amber-500/50 transition">
						<div>
							<p class="text-sm font-semibold text-white">Inventario & Alertas de Stock</p>
							<p class="text-[11px] text-slate-400">Deducción automática al aprobar presupuestos</p>
						</div>
						<ArrowRight class="h-4 w-4 text-amber-400" />
					</a>
					<a href="/facturacion" class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 hover:border-amber-500/50 transition">
						<div>
							<p class="text-sm font-semibold text-white">Facturación Multi-País</p>
							<p class="text-[11px] text-slate-400">Veri*factu ES, TicketBAI, ARCA AR + Gestor RO</p>
						</div>
						<ArrowRight class="h-4 w-4 text-amber-400" />
					</a>
					<a href="/auditoria" class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 hover:border-amber-500/50 transition">
						<div>
							<p class="text-sm font-semibold text-white">Audit Log Inalterable</p>
							<p class="text-[11px] text-slate-400">Cadena SHA-256 de precios, cambios y accesos</p>
						</div>
						<ArrowRight class="h-4 w-4 text-amber-400" />
					</a>
				</div>
			</div>

			<div class="mt-5 rounded-xl bg-slate-950/80 border border-slate-800 p-3 text-[11px] text-slate-400 flex items-start gap-2">
				<LockKeyhole class="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
				<div>
					<strong class="text-slate-200">Gerente (2FA):</strong> <code>gerente@autostudio.io</code><br />
					<strong class="text-slate-200">Gestor (Solo Lectura):</strong> <code>gestor@autostudio.io</code>
				</div>
			</div>
		</div>
	</div>
</section>

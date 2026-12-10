<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { flushOfflineQueue, getOfflineQueue } from '$lib/offline/sync-queue';
	import { Wifi, WifiOff, RefreshCw, ShieldCheck, LogOut, Wrench, LayoutDashboard, CarFront } from 'lucide-svelte';

	let { data, children } = $props();
	let isOnline = $state(true);
	let pendingSyncCount = $state(0);
	let syncBanner = $state<string | null>(null);

	async function syncNow() {
		const res = await flushOfflineQueue();
		pendingSyncCount = res.remaining.length;
		if (res.synced > 0) {
			syncBanner = `${res.synced} operación(es) offline sincronizada(s) con el servidor.`;
			setTimeout(() => (syncBanner = null), 4000);
		}
	}

	onMount(() => {
		isOnline = navigator.onLine;
		pendingSyncCount = getOfflineQueue().length;

		const handleOnline = () => {
			isOnline = true;
			void syncNow();
		};
		const handleOffline = () => {
			isOnline = false;
			pendingSyncCount = getOfflineQueue().length;
		};

		window.addEventListener('online', handleOnline);
		window.addEventListener('offline', handleOffline);
		return () => {
			window.removeEventListener('online', handleOnline);
			window.removeEventListener('offline', handleOffline);
		};
	});
</script>

<div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
	<header class="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
		<div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
			<a href="/" class="flex items-center gap-3 group">
				<div class="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-400">
					<Wrench class="h-5 w-5" />
				</div>
				<div>
					<span class="text-sm font-bold tracking-wide text-white">NEXTGEN <span class="text-cyan-400">AUTOSTUDIO</span></span>
					<p class="text-[11px] text-slate-400 leading-none">Plataforma Taller 3 Capas</p>
				</div>
			</a>

			<nav class="hidden md:flex items-center gap-2 text-xs font-medium">
				{#if data.user}
					{#if data.user.role === 'GERENTE' || data.user.role === 'RECEPCION'}
						<a href="/patio/recepcion" class="rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800 hover:text-white flex items-center gap-1.5">
							<CarFront class="h-3.5 w-3.5 text-cyan-400" /> Patio
						</a>
					{/if}
					{#if data.user.role !== 'GESTOR'}
						<a href="/taller/ordenes" class="rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800 hover:text-white">Taller</a>
						<a href="/ia/diagnostico" class="rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800 hover:text-white">IA OBD-II</a>
					{/if}
					{#if data.user.role === 'GERENTE' || data.user.role === 'GESTOR'}
						<a href="/dashboard" class="rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800 hover:text-white flex items-center gap-1.5">
							<LayoutDashboard class="h-3.5 w-3.5 text-amber-400" /> Admin
						</a>
						<a href="/inventario" class="rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800 hover:text-white">Inventario</a>
						<a href="/facturacion" class="rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800 hover:text-white">Facturación</a>
						<a href="/auditoria" class="rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800 hover:text-white">Auditoría</a>
					{/if}
				{/if}
			</nav>

			<div class="flex items-center gap-2.5">
				<span
					class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium border {isOnline
						? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
						: 'bg-amber-500/15 text-amber-300 border-amber-500/40'}"
				>
					{#if isOnline}
						<Wifi class="h-3 w-3" /> Online
					{:else}
						<WifiOff class="h-3 w-3" /> Offline PWA
					{/if}
				</span>

				{#if pendingSyncCount > 0}
					<button
						onclick={syncNow}
						class="inline-flex items-center gap-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 px-2.5 py-1 text-[11px] text-cyan-300 hover:bg-cyan-500/30"
					>
						<RefreshCw class="h-3 w-3" /> Sync ({pendingSyncCount})
					</button>
				{/if}

				{#if data.user}
					<div class="hidden sm:flex items-center gap-2 rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1">
						<ShieldCheck class="h-3.5 w-3.5 text-cyan-400" />
						<span class="text-xs text-slate-200 font-medium">{data.user.role}</span>
					</div>
					<a
						href="/logout"
						class="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 text-xs text-slate-200"
						title="Cerrar sesión"
					>
						<LogOut class="h-3.5 w-3.5" />
						<span class="hidden sm:inline">Salir</span>
					</a>
				{:else}
					<a
						href="/login"
						class="rounded-lg bg-cyan-500 hover:bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-slate-950 transition"
					>
						Acceso Staff
					</a>
				{/if}
			</div>
		</div>

		{#if syncBanner}
			<div class="bg-emerald-500/15 border-t border-emerald-500/30 px-4 py-1.5 text-center text-xs text-emerald-300">
				{syncBanner}
			</div>
		{/if}
	</header>

	<main class="flex-1">
		{@render children()}
	</main>
</div>

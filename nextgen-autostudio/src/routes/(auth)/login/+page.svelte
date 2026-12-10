<script lang="ts">
	import { enhance } from '$app/forms';
	import { LockKeyhole, KeyRound, Fingerprint, Shield } from 'lucide-svelte';

	let { data, form } = $props();

	let email = $state('gerente@autostudio.io');
	let password = $state('AutoStudio2026!');

	const quickAccounts = [
		{ label: 'Gerente (2FA)', email: 'gerente@autostudio.io', role: 'GERENTE' },
		{ label: 'Recepción', email: 'recepcion@autostudio.io', role: 'RECEPCION' },
		{ label: 'Mecánico', email: 'mecanico@autostudio.io', role: 'MECANICO' },
		{ label: 'Gestor (RO)', email: 'gestor@autostudio.io', role: 'GESTOR' }
	];
</script>

<svelte:head>
	<title>Iniciar Sesión — NextGen AutoStudio</title>
</svelte:head>

<div class="mx-auto max-w-md px-4 py-12">
	<div class="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-2xl space-y-6">
		<div class="text-center">
			<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
				<LockKeyhole class="h-6 w-6" />
			</div>
			<h1 class="mt-3 text-xl font-extrabold text-white">Acceso Seguro RBAC</h1>
			<p class="mt-1 text-xs text-slate-400">Autenticación por credenciales, OAuth o Passkeys</p>
		</div>

		{#if form?.message}
			<div class="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
				{form.message}
			</div>
		{/if}

		<!-- Atajos de roles para pruebas -->
		<div class="grid grid-cols-2 gap-2">
			{#each quickAccounts as qa}
				<button
					type="button"
					onclick={() => {
						email = qa.email;
						password = 'AutoStudio2026!';
					}}
					class="rounded-xl border border-slate-800 bg-slate-950 px-2.5 py-2 text-left hover:border-cyan-500/50 transition cursor-pointer"
				>
					<p class="text-[11px] font-bold text-cyan-300">{qa.label}</p>
					<p class="truncate text-[10px] text-slate-400">{qa.email}</p>
				</button>
			{/each}
		</div>

		<form method="POST" action="?/password" use:enhance class="space-y-4">
			<input type="hidden" name="next" value={data.next} />
			<div>
				<label class="text-xs text-slate-400" for="email">Correo corporativo</label>
				<input id="email" name="email" type="email" required bind:value={email} class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white" />
			</div>
			<div>
				<label class="text-xs text-slate-400" for="pass">Contraseña</label>
				<input id="pass" name="password" type="password" required bind:value={password} class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white" />
			</div>
			<button type="submit" class="w-full rounded-xl bg-cyan-500 hover:bg-cyan-400 py-2.5 text-sm font-extrabold text-slate-950 transition cursor-pointer">
				Ingresar con Contraseña
			</button>
		</form>

		<div class="relative flex py-1 items-center">
			<div class="flex-grow border-t border-slate-800"></div>
			<span class="flex-shrink mx-3 text-[11px] text-slate-500">O acceso federado / sin contraseña</span>
			<div class="flex-grow border-t border-slate-800"></div>
		</div>

		<div class="grid grid-cols-2 gap-3">
			<form method="POST" action="?/federated" use:enhance>
				<input type="hidden" name="email" value="gerente@autostudio.io" />
				<input type="hidden" name="method" value="OAUTH" />
				<input type="hidden" name="next" value={data.next} />
				<button type="submit" class="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 hover:border-cyan-400 py-2.5 text-xs font-semibold text-slate-200 cursor-pointer">
					<Shield class="h-3.5 w-3.5 text-amber-400" /> OAuth (Gerente)
				</button>
			</form>
			<form method="POST" action="?/federated" use:enhance>
				<input type="hidden" name="email" value="gerente@autostudio.io" />
				<input type="hidden" name="method" value="PASSKEY" />
				<input type="hidden" name="next" value={data.next} />
				<button type="submit" class="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 hover:border-emerald-400 py-2.5 text-xs font-semibold text-slate-200 cursor-pointer">
					<Fingerprint class="h-3.5 w-3.5 text-emerald-400" /> Passkey Hardware
				</button>
			</form>
		</div>

		<div class="text-center">
			<a href="/recuperar" class="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-300">
				<KeyRound class="h-3.5 w-3.5" /> ¿Olvidaste tu contraseña? Recuperar acceso
			</a>
		</div>
	</div>
</div>

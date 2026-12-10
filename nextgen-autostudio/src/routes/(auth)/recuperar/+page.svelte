<script lang="ts">
	import { enhance } from '$app/forms';
	import { KeyRound, ArrowLeft } from 'lucide-svelte';

	let { form } = $props();
</script>

<svelte:head>
	<title>Recuperar Acceso — NextGen AutoStudio</title>
</svelte:head>

<div class="mx-auto max-w-md px-4 py-12">
	<div class="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-2xl space-y-5">
		<div class="text-center">
			<KeyRound class="mx-auto h-10 w-10 text-cyan-400" />
			<h1 class="mt-3 text-xl font-extrabold text-white">Recuperar Contraseña</h1>
			<p class="mt-1 text-xs text-slate-400">Solicita un token seguro de restablecimiento auditado.</p>
		</div>

		{#if form?.message}
			<div class="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-200">
				{form.message}
			</div>
		{/if}

		<form method="POST" action="?/recover" use:enhance class="space-y-4">
			<div>
				<label class="text-xs text-slate-400" for="rec-email">Correo corporativo</label>
				<input id="rec-email" name="email" type="email" required class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white" />
			</div>
			<button type="submit" class="w-full rounded-xl bg-cyan-500 hover:bg-cyan-400 py-2.5 text-sm font-extrabold text-slate-950 cursor-pointer">
				Enviar Enlace de Recuperación
			</button>
		</form>

		<div class="text-center">
			<a href="/login" class="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-300">
				<ArrowLeft class="h-3.5 w-3.5" /> Volver al inicio de sesión
			</a>
		</div>
	</div>
</div>

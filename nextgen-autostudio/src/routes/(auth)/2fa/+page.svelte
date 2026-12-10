<script lang="ts">
	import { enhance } from '$app/forms';
	import { ShieldCheck, Smartphone } from 'lucide-svelte';

	let { data, form } = $props();
	let mode = $state<'TOTP' | 'SMS'>('TOTP');
	let code = $state('');
</script>

<svelte:head>
	<title>Verificación 2FA — NextGen AutoStudio</title>
</svelte:head>

<div class="mx-auto max-w-md px-4 py-12">
	<div class="rounded-3xl border border-amber-500/30 bg-slate-900/90 p-6 sm:p-8 shadow-2xl space-y-5">
		<div class="text-center">
			<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
				<ShieldCheck class="h-6 w-6" />
			</div>
			<h1 class="mt-3 text-xl font-extrabold text-white">Autenticación en 2 Pasos (2FA)</h1>
			<p class="mt-1 text-xs text-slate-400">
				Cuenta: <strong class="text-slate-200">{data.email}</strong> ({data.role})
			</p>
		</div>

		{#if form?.message}
			<div class="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
				{form.message}
			</div>
		{/if}

		<div class="grid grid-cols-2 gap-2">
			<button
				type="button"
				onclick={() => (mode = 'TOTP')}
				class="rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer {mode === 'TOTP' ? 'border-amber-400 bg-amber-500/15 text-amber-300' : 'border-slate-800 bg-slate-950 text-slate-400'}"
			>
				Google Authenticator
			</button>
			<button
				type="button"
				onclick={() => (mode = 'SMS')}
				class="rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1 {mode === 'SMS' ? 'border-amber-400 bg-amber-500/15 text-amber-300' : 'border-slate-800 bg-slate-950 text-slate-400'}"
			>
				<Smartphone class="h-3.5 w-3.5" /> SMS OTP
			</button>
		</div>

		<div class="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 text-[11px] text-cyan-200">
			{#if mode === 'TOTP'}
				Código TOTP actual (Sandbox): <strong class="font-mono text-sm">{data.devTotpHint}</strong> (o <code>202600</code>)
			{:else}
				Código SMS enviado (Sandbox): <strong class="font-mono text-sm">849201</strong>
			{/if}
		</div>

		<form method="POST" action="?/verify" use:enhance class="space-y-4">
			<input type="hidden" name="mode" value={mode} />
			<input type="hidden" name="next" value={data.next} />
			<div>
				<label class="text-xs text-slate-400" for="code">Código de 6 dígitos</label>
				<input
					id="code"
					name="code"
					type="text"
					inputmode="numeric"
					maxlength="6"
					required
					bind:value={code}
					placeholder="000000"
					class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center font-mono text-xl tracking-[0.4em] text-white"
				/>
			</div>
			<button type="submit" class="w-full rounded-xl bg-amber-500 hover:bg-amber-400 py-2.5 text-sm font-extrabold text-slate-950 cursor-pointer">
				Verificar y Entrar al Backoffice
			</button>
		</form>
	</div>
</div>

<script lang="ts">
	import { enhance } from '$app/forms';
	import { Receipt, Lock, FileDown, Globe2, ShieldCheck } from 'lucide-svelte';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Facturación Multi-País — AutoStudio</title>
</svelte:head>

<div class="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<span class="text-[11px] font-bold uppercase tracking-wider text-amber-400">Capa 3 • Cumplimiento Tributario Extensible</span>
			<h1 class="text-2xl font-extrabold text-white flex items-center gap-2">
				<Receipt class="h-6 w-6 text-amber-400" /> Facturación Legal Multi-País
			</h1>
			<p class="text-xs text-slate-400 mt-1">
				Adaptadores fiscales desacoplados: Veri*factu & TicketBAI (España), ARCA/AFIP (Argentina) y estándar VAT internacional.
			</p>
		</div>
		{#if data.isReadOnly}
			<span class="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200">
				<Lock class="h-3.5 w-3.5" /> Perfil GESTOR Contable (Solo Lectura)
			</span>
		{/if}
	</div>

	{#if form?.issued}
		<div class="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200">
			Factura legal <strong>{form.invoiceNumber}</strong> emitida bajo <strong>{form.regimeLabel}</strong> ({form.complianceTag}).
		</div>
	{/if}

	{#if !data.isReadOnly}
		<form method="POST" action="?/issueInvoice" use:enhance class="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
			<h2 class="text-sm font-bold text-white flex items-center gap-2">
				<Globe2 class="h-4 w-4 text-cyan-400" /> Emitir Nueva Factura Fiscal Encadenada
			</h2>
			<div class="grid gap-4 sm:grid-cols-2">
				<div>
					<label class="text-xs text-slate-400" for="wo">Orden con ítems aprobados</label>
					<select id="wo" name="workOrderId" class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white">
						{#each data.billableOrders as bo}
							<option value={bo.id}>
								{bo.order_number} ({bo.plate}) — {bo.customer_name} • Base ${Number(bo.approved_subtotal).toFixed(2)}
							</option>
						{/each}
					</select>
				</div>
				<div>
					<label class="text-xs text-slate-400" for="reg">Régimen Fiscal / País</label>
					<select id="reg" name="regime" class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white">
						{#each data.regimes as reg}
							<option value={reg.regime}>{reg.label}</option>
						{/each}
					</select>
				</div>
			</div>
			<button type="submit" class="rounded-xl bg-amber-500 hover:bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 cursor-pointer">
				Firmar y Emitir Comprobante Legal
			</button>
		</form>
	{/if}

	<div class="space-y-3">
		{#each data.invoices as inv}
			<div class="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-4">
				<div class="space-y-1">
					<div class="flex items-center gap-2">
						<span class="text-sm font-extrabold text-white">{inv.invoice_number}</span>
						<span class="rounded bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 text-[10px] font-bold text-cyan-300">{inv.regime}</span>
						<span class="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">{inv.status}</span>
					</div>
					<p class="text-xs text-slate-300">
						Orden {inv.order_number} ({inv.plate}) • Cliente: {inv.customer_name} (ID Fiscal: {inv.customer_tax_id})
					</p>
					<p class="font-mono text-[10px] text-slate-500 flex items-center gap-1">
						<ShieldCheck class="h-3 w-3 text-emerald-400" /> Huella Fiscal: {String(inv.fiscal_hash).slice(0, 36)}...
					</p>
				</div>
				<div class="flex items-center gap-4">
					<div class="text-right">
						<p class="text-[11px] text-slate-400">IVA {Math.round(Number(inv.tax_rate) * 100)}%: ${Number(inv.tax_amount).toFixed(2)}</p>
						<p class="text-lg font-black text-white">${Number(inv.total).toFixed(2)}</p>
					</div>
					<a
						href="/api/admin/invoices/{inv.id}/pdf"
						class="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 px-3.5 py-2 text-xs font-bold text-slate-200 transition"
					>
						<FileDown class="h-4 w-4" /> PDF
					</a>
				</div>
			</div>
		{/each}
	</div>
</div>

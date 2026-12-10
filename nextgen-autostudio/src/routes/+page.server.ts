import QRCode from 'qrcode';
import { getDemoCustomerTokens } from '$lib/server/db/seed';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const demoTokens = getDemoCustomerTokens();
	const customerPortals = await Promise.all(
		demoTokens.map(async (entry) => {
			const portalPath = `/reparacion/${entry.token}`;
			const fullUrl = `${url.origin}${portalPath}`;
			const qrDataUrl = await QRCode.toDataURL(fullUrl, {
				margin: 1,
				width: 180,
				color: { dark: '#0f172a', light: '#ffffff' }
			});
			const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
				`Hola ${entry.customerName}, sigue en vivo la reparación de tu vehículo (${entry.plate}) en NextGen AutoStudio: ${fullUrl}`
			)}`;
			return {
				...entry,
				portalPath,
				qrDataUrl,
				whatsappUrl
			};
		})
	);

	return {
		customerPortals
	};
};

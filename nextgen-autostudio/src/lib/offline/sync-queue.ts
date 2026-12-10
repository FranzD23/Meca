export interface OfflineQueuedMutation {
	id: string;
	endpoint: string;
	method: 'POST' | 'PATCH';
	body: Record<string, unknown>;
	label: string;
	createdAt: string;
}

const STORAGE_KEY = 'nextgen_autostudio_offline_queue_v1';

export function getOfflineQueue(): OfflineQueuedMutation[] {
	if (typeof window === 'undefined') return [];
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		return raw ? (JSON.parse(raw) as OfflineQueuedMutation[]) : [];
	} catch {
		return [];
	}
}

export function enqueueOfflineMutation(
	mutation: Omit<OfflineQueuedMutation, 'id' | 'createdAt'>
): OfflineQueuedMutation[] {
	const current = getOfflineQueue();
	const entry: OfflineQueuedMutation = {
		...mutation,
		id: `off_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
		createdAt: new Date().toISOString()
	};
	const updated = [...current, entry];
	if (typeof window !== 'undefined') {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
	}
	return updated;
}

export async function flushOfflineQueue(): Promise<{ synced: number; remaining: OfflineQueuedMutation[] }> {
	const queue = getOfflineQueue();
	if (queue.length === 0 || (typeof navigator !== 'undefined' && !navigator.onLine)) {
		return { synced: 0, remaining: queue };
	}

	const remaining: OfflineQueuedMutation[] = [];
	let synced = 0;

	for (const item of queue) {
		try {
			const res = await fetch(item.endpoint, {
				method: item.method,
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(item.body)
			});
			if (res.ok) {
				synced += 1;
			} else {
				remaining.push(item);
			}
		} catch {
			remaining.push(item);
		}
	}

	if (typeof window !== 'undefined') {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
	}

	return { synced, remaining };
}

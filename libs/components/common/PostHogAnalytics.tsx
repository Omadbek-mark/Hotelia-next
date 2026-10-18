import { useEffect } from 'react';
import { useRouter } from 'next/router';
import type { PostHog } from 'posthog-js';
import {
	BOOKING_ANALYTICS_EVENT,
	isBookingAnalyticsEvent,
	analyticsConfig,
	analyticsPath,
} from '../../analytics/posthog';

export default function PostHogAnalytics() {
	const router = useRouter();
	useEffect(() => {
		const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
		const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
		if (process.env.NODE_ENV !== 'production' || !token || !host || !router.isReady) return;

		let disposed = false;
		let removeListener: (() => void) | undefined;
		let readyClient: PostHog | undefined;
		const queued: { event: string; path: string }[] = [];
		const captureBooking = (event: string, path: string) => {
			try {
				readyClient?.capture(event, { $current_url: `${window.location.origin}${path}` });
			} catch {
				/* Optional analytics must never interrupt booking. */
			}
		};
		const onBooking = (event: Event) => {
			const name = (event as CustomEvent<unknown>).detail;
			const path = analyticsPath(window.location.href);
			if (!isBookingAnalyticsEvent(name) || !path) return;
			if (readyClient) captureBooking(name, path);
			else {
				if (queued.length === 20) queued.shift();
				queued.push({ event: name, path });
			}
		};
		window.addEventListener(BOOKING_ANALYTICS_EVENT, onBooking);
		// Load analytics after hydration. A blocked analytics service must not stop the site.
		void import('posthog-js')
			.then(({ default: posthog }) => {
				if (disposed) return;
				posthog.init(token, {
					...analyticsConfig(window.location.origin, () => window.location.href),
					api_host: host,
					loaded: () => {
						if (disposed) return;
						readyClient = posthog;
						capturePage(window.location.href);
						queued.splice(0).forEach(({ event, path }) => captureBooking(event, path));
					},
				});
				function capturePage(url: string) {
					const path = analyticsPath(url);
					if (path) posthog.capture('$pageview', { $current_url: `${window.location.origin}${path}` });
				}
				const onRoute = (url: string) => capturePage(url);
				router.events.on('routeChangeComplete', onRoute);
				removeListener = () => router.events.off('routeChangeComplete', onRoute);
			})
			.catch(() => {
				// Analytics is optional; network/ad-blocker failures must not affect browsing.
			});
		return () => {
			disposed = true;
			removeListener?.();
			window.removeEventListener(BOOKING_ANALYTICS_EVENT, onBooking);
			queued.length = 0;
			readyClient = undefined;
		};
	}, [router.isReady, router.events]);
	return null;
}

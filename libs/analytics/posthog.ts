import type { PostHogConfig } from 'posthog-js';

// Private account, owner, admin and support pages stay outside analytics.
// Booking progress uses explicit events on the public hotel detail page only.
const publicPaths = new Set([
	'/',
	'/hotel',
	'/hotel/detail',
	'/hotel-owner',
	'/hotel-owner/detail',
	'/journal',
	'/about',
]);

export const BOOKING_ANALYTICS_EVENT = 'hotelia:booking-analytics';
const bookingEvents = [
	'room_selected',
	'booking_review_opened',
	'booking_review_closed',
	'booking_login_required',
	'booking_validation_failed',
	'booking_request_started',
	'booking_request_succeeded',
	'booking_request_failed',
] as const;
export type BookingAnalyticsEvent = typeof bookingEvents[number];

export function isBookingAnalyticsEvent(value: unknown): value is BookingAnalyticsEvent {
	return typeof value === 'string' && (bookingEvents as readonly string[]).includes(value);
}

// No payload argument: IDs, dates, prices, credentials and error messages cannot
// accidentally be passed through the booking instrumentation.
export function captureBookingEvent(event: BookingAnalyticsEvent) {
	if (typeof window === 'undefined') return;
	window.dispatchEvent(new window.CustomEvent(BOOKING_ANALYTICS_EVENT, { detail: event }));
}

const bookingMetadata = new Set([
	'$current_url',
	'$pathname',
	'token',
	'distinct_id',
	'$session_id',
	'$window_id',
	'$device_type',
	'$browser',
	'$browser_version',
	'$os',
	'$os_version',
	'$lib',
	'$lib_version',
	'$screen_height',
	'$screen_width',
	'$viewport_height',
	'$viewport_width',
	'$process_person_profile',
	'$is_identified',
]);

export function analyticsPath(url: string): string | null {
	try {
		const path = new URL(url, 'https://hotelia.uz').pathname.replace(/\/$/, '') || '/';
		const withoutLocale = path.replace(/^\/(en|ru|uz|kr)(?=\/|$)/, '') || '/';
		return publicPaths.has(withoutLocale) ? path : null;
	} catch {
		return null;
	}
}

export function analyticsConfig(origin: string, currentUrl: () => string): Partial<PostHogConfig> {
	return {
		capture_pageview: false,
		capture_pageleave: false,
		autocapture: false,
		capture_dead_clicks: false,
		capture_exceptions: false,
		capture_performance: false,
		person_profiles: 'never',
		save_referrer: false,
		save_campaign_params: false,
		disable_surveys: true,
		advanced_disable_feature_flags: true,
		// Enable replay separately after reviewing project privacy/retention settings.
		disable_session_recording: true,
		enable_recording_console_log: false,
		session_recording: {
			maskAllInputs: true,
			maskTextSelector: '*',
			blockSelector: '.h-chat, [data-posthog-private], input[type="hidden"], input[type="file"]',
			recordHeaders: false,
			recordBody: false,
			maskCapturedNetworkRequestFn: () => null,
		},
		property_denylist: ['$initial_current_url', '$initial_referrer', '$initial_referring_domain'],
		before_send: (event) => {
			// An explicit allowlist also prevents remote project settings from enabling
			// unexpected events or sending private routes/query strings.
			if (!event || !analyticsPath(currentUrl())) return null;
			const booking = isBookingAnalyticsEvent(event.event);
			if (event.event !== '$pageview' && !booking) return null;
			const path = analyticsPath(String(event.properties.$current_url ?? ''));
			if (!path) return null;
			if (booking) {
				const currentPath = analyticsPath(currentUrl())?.replace(/^\/(en|ru|uz|kr)(?=\/|$)/, '');
				const eventPath = path.replace(/^\/(en|ru|uz|kr)(?=\/|$)/, '');
				if (currentPath !== '/hotel/detail' || eventPath !== '/hotel/detail') return null;
				for (const key of Object.keys(event.properties)) {
					if (!bookingMetadata.has(key)) delete event.properties[key];
				}
			}
			event.properties.$current_url = `${origin}${path}`;
			event.properties.$pathname = path;
			delete event.properties.$referrer;
			delete event.properties.$set;
			delete event.properties.$set_once;
			return event;
		},
	};
}

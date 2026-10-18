# PostHog integration

The optional browser SDK loads after hydration in production only. Both
`NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` must be set at
build time. Without them, analytics stays disabled; development traffic is not
sent. A blocked SDK must not interrupt browsing or booking.

## Production configuration

The Hotelia project uses PostHog Cloud. The project token and ingestion/API host
are configured in Coolify for `hotelia-next`, available **during build**. Use the
host for the project's region, not its dashboard URL. Never use a personal API
key as a browser variable. Changes to either value require rebuilding the image.
The initial production integration received a `$pageview` during verification.

## Capture scope and privacy

Public routes send explicit anonymous `$pageview` events on initial load and
Pages Router navigation. Account, owner, admin, support and unknown routes are
excluded. Query strings and fragments are stripped. Member identities, contact
information, inputs, chat messages, search queries, referrers and campaign
parameters are not explicitly sent.

Booking progress is captured with the explicit event names below, only on
`/hotel/detail` (including en/ru/uz/kr locale prefixes). Events contain no booking
payload: no hotel/room/booking/member IDs, stay dates, guest counts, prices,
request IDs or raw error messages. Booking events retain only an allowlist of
SDK/session/device metadata and the sanitized page path. Random anonymous SDK
identifiers connect steps within a browsing session; no `identify` call is made.

`before_send` rejects unknown events and private-route events. Person profile
processing, autocapture, session replay, exception capture, performance capture,
surveys and feature flags remain disabled. This change adds business outcome
events, not automatic recording of private pages or error stack traces.

Replay masking remains prepared (inputs/text masked, chat and hidden/file inputs
blocked, no console/network recording). Enabling replay is a separate change.

## Booking events

| Event | Trigger |
| --- | --- |
| `room_selected` | The visitor clicks Select room on an eligible room. |
| `booking_review_opened` | The booking review dialog opens, on mobile or desktop. Rerenders do not repeat it. |
| `booking_review_closed` | The visitor closes review without a successful receipt. Closing after success does not count as abandonment. |
| `booking_login_required` | A guest tries to request and is directed to login. No booking request is sent. |
| `booking_validation_failed` | The request is blocked locally by invalid stay/availability. |
| `booking_request_started` | A valid authenticated request begins, after the double-submit guard. |
| `booking_request_succeeded` | The backend returns the booking receipt for the current member. |
| `booking_request_failed` | An attempted request fails. No raw failure details are included. |

Retries produce another started event and their actual outcome; success is never
inferred from a click. A failed request can be ambiguous, so a failed event does
not prove that the server created no booking. The existing idempotency request
ID is reused by booking logic but is never sent to PostHog.

The UI dispatches event names without a data payload. The analytics component
buffers at most 20 events while the SDK initializes, then flushes them. It removes
listeners and clears the temporary buffer on unmount. The privacy filter remains
the final gate. No backend or authentication behavior is changed.

## PostHog’da qanday ko‘riladi?

Yangi kod deploy bo‘lgandan keyin hodisalar kelishni boshlaydi; eski tashriflar
uchun bron hodisalarini orqaga qarab tiklab bo‘lmaydi.

Product Analytics’da Funnel yarating va quyidagi ketma-ketlikni qo‘shing:

1. `room_selected` — xona tanlandi.
2. `booking_review_opened` — bron oynasi ochildi.
3. `booking_request_started` — so‘rov yuborish boshlandi.
4. `booking_request_succeeded` — backend bron natijasini qaytardi.

Barcha bosqichlar bitta tashrif ichida o‘tishini tekshirish uchun session bo‘yicha
funnel sozlamasidan foydalaning. Foydalanuvchi login uchun boshqa sahifaga o‘tib,
keyin qaytishi mumkinligini natijani talqin qilishda hisobga oling.

Alohida Trends’da `booking_request_failed`, `booking_validation_failed` va
`booking_login_required`ni kuzating. Sana oralig‘ini Today yoki Last 7 days
qilib tanlash mumkin. `booking_review_closed` foydalanuvchi oynani o‘zi yopganini
bildiradi; bu sahifadan umuman chiqib ketgan barcha odamlar soni emas.

Hodisa soni har doim bronlar soniga teng emas: odam qayta urinishi mumkin.
Tasdiqlangan bronlar va ularning holati uchun asosiy manba backend/database bo‘lib
qoladi. Analytics trafikni bloklaydigan brauzerlar sabab to‘liq audit jurnali emas.

## Verification

Run `node --test scripts/tests/posthog-privacy.test.cjs scripts/tests/posthog-lifecycle.test.cjs`,
relevant booking UI regression tests, `npm run typecheck` and `npm run build`.
Verify receipt/error/retry and double-click behavior with mocked requests; do not
create live production bookings as a smoke test. Live event delivery can only be
confirmed after deployment. No dashboard or saved funnel is created by this code.

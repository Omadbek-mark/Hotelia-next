import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { IconButton, Popover } from '@mui/material';
import { useRouter } from 'next/router';
import { useMemo, useState } from 'react';
import { useHoteliaTranslation } from '../../hooks/useHoteliaTranslation';

const intlLocales: Record<string, string> = { en: 'en-GB', ru: 'ru-RU', uz: 'uz-Latn-UZ', kr: 'ko-KR' };
const DAY = 86400000;

/** Calendar dates are plain YYYY-MM-DD strings; UTC keeps them stable in every browser time zone. */
const toTime = (value: string) => Date.UTC(+value.slice(0, 4), +value.slice(5, 7) - 1, +value.slice(8, 10));
const toValue = (time: number) => new Date(time).toISOString().slice(0, 10);
const isDate = (value?: string) => !!value && /^\d{4}-\d{2}-\d{2}$/.test(value);

export function nightsBetween(checkIn?: string, checkOut?: string) {
	return isDate(checkIn) && isDate(checkOut) ? Math.round((toTime(checkOut!) - toTime(checkIn!)) / DAY) : 0;
}

function monthDays(year: number, month: number) {
	const first = Date.UTC(year, month, 1);
	const offset = (new Date(first).getUTCDay() + 6) % 7; // Monday first
	const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
	return [
		...Array.from({ length: offset }, () => null),
		...Array.from({ length: count }, (_, index) => toValue(first + index * DAY)),
	];
}

export default function DateRangeField({
	checkIn,
	checkOut,
	min,
	onChange,
	label = 'Dates',
	names = ['checkIn', 'checkOut'],
	className = '',
}: {
	checkIn: string;
	checkOut: string;
	min: string;
	onChange: (checkIn: string, checkOut: string) => void;
	label?: string;
	names?: [string, string];
	className?: string;
}) {
	const tr = useHoteliaTranslation();
	const { locale = 'en' } = useRouter();
	const intl = intlLocales[locale] || 'en-GB';
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const start = isDate(checkIn) ? checkIn : '';
	const end = isDate(checkOut) ? checkOut : '';
	const [view, setView] = useState(() => {
		const base = new Date(toTime(start || min));
		return { year: base.getUTCFullYear(), month: base.getUTCMonth() };
	});
	const formatDay = useMemo(
		() => new Intl.DateTimeFormat(intl, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }),
		[intl],
	);
	const formatMonth = useMemo(
		() => new Intl.DateTimeFormat(intl, { month: 'long', year: 'numeric', timeZone: 'UTC' }),
		[intl],
	);
	const weekdays = useMemo(() => {
		const format = new Intl.DateTimeFormat(intl, { weekday: 'narrow', timeZone: 'UTC' });
		return Array.from({ length: 7 }, (_, index) => format.format(Date.UTC(2024, 0, 1 + index)));
	}, [intl]);
	const nights = nightsBetween(start, end);
	const summary = start
		? `${formatDay.format(toTime(start))} → ${end ? formatDay.format(toTime(end)) : tr('Departure')}`
		: tr('Add dates');
	const open = (element: HTMLElement) => {
		const base = new Date(toTime(start || min));
		setView({ year: base.getUTCFullYear(), month: base.getUTCMonth() });
		setAnchor(element);
	};
	const pick = (day: string) => {
		if (!start || end || day <= start) onChange(day, '');
		else {
			onChange(start, day);
			setAnchor(null);
		}
	};
	const shift = (step: number) =>
		setView(({ year, month }) => {
			const next = new Date(Date.UTC(year, month + step, 1));
			return { year: next.getUTCFullYear(), month: next.getUTCMonth() };
		});
	const atFirstMonth = Date.UTC(view.year, view.month, 1) <= Date.UTC(+min.slice(0, 4), +min.slice(5, 7) - 1, 1);
	const months = [0, 1].map((step) => {
		const date = new Date(Date.UTC(view.year, view.month + step, 1));
		return { key: step, year: date.getUTCFullYear(), month: date.getUTCMonth() };
	});
	return (
		<div className={`h-date-range ${className}`}>
			<input type="hidden" name={names[0]} value={start} />
			<input type="hidden" name={names[1]} value={end} />
			<button
				type="button"
				className="h-date-range-trigger"
				aria-haspopup="dialog"
				aria-expanded={!!anchor}
				onClick={(event) => open(event.currentTarget)}
			>
				<span className="h-date-range-label">{tr(label)}</span>
				<span className="h-date-range-value">
					<CalendarMonthOutlinedIcon fontSize="small" />
					<span>{summary}</span>
					{nights > 0 && (
						<small>
							· {nights} {tr(nights === 1 ? 'night' : 'nights')}
						</small>
					)}
				</span>
			</button>
			<Popover
				open={!!anchor}
				anchorEl={anchor}
				onClose={() => setAnchor(null)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
				PaperProps={{ className: 'h-calendar-paper' }}
			>
				<div className="h-calendar" role="dialog" aria-label={tr('Choose stay dates')}>
					<p className="h-calendar-hint" aria-live="polite">
						{!start || end ? tr('Choose your arrival date') : tr('Choose your departure date')}
					</p>
					<div className="h-calendar-nav">
						<IconButton aria-label={tr('Previous month')} disabled={atFirstMonth} onClick={() => shift(-1)}>
							<ChevronLeftIcon />
						</IconButton>
						<IconButton aria-label={tr('Next month')} onClick={() => shift(1)}>
							<ChevronRightIcon />
						</IconButton>
					</div>
					<div className="h-calendar-months">
						{months.map(({ key, year, month }) => (
							<div className="h-calendar-month" key={key}>
								<h3>{formatMonth.format(Date.UTC(year, month, 1))}</h3>
								<div className="h-calendar-grid">
									{weekdays.map((day, index) => (
										<span key={index} className="h-calendar-weekday" aria-hidden="true">
											{day}
										</span>
									))}
									{monthDays(year, month).map((day, index) =>
										day ? (
											<button
												key={day}
												type="button"
												disabled={day < min}
												aria-pressed={day === start || day === end}
												aria-label={formatDay.format(toTime(day))}
												className={[
													'h-calendar-day',
													day === start ? 'is-start' : '',
													day === end ? 'is-end' : '',
													start && end && day > start && day < end ? 'is-between' : '',
												].join(' ')}
												onClick={() => pick(day)}
											>
												{+day.slice(8)}
											</button>
										) : (
											<span key={`blank-${index}`} />
										),
									)}
								</div>
							</div>
						))}
					</div>
					<div className="h-calendar-footer">
						<button type="button" className="h-plain-button" onClick={() => onChange('', '')} disabled={!start}>
							{tr('Clear dates')}
						</button>
						<button type="button" className="h-calendar-done" onClick={() => setAnchor(null)}>
							{tr('Done')}
						</button>
					</div>
				</div>
			</Popover>
		</div>
	);
}

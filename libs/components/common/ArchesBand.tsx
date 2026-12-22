/**
 * Decorative Central Asian skyline (iwan arches and domes) used as the profile cover.
 * Drawn in brand colours; it crops from the centre on narrow cards.
 */
export default function ArchesBand({ className = '' }: { className?: string }) {
	return (
		<svg
			className={`h-arches-band ${className}`}
			viewBox="0 0 1200 150"
			preserveAspectRatio="xMidYMax slice"
			aria-hidden="true"
			focusable="false"
		>
			<rect width="1200" height="150" fill="#EFE6D3" />
			<circle cx="1120" cy="44" r="24" fill="#E9B49B" />
			<rect x="10" y="90" width="70" height="60" fill="#1E3B2F" opacity="0.95" />
			<path d="M24 150V124Q24 109 45 102Q66 109 66 124V150Z" fill="#E9DCC4" />
			<rect x="88" y="72" width="110" height="78" fill="#1E3B2F" opacity="0.8" />
			<path d="M110 150V120Q110 97 143 85Q176 97 176 120V150Z" fill="#E9DCC4" />
			<path d="M110 72A33 31 0 0 1 176 72Z" fill="#A13A22" />
			<rect x="142" y="29" width="3" height="12" fill="#A13A22" />
			<rect x="206" y="90" width="70" height="60" fill="#1E3B2F" opacity="0.9" />
			<path d="M220 150V124Q220 109 241 102Q262 109 262 124V150Z" fill="#E9DCC4" />
			<rect x="284" y="82" width="90" height="68" fill="#1E3B2F" opacity="0.95" />
			<path d="M302 150V123Q302 104 329 94Q356 104 356 123V150Z" fill="#E9DCC4" />
			<rect x="382" y="62" width="150" height="88" fill="#1E3B2F" opacity="0.8" />
			<path d="M412 150V122Q412 90 457 74Q502 90 502 122V150Z" fill="#E9DCC4" />
			<path d="M412 62A45 43 0 0 1 502 62Z" fill="#A13A22" />
			<rect x="456" y="7" width="3" height="12" fill="#A13A22" />
			<rect x="540" y="82" width="90" height="68" fill="#1E3B2F" opacity="0.9" />
			<path d="M558 150V123Q558 104 585 94Q612 104 612 123V150Z" fill="#E9DCC4" />
			<rect x="638" y="90" width="70" height="60" fill="#1E3B2F" opacity="0.95" />
			<path d="M652 150V124Q652 109 673 102Q694 109 694 124V150Z" fill="#E9DCC4" />
			<rect x="716" y="72" width="110" height="78" fill="#1E3B2F" opacity="0.8" />
			<path d="M738 150V120Q738 97 771 85Q804 97 804 120V150Z" fill="#E9DCC4" />
			<path d="M738 72A33 31 0 0 1 804 72Z" fill="#A13A22" />
			<rect x="770" y="29" width="3" height="12" fill="#A13A22" />
			<rect x="834" y="90" width="70" height="60" fill="#1E3B2F" opacity="0.9" />
			<path d="M848 150V124Q848 109 869 102Q890 109 890 124V150Z" fill="#E9DCC4" />
			<rect x="912" y="82" width="90" height="68" fill="#1E3B2F" opacity="0.95" />
			<path d="M930 150V123Q930 104 957 94Q984 104 984 123V150Z" fill="#E9DCC4" />
			<rect x="1010" y="90" width="70" height="60" fill="#1E3B2F" opacity="0.8" />
			<path d="M1024 150V124Q1024 109 1045 102Q1066 109 1066 124V150Z" fill="#E9DCC4" />
			<rect x="1088" y="72" width="110" height="78" fill="#1E3B2F" opacity="0.9" />
			<path d="M1110 150V120Q1110 97 1143 85Q1176 97 1176 120V150Z" fill="#E9DCC4" />
			<path d="M1110 72A33 31 0 0 1 1176 72Z" fill="#A13A22" />
			<rect x="1142" y="29" width="3" height="12" fill="#A13A22" />
			<path d="M0 149H1200" stroke="#1E3B2F" strokeWidth="2" />
		</svg>
	);
}

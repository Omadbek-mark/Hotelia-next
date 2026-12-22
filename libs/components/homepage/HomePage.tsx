import { useHoteliaTranslation } from '../../hooks/useHoteliaTranslation';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import BeachAccessOutlinedIcon from '@mui/icons-material/BeachAccessOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import HotelOutlinedIcon from '@mui/icons-material/HotelOutlined';
import HouseOutlinedIcon from '@mui/icons-material/HouseOutlined';
import { useQuery } from '@apollo/client';
import Link from 'next/link';
import { GET_DISCOVERY_HOTELS, HotelCollection } from '../../../apollo/user/discovery';
import { GET_HOST_DIRECTORY } from '../../../apollo/user/social';
import assets from '../../config/design-assets.json';
import { HotelSort, HotelType } from '../../enums';
import { useHotelLocations } from '../../hooks/useHotelLocations';
import { HotelOwnersInquiry, HotelsInquiry, TotalCounter } from '../../types/contracts';
import { SectionHeading, SiteImage } from '../common/ui';
import PublicLayout from '../layout/PublicLayout';
import SearchBar from '../hotel/SearchBar';
import Hosts, { hostDirectoryInput } from './FeaturedHosts';
import HotelSection from './HotelSection';

const destinations = [
	{ city: 'Naryn', label: 'Naryn', country: 'Kyrgyzstan', subtitle: 'Alpine lakes and nights in a yurt.', image: '/img/hotelia/naryn-son-kul.jpg', alt: 'A yurt and grazing horses on the shore of Son-Kul lake', author: '', source: '', license: '', licenseName: '' },
	{ city: 'Tashkent', label: 'Tashkent', country: 'Uzbekistan', subtitle: 'Courtyards, culture and warm welcomes.', image: '/img/hotelia/tashkent-city.jpg', alt: 'Tashkent skyline and Amir Timur Square', author: 'Guidecity', source: 'https://commons.wikimedia.org/wiki/File:Tashkent_skyline_2019.jpg', license: 'https://creativecommons.org/licenses/by-sa/4.0/', licenseName: 'CC BY-SA 4.0' },
	{ city: 'Almaty', label: 'Almaty', country: 'Kazakhstan', subtitle: 'City rhythms. Mountain horizons.', image: '/img/hotelia/almaty-city.jpg', alt: 'Ascension Cathedral in Almaty', author: 'Radosław Botev / Fundacja Nomos', source: 'https://commons.wikimedia.org/wiki/File:Ascension_Cathedral_Almaty.jpg', license: 'https://creativecommons.org/licenses/by/3.0/pl/', licenseName: 'CC BY 3.0 PL' },
	{ city: 'Bishkek', label: 'Bishkek', country: 'Kyrgyzstan', subtitle: 'Green boulevards. Alpine escapes.', image: '/img/hotelia/bishkek-city.jpg', alt: 'Ala-Too Square in Bishkek', author: 'Emil.akhmatbekov', source: 'https://commons.wikimedia.org/wiki/File:Ala_Too_Square_Bishkek_2021.jpg', license: 'https://creativecommons.org/licenses/by-sa/4.0/', licenseName: 'CC BY-SA 4.0' },
];

const stayTypes = [
	{ type: HotelType.HOTEL, label: 'Hotels', Icon: BusinessOutlinedIcon },
	{ type: HotelType.RESORT, label: 'Resorts', Icon: BeachAccessOutlinedIcon },
	{ type: HotelType.GUEST_HOUSE, label: 'Guest houses', Icon: HouseOutlinedIcon },
	{ type: HotelType.APARTMENT, label: 'Apartments', Icon: ApartmentOutlinedIcon },
	{ type: HotelType.HOSTEL, label: 'Hostels', Icon: HotelOutlinedIcon },
];

/** Live counts only: a figure that has not loaded (or is zero) is not shown. */
function HeroStats() {
	const tr = useHoteliaTranslation();
	const { locations } = useHotelLocations();
	const stays = useQuery<{ getHotels: HotelCollection }, { input: HotelsInquiry }>(GET_DISCOVERY_HOTELS, {
		variables: { input: { page: 1, limit: 1, sort: HotelSort.NEWEST } },
	});
	const hosts = useQuery<{ getHotelOwners: { metaCounter: TotalCounter[] } }, { input: HotelOwnersInquiry }>(
		GET_HOST_DIRECTORY,
		{ variables: { input: hostDirectoryInput } },
	);
	const stats = [
		{ value: stays.data?.getHotels.metaCounter[0]?.total || 0, label: 'stays' },
		{ value: new Set(locations.map(({ country }) => country)).size, label: 'countries' },
		{ value: hosts.data?.getHotelOwners.metaCounter[0]?.total || 0, label: 'hosts' },
	].filter(({ value }) => value > 0);
	return stats.length ? (
		<dl className="h-hero-stats">
			{stats.map(({ value, label }) => (
				<div key={label}>
					<dt>{tr(label)}</dt>
					<dd>{value.toLocaleString('en-US')}</dd>
				</div>
			))}
		</dl>
	) : null;
}

function PopularDestinations() {
	const tr = useHoteliaTranslation();
	const { locations } = useHotelLocations();
	return locations.length ? (
		<nav className="h-popular-destinations" aria-label={tr('Popular destinations')}>
			<span>{tr('Popular:')}</span>
			{locations.slice(0, 6).map(({ city }) => (
				<Link key={city} href={{ pathname: '/hotel', query: { destination: city } }}>
					{tr(city)}
				</Link>
			))}
		</nav>
	) : null;
}

export default function Home() {
	const tr = useHoteliaTranslation();
	const [featured, ...others] = destinations;
	const destinationCard = (destination: (typeof destinations)[number], large = false) => (
		<Link
			key={destination.city}
			className={`h-destination-card${large ? ' h-destination-card--large' : ''}`}
			href={`/hotel?destination=${destination.city}`}
		>
			<SiteImage src={destination.image} alt={destination.alt} />
			<span className="h-destination-label">
				<strong>{tr(destination.label)}</strong>
				<small>
					{tr(destination.country)}
					{large && <> · {tr(destination.subtitle)}</>}
				</small>
			</span>
		</Link>
	);
	return (
		<PublicLayout title="Find your next stay">
			<div className="h-home">
				<section className="h-container h-hero">
					<div className="h-hero-copy">
						<span className="h-eyebrow">{tr('Boutique stays · Central Asia')}</span>
						<h1>{tr('Some places stay with you.')}</h1>
						<p>{tr('Hand-picked hotels and guest houses across Uzbekistan, Kazakhstan and Kyrgyzstan.')}</p>
						<HeroStats />
					</div>
					<div className="h-hero-media">
						<SiteImage src={assets.home} alt={tr('The Kalyan minaret above the old town of Bukhara')} eager />
					</div>
				</section>
				<div className="h-container h-hero-search">
					<SearchBar />
					<PopularDestinations />
				</div>
				<HotelSection title="Featured stays" eyebrow="Worth discovering" sort={HotelSort.MOST_VIEWED} />
				<section className="h-section h-container h-destinations">
					<SectionHeading eyebrow={tr('A change of scenery')} title={tr('Where to next?')} />
					<div className="h-destination-bento">
						{destinationCard(featured, true)}
						<div className="h-destination-stack">
							{others.map((destination) => destinationCard(destination))}
							<Link className="h-destination-card h-destination-card--all" href="/hotel">
								<span className="h-destination-label">
									<strong>{tr('All destinations')}</strong>
									<small>{tr('Uzbekistan, Kazakhstan and Kyrgyzstan')}</small>
								</span>
								<ArrowForwardIcon aria-hidden="true" />
							</Link>
						</div>
					</div>
					<details className="h-destination-credits">
						<summary>{tr('Photo credits')}</summary>
						{destinations.filter(destination => destination.source).map(destination => <p key={destination.city}><a href={destination.source} target="_blank" rel="noreferrer">{destination.city} — {destination.author}</a> · <a href={destination.license} target="_blank" rel="noreferrer">{destination.licenseName}</a></p>)}
					</details>
				</section>
				<section className="h-section h-container h-stay-types">
					<SectionHeading title={tr('Stay your way')} />
					<div className="h-stay-type-grid">
						{stayTypes.map(({ type, label, Icon }) => (
							<Link key={type} href={{ pathname: '/hotel', query: { hotelType: type } }}>
								<Icon aria-hidden="true" />
								<span>{tr(label)}</span>
							</Link>
						))}
					</div>
				</section>
				<Hosts />
				<section className="h-container">
					<div className="h-home-story">
						<div>
							<span className="h-eyebrow">{tr('A little farther. A little closer.')}</span>
							<h2>{tr('Every stay tells its own story.')}</h2>
							<p>{tr('Find somewhere that feels like you.')}</p>
						</div>
						<Link className="h-story-link" href="/journal">
							{tr('Explore the journal')} <ArrowForwardIcon fontSize="small" />
						</Link>
					</div>
				</section>
			</div>
		</PublicLayout>
	);
}

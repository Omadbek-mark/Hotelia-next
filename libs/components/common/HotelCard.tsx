import { useHoteliaTranslation } from '../../hooks/useHoteliaTranslation';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import Link from 'next/link';
import type { HotelCardData } from '../../../apollo/user/discovery';
import { formatUsd, SiteImage } from './ui';
import { useHotelFavorite } from '../../hooks/useHotelFavorite';

const labels: Record<string, string> = {
	WIFI: 'Wi-Fi',
	POOL: 'Pool',
	PARKING: 'Parking',
	BREAKFAST: 'Breakfast',
	GYM: 'Gym',
	SPA: 'Spa',
	AIR_CONDITIONING: 'Air conditioning',
	RESTAURANT: 'Restaurant',
};

export default function HotelCard({
	hotel,
	onFavorite,
	saving = false,
	stayQuery = {},
}: {
	hotel: HotelCardData;
	onFavorite?: (hotel: HotelCardData) => void;
	saving?: boolean;
	stayQuery?: Record<string, string>;
}) {
	const tr = useHoteliaTranslation();
	const favorite = useHotelFavorite();
	const href = { pathname: '/hotel/detail', query: { ...stayQuery, hotelId: hotel._id } };
	const saved = !!hotel.isFavorite;
	const pending = onFavorite ? saving : favorite.pending;
	return (
		<article className="h-card h-hotel-card">
			<div className="h-card-photo">
				<Link href={href} aria-label={`View ${hotel.hotelName}`} tabIndex={-1}>
					<SiteImage src={hotel.hotelImages[0]} alt={hotel.hotelName} />
				</Link>
				<button
					type="button"
					className={`h-card-save${saved ? ' is-saved' : ''}`}
					onClick={() => (onFavorite ? onFavorite(hotel) : void favorite.toggle(hotel))}
					disabled={pending}
					aria-pressed={saved}
					aria-label={`${saved ? 'Unsave' : 'Save'} ${hotel.hotelName}`}
					title={tr(saved ? 'Saved' : 'Save stay')}
				>
					{saved ? <FavoriteIcon /> : <FavoriteBorderIcon />}
				</button>
			</div>
			<div className="h-card-body">
				<span className="h-card-location">
					{hotel.hotelCity}, {hotel.hotelCountry}
				</span>
				<h3>
					<Link href={href}>{hotel.hotelName}</Link>
				</h3>
				{hotel.hotelAmenities.length > 0 && (
					<p className="h-card-amenities">
						{hotel.hotelAmenities
							.slice(0, 3)
							.map((amenity) => tr(labels[amenity] || amenity))
							.join(' · ')}
						{hotel.hotelAmenities.length > 3 && ` · +${hotel.hotelAmenities.length - 3}`}
					</p>
				)}
				{!onFavorite && favorite.error && (
					<p className="h-like-error" role="alert">
						{favorite.error}
					</p>
				)}
				<div className="h-card-bottom">
					{hotel.startingPrice != null && (
						<span className="h-price">
							{formatUsd(hotel.startingPrice)} <small>/ {tr('night')}</small>
						</span>
					)}
					{hotel.hotelReviews > 0 && (
						<span className="h-rating" aria-label={`${hotel.hotelRating.toFixed(1)} out of 5, ${hotel.hotelReviews} reviews`}>
							<StarRoundedIcon fontSize="small" />
							{hotel.hotelRating.toFixed(1)}
							<small>({hotel.hotelReviews})</small>
						</span>
					)}
				</div>
			</div>
		</article>
	);
}

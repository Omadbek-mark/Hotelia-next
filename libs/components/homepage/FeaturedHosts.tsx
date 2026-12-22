import { userVar } from '../../../apollo/store';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Skeleton } from '@mui/material';
import { GET_HOST_DIRECTORY, PublicProfile } from '../../../apollo/user/social';
import Link from 'next/link';
import { useHoteliaTranslation } from '../../hooks/useHoteliaTranslation';
import { useViewerRefresh } from '../../hooks/useViewerRefresh';
import { HotelOwnersInquiry, TotalCounter } from '../../types/contracts';
import { Direction } from '../../enums';
import { Button, EmptyState, MemberAvatar, SectionHeading } from '../common/ui';

export const hostDirectoryInput: HotelOwnersInquiry = {
	page: 1,
	limit: 4,
	sort: 'memberRank',
	direction: Direction.DESC,
	search: {},
};
export default function Hosts() {
	const tr = useHoteliaTranslation();
	const user = useReactiveVar(userVar);
	const { data, loading, error, refetch } = useQuery<
		{ getHotelOwners: { list: PublicProfile[]; metaCounter: TotalCounter[] } },
		{ input: HotelOwnersInquiry }
	>(GET_HOST_DIRECTORY, {
		variables: { input: hostDirectoryInput },
		notifyOnNetworkStatusChange: true,
	});
	useViewerRefresh(refetch, true);
	return (
		<section className="h-section h-container">
			<SectionHeading
				eyebrow={tr('People behind the places')}
				title={tr('Meet your hosts')}
				href="/hotel-owner"
				action={tr('All hosts')}
			/>
			{loading && !data ? (
				<div className="h-featured-host-grid">
					{Array.from({ length: 4 }, (_, i) => (
						<Skeleton key={i} variant="rectangular" height={160} />
					))}
				</div>
			) : error ? (
				<EmptyState
					title="Hosts are taking a moment"
					error
					action={
						<Button
							variant="outlined"
							onClick={() => {
								void refetch();
							}}
						>
							Retry
						</Button>
					}
				/>
			) : data?.getHotelOwners.list.length ? (
				<div className="h-featured-host-grid">
					{data.getHotelOwners.list.map((host, index) => {
						const name = host.memberFullName || host.memberNick;
						const role = `${tr('Hotel owner')}${host.memberHotels > 0 ? ` · ${host.memberHotels} ${tr(host.memberHotels === 1 ? 'stay' : 'stays')}` : ''}`;
						return host._id === user._id ? (
							<div className="h-featured-host" key={host._id}>
								<MemberAvatar image={host.memberImage} name={name} tone={index} />
								<span className="h-featured-host-copy">
									<h3>
										<Link href="/account?category=myProfile">{name}</Link>
									</h3>
									<small>{role} · {tr('You')}</small>
								</span>
							</div>
						) : (
							<Link
								className="h-featured-host"
								key={host._id}
								href={{ pathname: '/hotel-owner/detail', query: { ownerId: host._id } }}
							>
								<MemberAvatar image={host.memberImage} name={name} tone={index} />
								<span className="h-featured-host-copy">
									<h3>{name}</h3>
									<small>{role}</small>
								</span>
							</Link>
						);
					})}
				</div>
			) : (
				<EmptyState title="More hosts coming soon" />
			)}
			{!user._id && (
				<div className="h-host-invite">
					<div>
						<strong>{tr('Run a boutique hotel or guest house?')}</strong>
						<p>{tr('List it on Hotelia and welcome travelers from across the region.')}</p>
					</div>
					<Link className="h-host-invite-link" href={{ pathname: '/account/join', query: { as: 'host' } }}>
						{tr('Become a host')}
					</Link>
				</div>
			)}
		</section>
	);
}

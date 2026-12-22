import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { useReactiveVar } from '@apollo/client';
import { useState } from 'react';
import Link from 'next/link';
import { userVar } from '../../../apollo/store';
import type { PublicProfile } from '../../../apollo/user/social';
import { isFollowing } from '../../social/query';
import ArchesBand from './ArchesBand';
import FollowButton from './FollowButton';
import MemberLikeButton from './MemberLikeButton';
import ConnectionsDialog from '../account/ConnectionsDialog';
import { Button, MemberAvatar } from './ui';

type CardMember = Pick<PublicProfile, '_id' | 'memberNick'> &
	Partial<Omit<PublicProfile, 'memberType' | 'memberStatus'>> & { memberType?: string; memberStatus?: string };

/**
 * One member identity in three looks:
 * - `card`: portrait tile for the host directory and shared cards.
 * - `postcard`: horizontal "greetings from" header for public host and member pages.
 * - `cover`: the owner's own My profile header with the arches cover and edit actions.
 * Follow, like and followers/following dialogs behave the same in every look.
 */
export default function ProfileCard({
	member,
	onEdit,
	heading = false,
	profileHref,
	variant = 'card',
	tone = 0,
}: {
	member: CardMember;
	onEdit?: () => void;
	heading?: boolean;
	profileHref?: string;
	variant?: 'card' | 'postcard' | 'cover';
	tone?: number;
	/** @deprecated the portrait look was replaced by the arches band. */
	portrait?: boolean;
}) {
	const user = useReactiveVar(userVar);
	const [network, setNetwork] = useState<'followers' | 'followings' | null>(null);
	const name = member.memberFullName?.trim() || member.memberNick;
	const own = member._id === user._id;
	const host = member.memberType === 'HOTEL_OWNER';
	const role = host ? 'Hotel owner' : member.memberType === 'ADMIN' ? 'Admin' : 'Traveler';
	const publicHref = host ? `/hotel-owner/detail?ownerId=${member._id}` : `/member?memberId=${member._id}`;
	const href = (own ? '/account?category=myProfile' : profileHref) || publicHref;
	const Heading = heading ? 'h1' : 'h2';
	const count = (value?: number) => (value == null ? '—' : value.toLocaleString('en-US'));
	const address = member.memberAddress?.trim();
	const since = member.createdAt ? new Date(member.createdAt).getFullYear() : undefined;
	const bio = member.memberDesc?.trim();
	const fallbackBio = host ? 'The person behind your next stay.' : 'A little farther. A little closer.';
	const avatar = <MemberAvatar image={member.memberImage} name={name} tone={tone} />;
	const identity = (
		<div className="h-person-identity">
			{own || variant !== 'card' ? (
				avatar
			) : (
				<Link href={href} aria-label={`View ${name}'s profile`} tabIndex={-1}>
					{avatar}
				</Link>
			)}
		</div>
	);
	const title = <Heading>{onEdit || (heading && !own) ? name : <Link href={href}>{name}</Link>}</Heading>;
	const action = (
		<div className="h-person-action">
			{own ? (
				onEdit ? (
					<>
						<Link className="h-person-public-link" href={publicHref}>
							<VisibilityOutlinedIcon fontSize="small" /> See public profile
						</Link>
						<Button onClick={onEdit} startIcon={<EditOutlinedIcon />}>
							Edit profile
						</Button>
					</>
				) : (
					<span className="h-person-you">You</span>
				)
			) : (
				<FollowButton memberId={member._id} following={isFollowing(member.meFollowed, user._id, member._id)} />
			)}
		</div>
	);
	const stat = (value: number | undefined, label: string, kind?: 'followers' | 'followings') =>
		kind ? (
			<button type="button" onClick={() => setNetwork(kind)} aria-label={`View ${kind === 'followings' ? 'following' : 'followers'} for ${name}`}>
				<strong>{count(value)}</strong>
				<span>{label}</span>
			</button>
		) : (
			<div aria-label={`${count(value)} ${label.toLowerCase()}`}>
				<strong>{count(value)}</strong>
				<span>{label}</span>
			</div>
		);
	const stats = (
		<div className="h-profile-stats h-person-stats">
			{stat(member.memberViews, 'Views')}
			{stat(member.memberFollowings, 'Following', 'followings')}
			{stat(member.memberFollowers, 'Followers', 'followers')}
		</div>
	);
	const stays = host
		? `${count(member.memberHotels)} hosted ${member.memberHotels === 1 ? 'stay' : 'stays'}`
		: 'Part of the Hotelia community';
	const like = <MemberLikeButton memberId={member._id} name={name} likes={member.memberLikes} records={member.meLiked} />;
	const dialog = network && (
		<ConnectionsDialog memberId={member._id} name={name} kind={network} onClose={() => setNetwork(null)} />
	);

	if (variant === 'cover')
		return (
			<>
				<article className="h-person-card h-person-card--cover">
					<ArchesBand />
					<div className="h-person-cover-row">
						{identity}
						<div className="h-person-body">
							{title}
							<div className="h-person-meta">
								{address && (
									<span className="h-person-address" title={address}>
										<LocationOnOutlinedIcon aria-hidden="true" />
										<span>{address}</span>
									</span>
								)}
								<span className="h-person-role">{role}</span>
								{since && <span>Member since {since}</span>}
							</div>
						</div>
						{action}
					</div>
					<p className={`h-person-bio${bio ? '' : ' h-person-bio--empty'}`}>
						{bio ? bio : `“${fallbackBio}”`}
						{!bio && onEdit && (
							<button type="button" className="h-person-bio-edit" onClick={onEdit}>
								Write your own bio
							</button>
						)}
					</p>
					<div className="h-person-foot">
						{stats}
						<div className="h-person-like-tile">
							{like}
							<span>{stays}</span>
						</div>
					</div>
				</article>
				{dialog}
			</>
		);

	if (variant === 'postcard')
		return (
			<>
				<article className="h-person-card h-person-card--postcard">
					<div className="h-postcard-photo">
						<div className="h-postcard-polaroid">
							{identity}
							{address && <span>{address}</span>}
						</div>
					</div>
					<div className="h-person-body">
						<div className="h-postcard-stamp" aria-label={host ? stays : `${count(member.memberArticles)} stories`}>
							<strong>{count(host ? member.memberHotels : member.memberArticles)}</strong>
							<span>{host ? 'stays hosted' : 'stories'}</span>
						</div>
						<span className="h-postcard-greeting">{address ? `Greetings from ${address},` : 'Greetings,'}</span>
						{title}
						<span className="h-person-role">
							{role}
							{since ? ` · since ${since}` : ''}
						</span>
						<p className={`h-person-bio${bio ? '' : ' h-person-bio--empty'}`}>{bio || fallbackBio}</p>
						{stats}
						<div className="h-person-foot">
							{action}
							{like}
						</div>
					</div>
				</article>
				{dialog}
			</>
		);

	// H4 — portrait tile for the host directory: one large photo or monogram, a few quiet lines of text.
	return (
		<>
			<article className="h-person-card h-person-card--tile">
				<div className="h-person-tile-photo">
					{identity}
					{action}
				</div>
				<div className="h-person-body">
					<div className="h-person-tile-head">
						{title}
						<span>{stays}</span>
					</div>
					<span className="h-person-tile-meta">
						{[role, address].filter(Boolean).join(' · ')}
					</span>
					<div className="h-person-foot">
						{stats}
						{like}
					</div>
				</div>
			</article>
			{dialog}
		</>
	);
}

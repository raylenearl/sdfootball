import { Archive, Bookmark, ExternalLink, MapPin, Plus, Star } from 'lucide-react';
import type { Team, TeamId, Venue } from '../types';
import { SDFN_ARCHIVES_URL, SDFN_SOCIALS, SocialIcon } from './SocialLinks';
import { TeamLogo } from './TeamLogo';

interface LeftRailProps {
  teams: Team[];
  venues: Venue[];
  followedIds: TeamId[];
  savedCount: number;
  selectedTeamId: TeamId | null;
  onSelectTeam: (teamId: TeamId) => void;
  onToggleFollow: (teamId: TeamId) => void;
  onOpenMyTeams: () => void;
  onSelectVenue: (venueName: string) => void;
}

export function LeftRail({
  teams,
  venues,
  followedIds,
  savedCount,
  selectedTeamId,
  onSelectTeam,
  onToggleFollow,
  onOpenMyTeams,
  onSelectVenue,
}: LeftRailProps) {
  const followedTeams = followedIds
    .map((id) => teams.find((t) => t.id === id))
    .filter((t): t is Team => Boolean(t));

  return (
    <aside className="space-y-4 w-full lg:w-[228px] shrink-0">
      <div className="espn-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[#e9eaec] flex items-center justify-between">
          <h2 className="text-[13px] font-bold tracking-tight text-[#151617] font-body">
            My Favorite Teams
          </h2>
          <button
            type="button"
            onClick={onOpenMyTeams}
            className="text-[11px] font-semibold text-[#663333] hover:underline cursor-pointer whitespace-nowrap"
          >
            {followedTeams.length === 0 ? 'Add' : 'Manage'}
          </button>
        </div>

        <ul className="divide-y divide-[#e9eaec]">
          {followedTeams.length === 0 ? (
            <li className="px-4 py-4 space-y-2.5">
              <p className="text-xs text-[#595c60] leading-relaxed">
                No teams selected yet. Choose from all {teams.length} San Diego football teams to pin them here.
              </p>
              <button
                type="button"
                onClick={onOpenMyTeams}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#663333] hover:bg-[#4f2525] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Select Teams
              </button>
            </li>
          ) : (
            followedTeams.map((team) => {
              const isSelected = selectedTeamId === team.id;
              return (
                <li
                  key={team.id}
                  className={`flex items-center justify-between pr-2 transition-colors ${isSelected ? 'bg-[#f6f1f1]' : 'hover:bg-[#f7f8f9]'}`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectTeam(team.id)}
                    className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 text-left min-w-0 cursor-pointer"
                  >
                    <TeamLogo
                      teamId={team.id}
                      code={team.monogram}
                      color={team.primaryColor}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold text-[#151617] truncate">
                        {team.shortName}
                      </div>
                      <div className="text-[11px] text-[#595c60] truncate tabular-nums">
                        {team.league} · {team.record}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(team.id)}
                    aria-label={`Unfollow ${team.name}`}
                    className="p-1.5 text-[#663333] hover:text-[#4f2525] cursor-pointer shrink-0"
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <button
          type="button"
          onClick={onOpenMyTeams}
          className="w-full px-4 py-2.5 border-t border-[#e9eaec] bg-[#fafafa] hover:bg-[#f2f3f5] transition-colors flex items-center justify-between text-xs font-medium text-[#151617] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Bookmark className="w-3.5 h-3.5 text-[#663333]" aria-hidden="true" />
            Saved Stories
          </span>
          <span className="font-mono-num text-[11px] text-[#595c60]">{savedCount}</span>
        </button>
      </div>

      <div className="espn-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[#e9eaec]">
          <h2 className="text-[13px] font-bold tracking-tight text-[#151617] font-body">
            San Diego Football Venues
          </h2>
        </div>
        <ul className="divide-y divide-[#e9eaec]">
          {venues.map((venue) => (
            <li key={venue.id}>
              <button
                type="button"
                onClick={() => onSelectVenue(venue.name)}
                className="w-full px-4 py-2.5 flex items-start gap-2 text-left hover:bg-[#f7f8f9] transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#767a80] mt-0.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[12px] font-medium text-[#151617] truncate">
                    {venue.name}
                  </div>
                  <div className="text-[10.5px] text-[#767a80] truncate">
                    {venue.neighborhood}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="espn-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[#e9eaec]">
          <h2 className="text-[13px] font-bold tracking-tight text-[#151617] font-body">
            Follow SDFN
          </h2>
        </div>
        <ul className="divide-y divide-[#e9eaec]">
          {SDFN_SOCIALS.map((social) => (
            <li key={social.id}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-4 py-2.5 flex items-center gap-2.5 text-left hover:bg-[#f7f8f9] transition-colors group"
              >
                <span className="w-7 h-7 rounded-md bg-[#f2f3f5] group-hover:bg-[#663333] text-[#45484c] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <SocialIcon id={social.id} className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-[#595c60]">
                    {social.platform}
                  </div>
                  <div className="text-[12px] font-medium text-[#151617] group-hover:text-[#663333] truncate">
                    {social.handle}
                  </div>
                </div>
              </a>
            </li>
          ))}
          <li>
            <a
              href={SDFN_ARCHIVES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full px-4 py-2.5 flex items-center gap-2.5 text-left hover:bg-[#f7f8f9] transition-colors group"
            >
              <span className="w-7 h-7 rounded-md bg-[#f2f3f5] group-hover:bg-[#663333] text-[#45484c] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <Archive className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-[#595c60] flex items-center gap-1">
                  <span>Blogger Site</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-70" aria-hidden="true" />
                </div>
                <div className="text-[12px] font-medium text-[#151617] group-hover:text-[#663333] truncate">
                  SDFN Archives
                </div>
              </div>
            </a>
          </li>
        </ul>
      </div>
    </aside>
  );
}

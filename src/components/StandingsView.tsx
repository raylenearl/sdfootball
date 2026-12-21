import { useState } from 'react';
import type { StandingsGroup, TeamId } from '../types';
import { formatLeagueDisplayLabel } from '../utils/sportsLogic';
import { TeamLogo } from './TeamLogo';

interface StandingsViewProps {
  standings: StandingsGroup[];
  onSelectTeam: (teamId: TeamId) => void;
}

type GroupFilter = 'all' | 'college' | 'pro' | 'juco';

export function StandingsView({ standings, onSelectTeam }: StandingsViewProps) {
  const [filter, setFilter] = useState<GroupFilter>('all');

  const visible =
    filter === 'all' ? standings : standings.filter((g) => g.miniGroup === filter);

  return (
    <div className="space-y-5">
      <div className="espn-card p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#151617]">
            San Diego Football Standings
          </h1>
          <p className="text-sm text-[#595c60] mt-1">
            Every football conference featuring a San Diego program, with local squads highlighted inside their tables.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {([
            { id: 'all', label: 'All Leagues' },
            { id: 'pro', label: 'Pro & Indoor' },
            { id: 'college', label: 'College (NCAA)' },
            { id: 'juco', label: 'JuCo (3C2A)' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#2b2c2d] text-white'
                  : 'bg-[#f2f3f5] text-[#45484c] hover:bg-[#e5e7ea]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {visible.map((group) => (
          <section key={group.id} className="espn-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#e9eaec] flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-bold text-[#151617] font-body">{group.title}</h2>
                <div className="text-xs text-[#767a80]">{group.subtitle}</div>
              </div>
              {(() => {
                const badge = formatLeagueDisplayLabel(group.league);
                const alreadyInTitle = new RegExp(`\\b${badge}\\b`, 'i').test(group.title);
                if (alreadyInTitle) return null;
                return <span className="text-[11px] font-semibold text-[#595c60]">{badge}</span>;
              })()}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#fafafa] border-b border-[#e9eaec] text-[11px] text-[#595c60]">
                  <tr>
                    <th className="text-left px-5 py-2 font-semibold w-10">#</th>
                    <th className="text-left px-2 py-2 font-semibold">Team</th>
                    {group.columns.map((col) => (
                      <th
                        key={col.key}
                        className="text-right px-4 py-2 font-semibold whitespace-nowrap"
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9eaec]">
                  {group.rows.map((row) => (
                    <tr
                      key={`${group.id}-${row.code}`}
                      className={
                        row.isSanDiego ? 'bg-[#f8f1f1]' : 'hover:bg-[#fafafa]'
                      }
                    >
                      <td className="px-5 py-2.5 font-mono-num text-xs text-[#595c60]">
                        {row.rank}
                      </td>
                      <td className="px-2 py-2.5">
                        {row.isSanDiego && row.teamId ? (
                          <button
                            type="button"
                            onClick={() => onSelectTeam(row.teamId!)}
                            className="inline-flex items-center gap-2 font-bold text-[#151617] hover:text-[#663333] transition-colors cursor-pointer text-left text-[13px]"
                          >
                            <TeamLogo teamId={row.teamId} code={row.code} color="#663333" size="xs" />
                            <span>
                              {row.teamName}
                              {!/\bsan diego\b/i.test(row.teamName) && (
                                <span className="text-[10.5px] font-semibold text-[#663333] ml-1.5">
                                  San Diego
                                </span>
                              )}
                            </span>
                          </button>
                        ) : row.isSanDiego ? (
                          <span className="inline-flex items-center gap-2 font-bold text-[#151617] text-[13px]">
                            <TeamLogo code={row.code} color="#663333" size="xs" />
                            <span>
                              {row.teamName}
                              {!/\bsan diego\b/i.test(row.teamName) && (
                                <span className="text-[10.5px] font-semibold text-[#663333] ml-1.5">
                                  San Diego
                                </span>
                              )}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 text-[13px] text-[#45484c]">
                            <TeamLogo code={row.code} color="#45484c" size="xs" />
                            <span>{row.teamName}</span>
                          </span>
                        )}
                      </td>
                      {group.columns.map((col) => (
                        <td
                          key={col.key}
                          className={`px-4 py-2.5 text-right font-mono-num text-xs whitespace-nowrap ${
                            row.isSanDiego ? 'font-bold text-[#151617]' : 'text-[#45484c]'
                          }`}
                        >
                          {row.metrics[col.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

"use client";

import { clsx } from "clsx";
import type { TeamStanding, Team } from "@/lib/types";
import { getStreakType } from "@/lib/utils";
import TeamTile from "@/components/ui/TeamTile";

interface StandingsTableProps {
  standings: TeamStanding[];
  teamsMap: Map<string, Team>;
  /** "overall" ranks by overall record, for the combined split-season table,
   * where conference records come from different conferences. */
  sortBy?: "conference" | "overall";
  /** League badge per team, shown in the combined split-season table. */
  leagueBadges?: Map<string, string>;
  /** Top N rows shaded as promotion places. */
  promotionSpots?: number;
  /** Bottom N rows shaded as relegation places. */
  relegationSpots?: number;
}

function winPct(wins: number, losses: number): number {
  return wins + losses === 0 ? 0 : wins / (wins + losses);
}

// Overall sort: overall win % desc → overall wins desc → conference wins desc → point diff desc.
function sortByOverall(teams: TeamStanding[]): TeamStanding[] {
  return [...teams].sort((a, b) => {
    const pct = winPct(b.overallWins, b.overallLosses) - winPct(a.overallWins, a.overallLosses);
    if (pct !== 0) return pct;
    if (b.overallWins !== a.overallWins) return b.overallWins - a.overallWins;
    if (b.conferenceWins !== a.conferenceWins) return b.conferenceWins - a.conferenceWins;
    return b.pointsFor - b.pointsAgainst - (a.pointsFor - a.pointsAgainst);
  });
}

// Conference sort: conference wins desc → overall wins desc → PF desc.
function sortForDisplay(teams: TeamStanding[]): TeamStanding[] {
  return [...teams].sort((a, b) => {
    if (b.conferenceWins !== a.conferenceWins) return b.conferenceWins - a.conferenceWins;
    if (b.overallWins !== a.overallWins) return b.overallWins - a.overallWins;
    return b.pointsFor - a.pointsFor;
  });
}

const headerCell =
  "text-center py-3 px-[10px] text-[9px] uppercase tracking-[0.12em] text-text-muted font-normal whitespace-nowrap";

export default function StandingsTable({
  standings,
  teamsMap,
  sortBy = "conference",
  leagueBadges,
  promotionSpots = 0,
  relegationSpots = 0,
}: StandingsTableProps) {
  const sorted = sortBy === "overall" ? sortByOverall(standings) : sortForDisplay(standings);
  const relegationStart = sorted.length - relegationSpots;

  return (
    <div className="relative">
      <div className="table-scroll overflow-x-auto scrollbar-hide">
        <table className="w-full min-w-[640px] table-fixed">
          <thead>
            <tr className="border-b border-acc-blue/20">
              <th className={clsx(headerCell, "text-left w-10 md:w-12")}>#</th>
              <th className={clsx(headerCell, "text-left w-[168px] md:w-[260px]")}>Team</th>
              <th className={clsx(headerCell, "w-[64px] md:w-auto")}>Overall</th>
              <th className={clsx(headerCell, "w-[64px] md:w-auto")}>Conf</th>
              <th className={headerCell}>PF</th>
              <th className={headerCell}>PA</th>
              <th className={headerCell}>Strk</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((s, i) => {
              const team = teamsMap.get(s.teamId);
              if (!team) return null;
              const streakType = getStreakType(s.streak);
              const isPromotion = i < promotionSpots;
              const isRelegation = relegationSpots > 0 && i >= relegationStart;
              const badge = leagueBadges?.get(s.teamId);

              return (
                <tr
                  key={s.teamId}
                  className={clsx(
                    "border-b hover:bg-bg-card-hover transition-colors",
                    isPromotion ? "bg-win/[0.07]" : isRelegation ? "bg-loss/[0.07]" : undefined,
                    // Cut line under the last promotion place / above the first relegation place.
                    promotionSpots > 0 && i === promotionSpots - 1
                      ? "border-b-win/50"
                      : relegationSpots > 0 && i === relegationStart - 1
                      ? "border-b-loss/50"
                      : "border-white/5"
                  )}
                >
                  <td
                    className="py-[11px] px-[10px] text-text-muted text-sm font-medium"
                    style={{ boxShadow: `inset 3px 0 0 ${team.primaryColor}` }}
                  >
                    {i + 1}
                  </td>
                  <td className="py-[11px] px-[10px]">
                    <div className="flex items-center gap-2.5 md:gap-3 min-w-0 md:min-w-[150px]">
                      <TeamTile abbreviation={team.abbreviation} primaryColor={team.primaryColor} size="sm" />
                      {/* Phones stack the league tag under the name so long names don't truncate. */}
                      <div className="min-w-0 flex flex-col items-start gap-0.5 md:flex-row md:items-center md:gap-3">
                        <span className="max-w-full text-[13.5px] font-medium truncate">{team.name}</span>
                        {badge && (
                          <span className="shrink-0 rounded px-1.5 py-0.5 bg-bg-elevated font-[family-name:var(--font-oswald)] text-[10px] font-semibold tracking-[0.08em] text-text-secondary">
                            {badge}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-[11px] px-[10px] text-center text-text-secondary text-sm whitespace-nowrap">
                    {s.overallWins}-{s.overallLosses}
                  </td>
                  <td className="py-[11px] px-[10px] text-center whitespace-nowrap">
                    <span className="font-[family-name:var(--font-oswald)] font-semibold">
                      {s.conferenceWins}-{s.conferenceLosses}
                    </span>
                  </td>
                  <td className="py-[11px] px-[10px] text-center font-[family-name:var(--font-oswald)] font-semibold text-text-secondary text-sm">
                    {s.pointsFor}
                  </td>
                  <td className="py-[11px] px-[10px] text-center font-[family-name:var(--font-oswald)] font-semibold text-text-secondary text-sm">
                    {s.pointsAgainst}
                  </td>
                  <td className="py-[11px] px-[10px] text-center">
                    <span
                      className={clsx(
                        "text-sm font-medium",
                        streakType === "win"
                          ? "text-win"
                          : streakType === "loss"
                          ? "text-loss"
                          : "text-text-muted"
                      )}
                    >
                      {s.streak}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(promotionSpots > 0 || relegationSpots > 0) && (
        <div className="flex gap-4 px-[10px] py-2 border-t border-white/5 text-[11px] text-text-muted">
          {promotionSpots > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-win/60" /> Promotion
            </span>
          )}
          {relegationSpots > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-loss/60" /> Relegation
            </span>
          )}
        </div>
      )}

      {/* Right-edge fade + swipe hint — dense-table affordance, phones/tablets only */}
      <div
        className="lg:hidden pointer-events-none absolute top-0 right-0 bottom-9 w-[30px]"
        style={{ background: "linear-gradient(to left, var(--color-bg-card), transparent)" }}
      />
      <div className="lg:hidden text-center text-[11px] text-text-muted py-2 border-t border-white/5">
        Swipe for more stats
      </div>
    </div>
  );
}

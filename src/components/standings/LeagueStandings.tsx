"use client";

import { useState } from "react";
import { clsx } from "clsx";
import type { SeasonLeagues, Team, TeamStanding } from "@/lib/types";
import StandingsTable from "@/components/standings/StandingsTable";

interface LeagueStandingsProps {
  standings: TeamStanding[];
  teamsMap: Map<string, Team>;
  leagues: SeasonLeagues;
}

type View = "split" | "combined";

const VIEWS: { id: View; label: string }[] = [
  { id: "split", label: "By League" },
  { id: "combined", label: "Combined" },
];

/** Standings for a split season: one table per league, plus a toggle that
 * merges everyone into a single table ranked by overall record. */
export default function LeagueStandings({ standings, teamsMap, leagues }: LeagueStandingsProps) {
  const [view, setView] = useState<View>("split");
  const lowestTier = leagues.leagues[leagues.leagues.length - 1].tier;
  const highestTier = leagues.leagues[0].tier;

  const leagueBadges = new Map<string, string>();
  for (const league of leagues.leagues) {
    for (const teamId of league.teamIds) leagueBadges.set(teamId, league.shortName);
  }

  return (
    <div>
      <div role="tablist" aria-label="Standings view" className="inline-flex p-1 mb-4 rounded-full bg-bg-elevated">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={view === v.id}
            onClick={() => setView(v.id)}
            className={clsx(
              "h-8 px-4 rounded-full font-[family-name:var(--font-oswald)] text-[13px] font-semibold uppercase tracking-[0.04em] transition-colors",
              view === v.id
                ? "bg-acc-blue text-white"
                : "text-text-secondary hover:text-text-primary active:text-text-primary"
            )}
          >
            {v.label}
          </button>
        ))}
      </div>

      {view === "split" ? (
        <div className="space-y-6">
          {leagues.leagues.map((league) => {
            const ids = new Set(league.teamIds);
            return (
              <section key={league.id}>
                <h2 className="font-[family-name:var(--font-oswald)] text-[17px] font-semibold uppercase tracking-[0.04em] mb-2">
                  {league.name}
                </h2>
                <div className="bg-bg-card rounded-2xl border border-acc-blue/12 overflow-hidden">
                  <StandingsTable
                    standings={standings.filter((s) => ids.has(s.teamId))}
                    teamsMap={teamsMap}
                    promotionSpots={league.tier !== highestTier ? leagues.promotionSpots : 0}
                    relegationSpots={league.tier !== lowestTier ? leagues.relegationSpots : 0}
                  />
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <section>
          <p className="text-[12px] text-text-muted mb-2">
            Everyone in one table, ranked by overall record. Conf is each team&apos;s record inside its own league.
          </p>
          <div className="bg-bg-card rounded-2xl border border-acc-blue/12 overflow-hidden">
            <StandingsTable
              standings={standings}
              teamsMap={teamsMap}
              sortBy="overall"
              leagueBadges={leagueBadges}
            />
          </div>
        </section>
      )}
    </div>
  );
}

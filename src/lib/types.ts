export interface Team {
  id: string;
  name: string;
  mascot: string;
  fullName: string;
  abbreviation: string;
  primaryColor: string;
  secondaryColor: string;
  logo: string;
  location: string;
  stadium: string;
  conference: string;
}

export interface TeamCoach {
  teamId: string;
  coachName: string;
}

export interface SeasonMeta {
  currentSeason: number;
  currentWeek: number;
  seasonPhase: 'preseason' | 'regular' | 'postseason' | 'offseason';
  seasons: number[];
  totalWeeks: number;
  conferenceChampionshipWeek: number;
  bowlWeek: number;
  lastUpdated: string;
}

export interface TeamStanding {
  teamId: string;
  conferenceWins: number;
  conferenceLosses: number;
  overallWins: number;
  overallLosses: number;
  streak: string;
  pointsFor: number;
  pointsAgainst: number;
  conferenceRank: number;
}

export interface SeasonStandings {
  week: number;
  teams: TeamStanding[];
}

export interface RankedTeam {
  rank: number;
  teamId: string;
  teamName: string;
  record: string;
  previousRank: number | null;
  points: number;
  firstPlaceVotes: number;
  isACC: boolean;
}

export interface OtherReceivingVotes {
  teamName: string;
  points: number;
}

export interface WeekRankings {
  pollName: string;
  rankings: RankedTeam[];
  othersReceivingVotes: OtherReceivingVotes[];
}

export interface Game {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  homeTeamName: string;
  awayTeamName: string;
  gameTime: string;
  network: string;
  location: string;
  isConferenceGame: boolean;
  isRivalry: boolean;
  rivalryName?: string;
  status: 'upcoming' | 'final';
  homeScore: number | null;
  awayScore: number | null;
  /** Winner of a final whose score wasn't recorded (scores stay null). */
  winner?: 'home' | 'away';
  isFeatured: boolean;
}

export interface WeekSchedule {
  weekTitle: string;
  weekDate: string;
  byeTeamIds?: string[];
  games: Game[];
}

export interface PostSection {
  heading: string;
  content?: string;
  type: 'text' | 'stats' | 'highlight';
  stats?: PlayerStat[];
}

export interface PlayerStat {
  playerName: string;
  teamId: string;
  statLine: string;
}

export interface WeeklyPost {
  title: string;
  subtitle: string;
  author: string;
  publishDate: string;
  sections: PostSection[];
  tags: string[];
}

/** One tier of a split season (in-game, each league is its own conference). */
export interface League {
  id: string;
  /** Display name, e.g. "League 1". */
  name: string;
  /** Short badge label, e.g. "L1". */
  shortName: string;
  /** 1 = top tier. Leagues display in tier order. */
  tier: number;
  teamIds: string[];
}

/** League setup for one season. Seasons without an entry in leagues.json
 * were played as one conference and render the single standings table. */
export interface SeasonLeagues {
  leagues: League[];
  /** Teams promoted out of each lower league at season's end. Leave out to hide the zone. */
  promotionSpots?: number;
  /** Teams relegated out of each upper league at season's end. Leave out to hide the zone. */
  relegationSpots?: number;
}

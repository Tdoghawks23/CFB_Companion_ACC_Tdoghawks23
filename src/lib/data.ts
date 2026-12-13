import { promises as fs } from 'fs';
import path from 'path';
import type {
  Team,
  TeamCoach,
  SeasonMeta,
  SeasonStandings,
  SeasonLeagues,
  WeekRankings,
  WeekSchedule,
  WeeklyPost,
} from './types';

const dataDir = path.join(process.cwd(), 'data');

async function readJSON<T>(filename: string): Promise<T> {
  const filePath = path.join(dataDir, filename);
  const raw = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(raw) as T;
}

export async function getSeasonMeta(): Promise<SeasonMeta> {
  return readJSON<SeasonMeta>('season-meta.json');
}

export async function getTeams(): Promise<Team[]> {
  const data = await readJSON<{ teams: Team[] }>('teams.json');
  return data.teams;
}

export async function getTeamById(teamId: string): Promise<Team | undefined> {
  const teams = await getTeams();
  return teams.find((t) => t.id === teamId);
}

export async function getTeamsMap(): Promise<Map<string, Team>> {
  const teams = await getTeams();
  return new Map(teams.map((t) => [t.id, t]));
}

export async function getCoaches(season: number): Promise<TeamCoach[]> {
  const data = await readJSON<Record<string, TeamCoach[]>>('coaches.json');
  return data[String(season)] ?? [];
}

/** Season named by a `?season=` param, falling back to the current season
 * when it's missing or not one the league has data for. */
export function resolveSeason(param: string | undefined, meta: SeasonMeta): number {
  const season = param ? parseInt(param) : NaN;
  return meta.seasons.includes(season) ? season : meta.currentSeason;
}

export async function getStandings(season: number): Promise<SeasonStandings | null> {
  const data = await readJSON<Record<string, SeasonStandings>>('standings.json');
  return data[String(season)] ?? null;
}

/** League split for `season`, or null when that season was one conference. */
export async function getLeagues(season: number): Promise<SeasonLeagues | null> {
  const data = await readJSON<Record<string, SeasonLeagues>>('leagues.json');
  const entry = data[String(season)];
  if (!entry || entry.leagues.length < 2) return null;
  return { ...entry, leagues: [...entry.leagues].sort((a, b) => a.tier - b.tier) };
}

export async function getRankings(season: number, week: number): Promise<WeekRankings | null> {
  const data = await readJSON<Record<string, Record<string, WeekRankings>>>('rankings.json');
  return data[String(season)]?.[String(week)] ?? null;
}

/** Poll for `week`, or the most recent earlier poll when that week has none
 * (e.g. bowl season, when no new poll is saved). */
export async function getLatestRankings(season: number, week: number): Promise<WeekRankings | null> {
  const data = await readJSON<Record<string, Record<string, WeekRankings>>>('rankings.json');
  const weeks = Object.keys(data[String(season)] ?? {}).map(Number).filter((w) => w <= week).sort((a, b) => b - a);
  return weeks.length ? data[String(season)][String(weeks[0])] : null;
}

export async function getSchedule(season: number, week: number): Promise<WeekSchedule | null> {
  const data = await readJSON<Record<string, Record<string, WeekSchedule>>>('schedule.json');
  return data[String(season)]?.[String(week)] ?? null;
}

export async function getWeeklyPost(season: number, week: number): Promise<WeeklyPost | null> {
  const data = await readJSON<Record<string, Record<string, WeeklyPost>>>('weekly-posts.json');
  return data[String(season)]?.[String(week)] ?? null;
}

export async function getAvailableWeeksForPosts(season: number): Promise<number[]> {
  const data = await readJSON<Record<string, Record<string, WeeklyPost>>>('weekly-posts.json');
  const seasonData = data[String(season)];
  if (!seasonData) return [];
  return Object.keys(seasonData).map(Number).sort((a, b) => b - a);
}

export async function getAvailableWeeksForSchedule(season: number): Promise<number[]> {
  const data = await readJSON<Record<string, Record<string, WeekSchedule>>>('schedule.json');
  const seasonData = data[String(season)];
  if (!seasonData) return [];
  return Object.keys(seasonData).map(Number).sort((a, b) => a - b);
}

export async function getAvailableWeeksForRankings(season: number): Promise<number[]> {
  const data = await readJSON<Record<string, Record<string, WeekRankings>>>('rankings.json');
  const seasonData = data[String(season)];
  if (!seasonData) return [];
  return Object.keys(seasonData).map(Number).sort((a, b) => a - b);
}

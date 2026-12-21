import test from 'node:test';
import assert from 'node:assert/strict';
import { SD_ARTICLES, SD_GAMES, SD_TEAMS, SD_VENUES } from '../data/sdSportsData';
import {
  SITE_ORIGIN,
  SITE_TITLE,
  getArticlePath,
  getCanonicalUrl,
  getGamePath,
  getRouteMeta,
  getTabPath,
  getTeamPath,
  getVenuePath,
  parseAppRoute,
} from './routes';

const lookup = {
  teams: SD_TEAMS,
  articles: SD_ARTICLES,
  games: SD_GAMES,
  venues: SD_VENUES,
};

test('every team produces a unique sdfootball.net URL that round-trips cleanly with sub-tabs and ID aliases', () => {
  const seen = new Set<string>();
  for (const team of SD_TEAMS) {
    const path = getTeamPath(team.id);
    assert.equal(seen.has(path), false, `Duplicate team path: ${path}`);
    seen.add(path);
    assert.ok(getCanonicalUrl(path).startsWith(`${SITE_ORIGIN}/teams/`));

    const parsed = parseAppRoute(path, lookup);
    assert.equal(parsed.kind, 'team');
    assert.equal(parsed.teamId, team.id);
    assert.equal(parsed.teamSubTab, 'home');

    // Legacy ID alias still resolves to the same team
    const aliasParsed = parseAppRoute(`/teams/${team.id}`, lookup);
    assert.equal(aliasParsed.teamId, team.id);

    for (const subTab of ['schedule', 'roster', 'stats', 'news'] as const) {
      const subPath = getTeamPath(team.id, subTab);
      const subParsed = parseAppRoute(subPath, lookup);
      assert.equal(subParsed.kind, 'team');
      assert.equal(subParsed.teamId, team.id);
      assert.equal(subParsed.teamSubTab, subTab);
    }
  }
});

test('every article produces a unique sdfootball.net URL that round-trips cleanly', () => {
  const seen = new Set<string>();
  for (const article of SD_ARTICLES) {
    const path = getArticlePath(article.id);
    assert.equal(seen.has(path), false, `Duplicate article path: ${path}`);
    seen.add(path);
    assert.ok(getCanonicalUrl(path).startsWith(`${SITE_ORIGIN}/articles/`));

    const parsed = parseAppRoute(path, lookup);
    assert.equal(parsed.kind, 'article');
    assert.equal(parsed.articleId, article.id);

    const aliasParsed = parseAppRoute(`/articles/${article.id}`, lookup);
    assert.equal(aliasParsed.articleId, article.id);
  }
});

test('every venue and game produces a unique sdfootball.net URL that round-trips cleanly', () => {
  const seenVenues = new Set<string>();
  for (const venue of SD_VENUES) {
    const path = getVenuePath(venue.id);
    assert.equal(seenVenues.has(path), false, `Duplicate venue path: ${path}`);
    seenVenues.add(path);
    const parsed = parseAppRoute(path, lookup);
    assert.equal(parsed.kind, 'venue');
    assert.equal(parsed.venueId, venue.id);
    assert.equal(parsed.tab, 'schedule');
  }

  const seenGames = new Set<string>();
  for (const game of SD_GAMES) {
    const path = getGamePath(game.id);
    assert.equal(seenGames.has(path), false, `Duplicate game path: ${path}`);
    seenGames.add(path);
    const parsed = parseAppRoute(path, lookup);
    assert.equal(parsed.kind, 'game');
    assert.equal(parsed.gameId, game.id);
  }
});

test('top-level nav tabs, trailing slashes, and unknown routes resolve safely', () => {
  for (const tab of ['home', 'scores', 'teams', 'standings', 'schedule'] as const) {
    const path = getTabPath(tab);
    const parsed = parseAppRoute(path, lookup);
    assert.equal(parsed.tab, tab);
  }

  assert.equal(
    parseAppRoute('/teams/san-diego-rebellion/schedule/', lookup).teamSubTab,
    'schedule'
  );
  assert.equal(parseAppRoute('/does-not-exist', lookup).tab, 'home');
  assert.equal(parseAppRoute('/teams/unknown-team', lookup).tab, 'teams');
  assert.equal(parseAppRoute('/games/unknown-game', lookup).tab, 'scores');
  assert.equal(parseAppRoute('/venues/unknown-venue', lookup).tab, 'schedule');
});

test('getRouteMeta returns canonical sdfootball.net URL and dynamic title for articles, teams, games, and venues', () => {
  const reb = SD_TEAMS.find((t) => t.id === 'rebellion')!;
  const rebStory = SD_ARTICLES.find((a) => a.id === 'a-sdfn-rebellion-2027-schedule')!;
  const bowl = SD_GAMES.find((g) => g.id === 'g-poinsettia-bowl-2026')!;
  const snap = SD_VENUES.find((v) => v.id === 'snapdragon-stadium')!;

  const articleMeta = getRouteMeta({
    activeTab: 'home',
    selectedTeam: reb,
    teamSubTab: 'home',
    selectedVenue: null,
    activeArticle: rebStory,
    activeGame: null,
  });
  assert.equal(
    articleMeta.canonicalUrl,
    'https://www.sdfootball.net/articles/san-diego-rebellion-2027-wnfc-schedule'
  );
  assert.ok(articleMeta.title.includes('San Diego Rebellion unveil 2027 WNFC schedule'));

  const teamMeta = getRouteMeta({
    activeTab: 'teams',
    selectedTeam: reb,
    teamSubTab: 'roster',
    selectedVenue: null,
    activeArticle: null,
    activeGame: null,
  });
  assert.equal(
    teamMeta.canonicalUrl,
    'https://www.sdfootball.net/teams/san-diego-rebellion/roster'
  );

  const gameMeta = getRouteMeta({
    activeTab: 'scores',
    selectedTeam: null,
    teamSubTab: 'home',
    selectedVenue: null,
    activeArticle: null,
    activeGame: bowl,
  });
  assert.equal(gameMeta.canonicalUrl, 'https://www.sdfootball.net/games/poinsettia-bowl-2026');

  const venueMeta = getRouteMeta({
    activeTab: 'schedule',
    selectedTeam: null,
    teamSubTab: 'home',
    selectedVenue: snap,
    activeArticle: null,
    activeGame: null,
  });
  assert.equal(venueMeta.canonicalUrl, 'https://www.sdfootball.net/venues/snapdragon-stadium');

  assert.equal(SITE_TITLE, 'San Diego Football Network');
  const homeMeta = getRouteMeta({
    activeTab: 'home',
    selectedTeam: null,
    teamSubTab: 'home',
    selectedVenue: null,
    activeArticle: null,
    activeGame: null,
  });
  assert.equal(homeMeta.title, 'San Diego Football Network');
});

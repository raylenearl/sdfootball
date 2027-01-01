import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_FOLLOWED_TEAM_IDS,
  SD_ARTICLES,
  SD_GAMES,
  SD_STANDINGS,
  SD_TEAMS,
  SD_VENUES,
  TEAM_CODE_LOGO_PATHS,
} from '../data/sdSportsData';
import { NATIONAL_GAMES } from '../data/nationalGamesData';
import { SDFN_ARCHIVES_URL, SDFN_SOCIALS } from '../components/SocialLinks';
import { getGamePath, parseAppRoute } from './routes';
import type { Game } from '../types';
import {
  SCORE_SECTION_OPTIONS,
  SCORE_STATUS_OPTIONS,
  filterAndOrderScoreTickerGames,
  filterArticles,
  filterGames,
  filterTeamsByCategory,
  filterUpcomingBowlGames,
  formatGameCardHeader,
  formatGameLeagueAndNetwork,
  formatLeagueDisplayLabel,
  formatParticipantSubLabel,
  formatScheduleEventLabel,
  formatScheduleLiveText,
  formatScoreboardOrder,
  formatTickerFooter,
  getLeagueBadgeLabel,
  getOrderedStandingsSnapshot,
  getRelatedArticles,
  getSanDiegoOutcome,
  getScoreTickerTimeline,
  getStandingsHighlight,
  getStandingsHighlights,
  groupGamesByStatus,
  isSanDiegoGame,
  matchesScoreSection,
  orderArticlesByDate,
  orderScheduleGames,
  orderScoreTickerGames,
  parseArticleDateSortKey,
  searchSanDiegoSports,
  toggleIdInList,
} from './sportsLogic';

test('dataset contains exclusively the 8 San Diego County football teams and 8 football venues with verified 2026 rosters', () => {
  assert.equal(SD_TEAMS.length, 8);
  assert.equal(SD_VENUES.length, 8);

  const expectedIds = [
    'sdsu-fb',
    'usd-fb',
    'strike-force',
    'rebellion',
    'swc-fb',
    'mesa-fb',
    'grossmont-fb',
    'palomar-fb',
  ] as const;

  for (const id of expectedIds) {
    const team = SD_TEAMS.find((t) => t.id === id);
    assert.ok(team, `Expected football team ${id} in SD_TEAMS`);
    assert.ok(team.roster.length >= 6, `Expected full 2026 roster for ${id}, got ${team.roster.length}`);
  }

  const allowedLeagues = new Set(['NCAAF', 'IFL', 'WNFC', 'JUCO']);
  for (const team of SD_TEAMS) {
    assert.ok(allowedLeagues.has(team.league), `Unexpected non-football league: ${team.league}`);
  }

  assert.deepEqual(DEFAULT_FOLLOWED_TEAM_IDS, []);
});

test('SDFN social profiles include Instagram, X, and YouTube with exact handles and URLs', () => {
  assert.equal(SDFN_SOCIALS.length, 3);
  const byId = Object.fromEntries(SDFN_SOCIALS.map((s) => [s.id, s]));
  assert.equal(byId.instagram.handle, '@sandiegofootballnetwork');
  assert.equal(byId.instagram.href, 'https://www.instagram.com/sandiegofootballnetwork/');
  assert.equal(byId.x.handle, '@sdfootball');
  assert.equal(byId.x.href, 'https://x.com/sdfootball');
  assert.equal(byId.youtube.handle, '@sdfootball');
  assert.equal(byId.youtube.href, 'https://www.youtube.com/@sdfootball');
  assert.equal(SDFN_ARCHIVES_URL, 'https://sdfnarchives.blogspot.com/');
});

test('favicon files exist in valid ICO and PNG formats rather than raw JPEG bytes', () => {
  const icoPaths = ['public/favicon.ico', 'favicon.ico'];
  for (const relPath of icoPaths) {
    const buf = fs.readFileSync(path.join(process.cwd(), relPath));
    assert.ok(buf.length > 500, `Expected non-empty ${relPath}`);
    assert.deepEqual(
      [buf[0], buf[1], buf[2], buf[3]],
      [0x00, 0x00, 0x01, 0x00],
      `Expected valid ICO header in ${relPath}`
    );
  }

  const pngPaths = [
    'public/favicon-32x32.png',
    'public/favicon-192x192.png',
    'public/apple-touch-icon.png',
  ];
  for (const relPath of pngPaths) {
    const buf = fs.readFileSync(path.join(process.cwd(), relPath));
    assert.ok(buf.length > 500, `Expected non-empty ${relPath}`);
    assert.deepEqual(
      [buf[0], buf[1], buf[2], buf[3]],
      [0x89, 0x50, 0x4e, 0x47],
      `Expected valid PNG header in ${relPath}`
    );
  }
});

test('every single San Diego football team has its complete 2026 results matching its official W-L record', () => {
  const expectedFinalCounts: Record<string, { wins: number; losses: number; upcoming: number }> = {
    'sdsu-fb': { wins: 6, losses: 8, upcoming: 0 },
    'usd-fb': { wins: 6, losses: 5, upcoming: 0 },
    'strike-force': { wins: 14, losses: 4, upcoming: 0 },
    'rebellion': { wins: 7, losses: 2, upcoming: 0 },
    'swc-fb': { wins: 10, losses: 3, upcoming: 0 },
    'mesa-fb': { wins: 9, losses: 3, upcoming: 0 },
    'grossmont-fb': { wins: 7, losses: 4, upcoming: 0 },
    'palomar-fb': { wins: 3, losses: 7, upcoming: 0 },
  };

  for (const team of SD_TEAMS) {
    const games = filterGames(SD_GAMES, { teamId: team.id });
    const finals = games.filter((g) => g.status === 'final');
    const upcoming = games.filter((g) => g.status === 'upcoming');
    const wins = finals.filter((g) => getSanDiegoOutcome(g, team.id) === 'W').length;
    const losses = finals.filter((g) => getSanDiegoOutcome(g, team.id) === 'L').length;
    const expected = expectedFinalCounts[team.id];

    assert.ok(expected, `Missing expected 2026 record for ${team.id}`);
    assert.equal(wins, expected.wins, `${team.name} 2026 wins mismatch`);
    assert.equal(losses, expected.losses, `${team.name} 2026 losses mismatch`);
    assert.equal(upcoming.length, expected.upcoming, `${team.name} upcoming count mismatch`);
    assert.equal(`${wins}-${losses}`, team.record, `${team.name} computed W-L must match team.record`);
  }

  // Verify shared San Diego County JuCo derbies resolve accurately for both sides
  const swcGames = filterGames(SD_GAMES, { teamId: 'swc-fb' });
  const mesaGames = filterGames(SD_GAMES, { teamId: 'mesa-fb' });
  const jucoDerbySwc = swcGames.find((g) => g.id === 'g-sd-juco-derby-2026')!;
  const jucoDerbyMesa = mesaGames.find((g) => g.id === 'g-sd-juco-derby-2026')!;
  assert.ok(jucoDerbySwc && jucoDerbyMesa);
  assert.equal(getSanDiegoOutcome(jucoDerbySwc, 'swc-fb'), 'W');
  assert.equal(getSanDiegoOutcome(jucoDerbyMesa, 'mesa-fb'), 'L');

  const cifGames = filterGames(SD_GAMES, { league: 'CIFSDS' });
  assert.equal(cifGames.length, 5);
  assert.equal(
    cifGames.find((g) => g.id === 'g-st-augustine-cif-state-2026')?.away.score,
    36
  );
  const spanos = cifGames.find((g) => g.id === 'g-alex-spanos-all-star-2026');
  assert.equal(spanos?.away.score, 32);
  assert.equal(spanos?.home.score, 22);
  assert.equal(spanos?.venueName, 'Mira Mesa H.S.');

  const makasi = cifGames.find((g) => g.id === 'g-makasi-bowl-2026');
  assert.equal(makasi?.home.name, 'Makasi SD');
  assert.equal(makasi?.away.name, 'Premium LA');
  assert.equal(makasi?.home.score, 38);
  assert.equal(makasi?.away.score, 35);
  assert.equal(makasi?.venueName, 'SD Mesa College');

  const sdfnl = cifGames.find((g) => g.id === 'g-sdfnl-all-star-2026');
  assert.equal(sdfnl?.status, 'final');
  assert.equal(sdfnl?.dateLabel, 'Sat, Dec 26');
  assert.equal(sdfnl?.timeLabel, 'Final');
  assert.equal(sdfnl?.home.score, 28);
  assert.equal(sdfnl?.away.score, 21);
  assert.deepEqual(sdfnl?.away.lineScores, [0, 7, 7, 7]);
  assert.deepEqual(sdfnl?.home.lineScores, [14, 7, 0, 7]);
  assert.equal(sdfnl?.scoringPlays.length, 7);
  assert.equal(sdfnl?.watchUrl, 'https://www.youtube.com/watch?v=DoeoBP62H78');
  assert.equal(sdfnl?.venueName, 'Mission Bay H.S.');
  assert.doesNotMatch(JSON.stringify(sdfnl), /halftime/i);
});

test('every game in the scoreboard has a unique ID and belongs to a San Diego football team or San Diego championship/bowl event', () => {
  assert.equal(SD_GAMES.length, 101);
  const seenIds = new Set<string>();
  const allowedLeagues = new Set(['NCAAF', 'CIFSDS', 'IFL', 'WNFC', 'JUCO']);
  for (const game of SD_GAMES) {
    assert.equal(seenIds.has(game.id), false, `Duplicate game ID: ${game.id}`);
    seenIds.add(game.id);
    assert.ok(allowedLeagues.has(game.league), `Unexpected league ${game.league} on ${game.id}`);
    assert.equal(
      isSanDiegoGame(game),
      true,
      `Expected game ${game.id} to involve a San Diego football team or hosted San Diego bowl`
    );
    if (game.sanDiegoTeamId) {
      assert.ok(
        SD_TEAMS.some((t) => t.id === game.sanDiegoTeamId),
        `Expected sanDiegoTeamId ${game.sanDiegoTeamId} to exist in SD_TEAMS`
      );
    } else {
      assert.equal(game.isSanDiegoEvent, true);
    }
  }
});

test('December 2026 stories from sdfootball.net are present and filterable by CIF Prep and Pro categories', () => {
  const sdfnStories = SD_ARTICLES.filter((a) => a.sourceUrl === 'https://www.sdfootball.net/');
  assert.equal(sdfnStories.length, 6);

  const prepStories = filterArticles(SD_ARTICLES, { category: 'prep' });
  assert.equal(prepStories.length, 6);
  assert.ok(prepStories.some((a) => a.id === 'a-sdfn-top26-lb-2026'));
  assert.ok(prepStories.some((a) => a.id === 'a-sdfnl-all-star-recap-2026'));
  assert.ok(prepStories.some((a) => a.id === 'a-sdfn-top26-ol-2026'));
  assert.ok(prepStories.some((a) => a.id === 'a-sdfn-top26-qbs-2026'));
  assert.ok(prepStories.some((a) => a.id === 'a-sdfn-top26-dl-2026'));
  const cifStateStory = prepStories.find((a) => a.id === 'a-sdfn-cif-state-dec-2026');
  assert.ok(cifStateStory);
  const fullBody = cifStateStory.body.join(' ');
  assert.ok(fullBody.includes('Paisios Polamalu') && fullBody.includes('278') && fullBody.includes('3,388') && fullBody.includes('52'));
  const saintsGame = SD_GAMES.find((g) => g.id === 'g-st-augustine-cif-state-2026');
  assert.equal(saintsGame?.topPerformer?.name, 'Paisios Polamalu');

  const rebellion2027 = SD_ARTICLES.find((a) => a.id === 'a-sdfn-rebellion-2027-schedule');
  assert.ok(rebellion2027);
  assert.equal(rebellion2027.teamId, 'rebellion');
  assert.equal(rebellion2027.imageUrl, '/assets/aistudio/IMG_0329_6b8a3984.jpg');
  const photoDiskPath = path.join(process.cwd(), 'public', rebellion2027.imageUrl.replace(/^\//, ''));
  assert.ok(fs.existsSync(photoDiskPath), `Expected Rebellion team photo on disk: ${photoDiskPath}`);
  assert.ok(fs.statSync(photoDiskPath).size > 10000);
  assert.equal(rebellion2027.sections?.length, 5);
  assert.equal(rebellion2027.schedule?.items.length, 8);
  const rebText = rebellion2027.body.join(' ');
  for (const phrase of [
    'Knengi Martin',
    'Texas Elite Spartans',
    'Los Angeles Legends',
    'San Francisco Bay Storm',
    'Las Vegas Silver Stars',
    'Utah Falconz',
    'Saturday, May 15',
  ]) {
    assert.ok(rebText.includes(phrase), `Expected Rebellion story to include "${phrase}"`);
  }

  for (const [id, expectedImage] of [
    ['a-sdfn-top26-lb-2026', '/assets/aistudio/2J0A2368-X2_aee1ebd5.jpg'],
    ['a-sdfn-top26-ol-2026', '/assets/aistudio/2J0A2310-XL_1dde3109.jpg'],
    ['a-sdfn-top26-qbs-2026', '/assets/aistudio/565A5199-XL_9e1990ea.jpg'],
    ['a-sdfn-top26-dl-2026', '/assets/aistudio/565A3910-XL_0c867c63.jpg'],
  ] as const) {
    const story = SD_ARTICLES.find((a) => a.id === id);
    assert.ok(story, `Expected ${id} in SD_ARTICLES`);
    assert.equal(story.imageUrl, expectedImage);
    const diskPath = path.join(process.cwd(), 'public', expectedImage.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Expected Top 26 photo on disk: ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 10000);
    assert.ok(story.caption.includes('Photo Credit: Nicole Noel Photography'));
    assert.equal(story.honorees?.items.length, 26);
    const keys = new Set(story.honorees?.items.map((p) => `${p.name}-${p.school}`));
    assert.equal(keys.size, 26, `Expected 26 unique honorees on ${id}`);
  }
  const jucoRoundup = SD_ARTICLES.find((a) => a.id === 'a-sd-juco-fb-roundup');
  assert.ok(jucoRoundup, 'Expected a-sd-juco-fb-roundup in SD_ARTICLES');
  assert.equal(jucoRoundup.imageUrl, '/assets/aistudio/565A4468_125b22ed.jpg');
  const jucoDiskPath = path.join(process.cwd(), 'public', 'assets/aistudio/565A4468_125b22ed.jpg');
  assert.ok(fs.existsSync(jucoDiskPath), `Expected JuCo photo on disk: ${jucoDiskPath}`);
  assert.ok(fs.statSync(jucoDiskPath).size > 10000);
  assert.ok(jucoRoundup.caption.includes('Bobby Cameron'));
  assert.ok(jucoRoundup.caption.includes('Photo Credit: Nicole Noel Photography'));

  const rebellionRecap = SD_ARTICLES.find((a) => a.id === 'a-rebellion-ix-cup');
  assert.ok(rebellionRecap, 'Expected a-rebellion-ix-cup in SD_ARTICLES');
  assert.equal(rebellionRecap.imageUrl, '/assets/aistudio/SDRchop_56866851.png');
  const rebRecapDiskPath = path.join(process.cwd(), 'public', 'assets/aistudio/SDRchop_56866851.png');
  assert.ok(fs.existsSync(rebRecapDiskPath), `Expected Rebellion recap photo on disk: ${rebRecapDiskPath}`);
  assert.ok(fs.statSync(rebRecapDiskPath).size > 10000);
});

test('2026 Poinsettia Bowl and Holiday Bowl are scheduled at Snapdragon Stadium without polluting SDSU Football', () => {
  const poinsettia = SD_GAMES.find((g) => g.id === 'g-poinsettia-bowl-2026');
  const holiday = SD_GAMES.find((g) => g.id === 'g-holiday-bowl-2026');
  assert.ok(poinsettia, 'Expected 2026 Poinsettia Bowl in SD_GAMES');
  assert.ok(holiday, 'Expected 2026 Holiday Bowl in SD_GAMES');

  assert.equal(poinsettia.venueName, 'Snapdragon Stadium');
  assert.equal(poinsettia.away.code, 'STAN');
  assert.equal(poinsettia.home.code, 'ORST');
  assert.equal(poinsettia.network, 'The CW');
  assert.equal(poinsettia.status, 'final');
  assert.equal(poinsettia.away.score, 50);
  assert.equal(poinsettia.home.score, 35);
  assert.equal(poinsettia.scoringPlays.length, 15);
  assert.equal(poinsettia.attendance, '23,202');

  assert.equal(holiday.venueName, 'Snapdragon Stadium');
  assert.equal(holiday.away.code, 'DUKE');
  assert.equal(holiday.home.code, 'ARIZ');
  assert.equal(holiday.network, 'The CW');

  const sdsuFbGames = filterGames(SD_GAMES, { teamId: 'sdsu-fb' });
  assert.equal(sdsuFbGames.some((g) => g.id === 'g-holiday-bowl-2026'), false);
  assert.equal(sdsuFbGames.some((g) => g.id === 'g-poinsettia-bowl-2026'), false);

  const snapdragonGames = filterGames(SD_GAMES, { venueName: 'Snapdragon Stadium' });
  assert.ok(snapdragonGames.some((g) => g.id === 'g-holiday-bowl-2026'));
  assert.ok(snapdragonGames.some((g) => g.id === 'g-poinsettia-bowl-2026'));
  assert.ok(snapdragonGames.some((g) => g.id === 'g-sdsu-fb-fresno-2026'));
});

test('every standings table highlights at least one San Diego football team across college, pro, and juco', () => {
  assert.equal(SD_STANDINGS.length, 6);
  const byGroup = {
    college: SD_STANDINGS.filter((g) => g.miniGroup === 'college'),
    pro: SD_STANDINGS.filter((g) => g.miniGroup === 'pro'),
    juco: SD_STANDINGS.filter((g) => g.miniGroup === 'juco'),
  };
  assert.equal(byGroup.college.length, 2);
  assert.equal(byGroup.pro.length, 2);
  assert.equal(byGroup.juco.length, 2);

  for (const group of SD_STANDINGS) {
    const highlight = getStandingsHighlight(group);
    assert.ok(highlight, `Expected a San Diego highlight in ${group.id}`);
    assert.equal(highlight?.isSanDiego, true);
  }

  const jucoSanDiegoTeamIds = byGroup.juco.flatMap((group) =>
    getStandingsHighlights(group).map((row) => row.teamId)
  );
  assert.deepEqual(jucoSanDiegoTeamIds, [
    'swc-fb',
    'mesa-fb',
    'palomar-fb',
    'grossmont-fb',
  ]);

  assert.equal(SD_TEAMS.find((t) => t.id === 'sdsu-fb')?.name, 'San Diego State Aztecs');
  assert.equal(SD_TEAMS.find((t) => t.id === 'usd-fb')?.name, 'San Diego Toreros');
  assert.deepEqual(
    SD_TEAMS.filter((t) => t.league === 'JUCO').map((t) => t.name),
    ['Southwestern Jaguars', 'San Diego Mesa Olympians', 'Grossmont Griffins', 'Palomar Comets']
  );
  assert.equal(SD_STANDINGS.find((g) => g.id === 'pac12-fb')?.title, 'NCAA FBS · Pac-12');
  for (const group of byGroup.juco) {
    assert.doesNotMatch(group.title, /\bFootball\b/i);
    for (const row of group.rows) {
      assert.doesNotMatch(row.teamName, /\bFootball\b/i);
    }
  }
  assert.deepEqual(
    getOrderedStandingsSnapshot(SD_STANDINGS, 'juco').map((entry) => entry.row.teamId),
    ['swc-fb', 'mesa-fb', 'grossmont-fb', 'palomar-fb']
  );
});

test('category and league filters narrow football teams, articles, and games correctly', () => {
  const collegeTeams = filterTeamsByCategory(SD_TEAMS, 'college');
  assert.deepEqual(
    collegeTeams.map((t) => t.id),
    ['sdsu-fb', 'usd-fb']
  );

  const proTeams = filterTeamsByCategory(SD_TEAMS, 'pro');
  assert.deepEqual(
    proTeams.map((t) => t.id),
    ['strike-force', 'rebellion']
  );

  const jucoTeams = filterTeamsByCategory(SD_TEAMS, 'juco');
  assert.equal(jucoTeams.length, 4);

  const jucoGames = filterGames(SD_GAMES, { league: 'JUCO' });
  assert.ok(jucoGames.length >= 12);
  assert.ok(jucoGames.every((g) => g.league === 'JUCO'));

  const proArticles = filterArticles(SD_ARTICLES, { category: 'pro' });
  assert.equal(proArticles.length, 5);
  assert.ok(proArticles.every((a) => a.categories.includes('pro')));
});

test('NFL Week 15 recap article covers all 16 matchups, Players of the Week, and resolves cleanly via routes', () => {
  const article = SD_ARTICLES.find((a) => a.id === 'a-nfl-week15-recap-2026');
  assert.ok(article, 'Expected NFL Week 15 recap article in SD_ARTICLES');
  assert.equal(article?.league, 'NFL');
  assert.equal(article?.visualKey, 'nfl-week15-recap');
  assert.equal(article?.imageUrl, '/assets/aistudio/IMG_0282_ab435472.JPG');
  const nflPhotoDiskPath = path.join(process.cwd(), 'public', 'assets/aistudio/IMG_0282_ab435472.JPG');
  assert.ok(fs.existsSync(nflPhotoDiskPath), `Expected NFL photo on disk: ${nflPhotoDiskPath}`);
  assert.ok(fs.statSync(nflPhotoDiskPath).size > 10000);

  const bowlWeek = SD_ARTICLES.find((a) => a.id === 'a-sd-bowl-week');
  assert.ok(bowlWeek, 'Expected a-sd-bowl-week in SD_ARTICLES');
  assert.equal(bowlWeek?.imageUrl, '/assets/aistudio/IMG_0819_af20b5d2.jpeg');
  const holidayPhotoDiskPath = path.join(process.cwd(), 'public', 'assets/aistudio/IMG_0819_af20b5d2.jpeg');
  assert.ok(fs.existsSync(holidayPhotoDiskPath), `Expected Holiday Bowl cover photo on disk: ${holidayPhotoDiskPath}`);
  assert.ok(fs.statSync(holidayPhotoDiskPath).size > 10000);
  assert.ok(bowlWeek?.caption.includes('Snapdragon Stadium'));
  assert.ok(bowlWeek?.caption.includes('The Onion Holiday Bowl'));
  const holidayPregameUrl = '/assets/aistudio/IMG_0818_edea7d52.jpeg';
  const holidayPregameDiskPath = path.join(process.cwd(), 'public', holidayPregameUrl.replace(/^\//, ''));
  assert.ok(fs.existsSync(holidayPregameDiskPath), `Expected Holiday Bowl pregame photo on disk: ${holidayPregameDiskPath}`);
  assert.ok(fs.statSync(holidayPregameDiskPath).size > 10000);
  assert.ok(
    bowlWeek?.sections?.some((s) => s.photo?.url === holidayPregameUrl),
    'Expected a-sd-bowl-week to include the Holiday Bowl pregame stadium photo'
  );
  const holidayGame = SD_GAMES.find((g) => g.id === 'g-holiday-bowl-2026');
  assert.equal(holidayGame?.photo?.url, holidayPregameUrl);
  assert.ok(article?.sections && article.sections.length >= 4);
  assert.ok(
    article?.sections?.some((s) => /Players of the Week/i.test(s.heading ?? '')),
    'Expected a dedicated Players of the Week section'
  );
  assert.equal(article?.schedule?.items.length, 16);
  const weekKeys = new Set(article?.schedule?.items.map((item) => item.week));
  assert.equal(weekKeys.size, 16, 'Expected unique week keys for React list rendering');

  const route = parseAppRoute('/articles/nfl-week-15-scores-stats-stories-players-of-the-week', {
    teams: SD_TEAMS,
    articles: SD_ARTICLES,
    games: [...SD_GAMES, ...NATIONAL_GAMES],
    venues: SD_VENUES,
  });
  assert.equal(route.kind, 'article');
  assert.equal(route.articleId, 'a-nfl-week15-recap-2026');

  const snfGame = NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-det-min-2026');
  assert.equal(snfGame?.status, 'final');
  assert.equal(snfGame?.away.score, 27);
  assert.equal(snfGame?.home.score, 24);

  const mnfGame = NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-ne-kc-2026');
  assert.equal(mnfGame?.status, 'final');
  assert.equal(mnfGame?.away.score, 23);
  assert.equal(mnfGame?.home.score, 20);
  assert.equal(mnfGame?.away.record, '8-6');
  assert.equal(mnfGame?.home.record, '9-5');
  assert.deepEqual(mnfGame?.away.lineScores, [7, 6, 0, 10]);
  assert.deepEqual(mnfGame?.home.lineScores, [7, 7, 6, 0]);

  const mnfRow = article?.schedule?.items.find((item) => item.week === 'MNF');
  assert.equal(mnfRow?.matchup, 'New England 23 (8-6) at Kansas City 20 (9-5)');
  assert.ok(mnfRow?.note?.includes('DeVito 255 yds, 2 TD'));
  assert.ok(article?.sections?.some((s) => /Monday Night Football: DeVito Leads Patriots Past Chiefs, 23-20/i.test(s.heading ?? '')));
});

test('SDSU 2027 non-conference schedule article includes all four opponents, open date, and resolves cleanly via routes', () => {
  const article = SD_ARTICLES.find((a) => a.id === 'a-sdsu-2027-noncon-schedule');
  assert.ok(article, 'Expected SDSU 2027 non-conference schedule article');
  assert.equal(article?.teamId, 'sdsu-fb');
  assert.equal(article?.league, 'NCAAF');
  assert.equal(article?.visualKey, 'sdsu-2027-noncon');
  assert.equal(article?.sections?.length, 5);
  assert.equal(article?.schedule?.items.length, 5);

  const matchups = article?.schedule?.items.map((i) => i.matchup);
  assert.deepEqual(matchups, [
    'at North Dakota State',
    'at Eastern Michigan',
    'vs. Villanova',
    'BYE',
    'vs. Hawaiʻi',
  ]);

  const text = article?.body.join(' ') ?? '';
  for (const phrase of [
    'North Dakota State',
    'Eastern Michigan',
    'Villanova',
    'Hawaiʻi',
    'Oklahoma',
    '26-12-2',
    '36-0',
    '23-20',
  ]) {
    assert.ok(text.includes(phrase), `Expected article body to include "${phrase}"`);
  }

  const route = parseAppRoute('/articles/sdsu-aztecs-2027-non-conference-schedule', {
    teams: SD_TEAMS,
    articles: SD_ARTICLES,
    games: [...SD_GAMES, ...NATIONAL_GAMES],
    venues: SD_VENUES,
  });
  assert.equal(route.kind, 'article');
  assert.equal(route.articleId, 'a-sdsu-2027-noncon-schedule');
});

test('scoreboard ordering puts live games first, then finals, then upcoming', () => {
  const liveFixture: Game = {
    ...SD_GAMES[0],
    id: 'fixture-live',
    status: 'live',
    statusText: 'Q3 · 08:42',
  };
  const ordered = formatScoreboardOrder([...SD_GAMES, liveFixture]);
  assert.equal(ordered[0].status, 'live');
  const firstUpcomingIdx = ordered.findIndex((g) => g.status === 'upcoming');
  const lastFinalIdx = ordered.map((g) => g.status).lastIndexOf('final');
  assert.ok(lastFinalIdx > 0 && lastFinalIdx < firstUpcomingIdx);
});

test('grouping games by status partitions all 101 football games without drops', () => {
  const grouped = groupGamesByStatus(SD_GAMES);
  const total = grouped.live.length + grouped.final.length + grouped.upcoming.length;
  assert.equal(total, SD_GAMES.length);
  assert.equal(grouped.live.length, 0);
  assert.equal(grouped.upcoming.length, 1);
  assert.equal(grouped.final.length, 100);
});

test('search matches updated 2026 players, December sdfootball.net stories, coaches, and venues', () => {
  const data = {
    teams: SD_TEAMS,
    articles: SD_ARTICLES,
    games: SD_GAMES,
    venues: SD_VENUES,
  };

  const benitezSearch = searchSanDiegoSports('Zachary Benitez', data);
  assert.ok(benitezSearch.articles.some((a) => a.id === 'a-sdfn-top26-qbs-2026'));

  const riveraSearch = searchSanDiegoSports('Ethan Rivera', data);
  assert.ok(riveraSearch.articles.some((a) => a.id === 'a-sdfn-top26-dl-2026'));

  const mesaQbSearch = searchSanDiegoSports('Ryland Jesee', data);
  assert.ok(mesaQbSearch.players.some((p) => p.team.id === 'mesa-fb'));

  const grossmontQbSearch = searchSanDiegoSports('Melvin Spicer', data);
  assert.ok(grossmontQbSearch.players.some((p) => p.team.id === 'grossmont-fb'));

  const swcWrSearch = searchSanDiegoSports('Bobby Cameron', data);
  assert.ok(swcWrSearch.players.some((p) => p.team.id === 'swc-fb'));

  const usdRbSearch = searchSanDiegoSports('Omar Mbakwe', data);
  assert.ok(usdRbSearch.players.some((p) => p.team.id === 'usd-fb'));

  const palomarQbSearch = searchSanDiegoSports('CarMyne Garcia', data);
  assert.ok(palomarQbSearch.players.some((p) => p.team.id === 'palomar-fb'));
});

test('all eight San Diego County football teams carry their complete official PDF rosters', () => {
  const expectedCounts = {
    'sdsu-fb': 108,
    'usd-fb': 106,
    'strike-force': 28,
    'rebellion': 56,
    'swc-fb': 103,
    'mesa-fb': 95,
    'grossmont-fb': 95,
    'palomar-fb': 98,
  } as const;
  for (const [id, count] of Object.entries(expectedCounts)) {
    const team = SD_TEAMS.find((t) => t.id === id);
    assert.ok(team, `Expected ${id} in SD_TEAMS`);
    assert.equal(team.roster.length, count, `${id} roster count mismatch`);
    assert.ok(team.roster.every((p) => p.number && p.name && p.position));
  }
});

test('toggleIdInList adds and removes football team ids idempotently', () => {
  const added = toggleIdInList(['sdsu-fb'], 'usd-fb');
  assert.deepEqual(added, ['sdsu-fb', 'usd-fb']);
  const removed = toggleIdInList(added, 'sdsu-fb');
  assert.deepEqual(removed, ['usd-fb']);
});

test('related articles excludes current story and caps results', () => {
  const lead = SD_ARTICLES[0];
  const related = getRelatedArticles(SD_ARTICLES, lead, 3);
  assert.equal(related.length, 3);
  assert.equal(related.some((a) => a.id === lead.id), false);
});

test('every game and standings team code maps to a verified local logo file including St. Augustine and Cathedral Catholic', () => {
  assert.equal(TEAM_CODE_LOGO_PATHS.SAINTS, '/assets/aistudio/sta_d0d7f922.png');
  assert.equal(TEAM_CODE_LOGO_PATHS.CCHS, '/assets/aistudio/Cathedral_3dae8962.png');

  const allCodes = new Set<string>();
  for (const game of SD_GAMES) {
    allCodes.add(game.away.code);
    allCodes.add(game.home.code);
  }
  for (const group of SD_STANDINGS) {
    for (const row of group.rows) {
      allCodes.add(row.code);
    }
  }

  for (const code of allCodes) {
    const logoUrl = TEAM_CODE_LOGO_PATHS[code];
    assert.ok(logoUrl, `Expected official logo mapping for team code ${code}`);
    const diskPath = path.join(process.cwd(), 'public', logoUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Expected logo file on disk for ${code}: ${diskPath}`);
    const stats = fs.statSync(diskPath);
    assert.ok(stats.size > 300, `Expected non-empty logo file for ${code}, got ${stats.size} bytes`);
  }
});

test('national games cover NCAA FBS, NCAA FCS, and NFL without colliding with San Diego County records', () => {
  const localIds = new Set(SD_GAMES.map((g) => g.id));
  const combined = [...SD_GAMES, ...NATIONAL_GAMES];
  const seen = new Set<string>();

  for (const game of NATIONAL_GAMES) {
    assert.equal(game.isNational, true);
    assert.equal(isSanDiegoGame(game), false);
    assert.equal(localIds.has(game.id), false, `National game ID collides with local game: ${game.id}`);
    assert.equal(seen.has(game.id), false, `Duplicate national game ID: ${game.id}`);
    seen.add(game.id);

    const path = getGamePath(game.id);
    const parsed = parseAppRoute(path, {
      teams: SD_TEAMS,
      articles: SD_ARTICLES,
      games: combined,
      venues: SD_VENUES,
    });
    assert.equal(parsed.gameId, game.id);
  }

  const nfl = filterGames(combined, { league: 'NFL' });
  const fcs = filterGames(combined, { league: 'FCS' });
  const nationalFbs = filterGames(combined, { league: 'NCAAF', scope: 'national' });
  assert.ok(nfl.length >= 6, `Expected NFL games, got ${nfl.length}`);
  assert.ok(fcs.length >= 3, `Expected FCS games, got ${fcs.length}`);
  assert.ok(nationalFbs.length >= 6, `Expected national FBS games, got ${nationalFbs.length}`);

  const localOnly = filterGames(combined, { scope: 'san-diego' });
  assert.equal(localOnly.length, SD_GAMES.length);
});

test('every national game participant resolves to a verified official local logo file without TEX or CIN collisions', () => {
  for (const game of NATIONAL_GAMES) {
    for (const p of [game.away, game.home]) {
      const logoUrl = p.logoUrl ?? TEAM_CODE_LOGO_PATHS[p.code];
      assert.ok(logoUrl, `Missing official logo for ${p.name} (${p.code}) in ${game.id}`);
      const diskPath = path.join(process.cwd(), 'public', logoUrl.replace(/^\//, ''));
      assert.ok(fs.existsSync(diskPath), `Logo file missing on disk for ${p.name}: ${diskPath}`);
      const buf = fs.readFileSync(diskPath);
      assert.ok(buf.length > 1000, `Logo file unexpectedly small for ${p.name}: ${buf.length} bytes`);
      assert.deepEqual([buf[0], buf[1], buf[2], buf[3]], [0x89, 0x50, 0x4e, 0x47], `Expected PNG for ${p.name}`);
    }
  }

  const texasCfp = NATIONAL_GAMES.find((g) => g.id === 'g-nat-cfp-bsu-texas-2026')!;
  const texasRose = NATIONAL_GAMES.find((g) => g.id === 'g-nat-rose-bowl-2027')!;
  assert.equal(texasCfp.home.logoUrl, '/assets/logos/ncaa_utex.png');
  assert.equal(texasRose.away.logoUrl, '/assets/logos/ncaa_utex.png');
  assert.equal(TEAM_CODE_LOGO_PATHS.TEX, '/assets/logos/tex.png');

  const bearcats = NATIONAL_GAMES.find((g) => g.id === 'g-nat-gasparilla-bowl-2026')!;
  assert.equal(bearcats.away.logoUrl, '/assets/logos/ncaa_cinc.png');
  assert.equal(TEAM_CODE_LOGO_PATHS.CIN, '/assets/logos/nfl_cin.png');
});

test('score sections include Football in San Diego, Prep, NFL, NCAA, IFL, WNFC, and JuCo', () => {
  const combined = [...SD_GAMES, ...NATIONAL_GAMES];
  assert.deepEqual(
    SCORE_SECTION_OPTIONS.map((o) => o.label),
    ['All Scores', 'Football in San Diego', 'Prep', 'NFL', 'NCAA', 'IFL', 'WNFC', 'JuCo']
  );

  assert.equal(combined.filter((g) => matchesScoreSection(g, 'SAN_DIEGO')).length, SD_GAMES.length);
  assert.equal(combined.filter((g) => matchesScoreSection(g, 'PREP')).length, 5);
  assert.equal(combined.filter((g) => matchesScoreSection(g, 'NFL')).length, 64);
  assert.ok(combined.filter((g) => matchesScoreSection(g, 'NCAA')).length >= 44);
  assert.equal(combined.filter((g) => matchesScoreSection(g, 'IFL')).length, 18);
  assert.equal(combined.filter((g) => matchesScoreSection(g, 'WNFC')).length, 9);
  assert.ok(combined.filter((g) => matchesScoreSection(g, 'JUCO')).length >= 30);

  const saints = SD_GAMES.find((g) => g.id === 'g-st-augustine-cif-state-2026')!;
  assert.equal(getLeagueBadgeLabel(saints, true), 'Prep');
  assert.equal(getLeagueBadgeLabel(NATIONAL_GAMES.find((g) => g.league === 'NFL')!, true), 'NFL');
  assert.equal(getLeagueBadgeLabel(NATIONAL_GAMES.find((g) => g.league === 'FCS')!, true), 'NCAA FCS');
});

test('orderScoreTickerGames arranges games chronologically so past games scroll left and future games scroll right', () => {
  const base = NATIONAL_GAMES[0];
  const sample: Game[] = [
    { ...base, id: 'upcoming-2', status: 'upcoming', isoDate: '2026-12-25T10:00:00-08:00' },
    { ...base, id: 'final-old', status: 'final', isoDate: '2026-12-18T18:00:00-08:00' },
    { ...base, id: 'live-1', status: 'live', isoDate: '2026-12-20T13:00:00-08:00' },
    { ...base, id: 'final-just-ended', status: 'final', isoDate: '2026-12-20T10:00:00-08:00' },
    { ...base, id: 'upcoming-1', status: 'upcoming', isoDate: '2026-12-21T18:00:00-08:00' },
  ];

  const ordered = orderScoreTickerGames(sample, 30);
  assert.deepEqual(
    ordered.map((g) => g.id),
    ['final-old', 'final-just-ended', 'live-1', 'upcoming-1', 'upcoming-2']
  );

  // When a live game is active, timeline anchors on the first live game
  const liveTimeline = getScoreTickerTimeline(sample, 'all');
  assert.equal(liveTimeline.anchorIndex, 2);
  assert.equal(liveTimeline.games[liveTimeline.anchorIndex].id, 'live-1');

  // When no live game is active, timeline anchors on the latest completed game
  const noLiveTimeline = getScoreTickerTimeline(
    sample.filter((g) => g.status !== 'live'),
    'all'
  );
  assert.deepEqual(
    noLiveTimeline.games.map((g) => g.id),
    ['final-old', 'final-just-ended', 'upcoming-1', 'upcoming-2']
  );
  assert.equal(noLiveTimeline.anchorIndex, 1);
  assert.equal(noLiveTimeline.games[noLiveTimeline.anchorIndex].id, 'final-just-ended');
});

test('filterUpcomingBowlGames includes upcoming Holiday Bowl and excludes completed Hawaii and Poinsettia Bowls and high school all-star games', () => {
  const bowls = filterUpcomingBowlGames(SD_GAMES);
  assert.deepEqual(
    bowls.map((g) => g.id),
    ['g-holiday-bowl-2026']
  );
  assert.equal(
    bowls.some((g) => g.id === 'g-sdfnl-all-star-2026'),
    false,
    'High school SDFNL All-Star Game must not appear in Upcoming Bowl Slate'
  );
  const sanDiegoHostedBowls = bowls.filter((g) => g.isSanDiegoEvent);
  assert.deepEqual(
    sanDiegoHostedBowls.map((g) => g.id),
    ['g-holiday-bowl-2026']
  );

  // Combined Bowl Watch slate as of Dec 25, 2026 includes all upcoming Dec 26 – Jan 2 bowls
  // chronologically and excludes completed/past Dec 21–24 bowls and non-bowl games.
  const combinedBowls = filterUpcomingBowlGames(
    [...SD_GAMES, ...NATIONAL_GAMES],
    Date.parse('2026-12-25T11:30:00-08:00')
  );
  assert.equal(combinedBowls.length, 24);
  assert.equal(combinedBowls[0].eventName, 'Pinstripe Bowl');
  assert.equal(combinedBowls[combinedBowls.length - 1].eventName, 'Liberty Bowl');
  assert.ok(combinedBowls.some((g) => g.id === 'g-holiday-bowl-2026'));
  assert.ok(combinedBowls.some((g) => /Rose Bowl/i.test(g.eventName ?? '')));
  assert.equal(
    combinedBowls.some((g) => g.id === 'g-sdfnl-all-star-2026' || g.league === 'NFL'),
    false
  );
});

test('score cards and ticker footers avoid repeating league names like WNFC, IFL, NFL, or Prep', () => {
  const all = [...SD_GAMES, ...NATIONAL_GAMES];
  for (const game of all) {
    const header = formatGameCardHeader(game);
    const badge = formatGameLeagueAndNetwork(game, true);
    const combinedHeader = `${header} | ${badge}`;
    const ticker = `${getLeagueBadgeLabel(game, true)} | ${formatTickerFooter(game)}`;

    for (const token of ['WNFC', 'IFL', 'NFL', 'Prep']) {
      const re = new RegExp(`\\b${token}\\b`, 'gi');
      assert.ok(
        (combinedHeader.match(re)?.length ?? 0) <= 1,
        `Repeated "${token}" in score card header for ${game.id}: ${combinedHeader}`
      );
      assert.ok(
        (ticker.match(re)?.length ?? 0) <= 1,
        `Repeated "${token}" in ticker card for ${game.id}: ${ticker}`
      );
    }
  }

  const rebellionPlayoff = SD_GAMES.find((g) => g.id === 'g-rebellion-la-po')!;
  assert.equal(formatGameCardHeader(rebellionPlayoff), 'Playoffs · Fri, Jun 5 · Final');
  assert.equal(formatGameLeagueAndNetwork(rebellionPlayoff, true), 'WNFC');
  assert.equal(formatTickerFooter(rebellionPlayoff), 'Playoffs');
  assert.equal(formatParticipantSubLabel(rebellionPlayoff.home, rebellionPlayoff.league), '6-1');
  assert.equal(formatParticipantSubLabel(rebellionPlayoff.away, rebellionPlayoff.league), '');
  assert.equal(formatScheduleEventLabel(rebellionPlayoff), 'Playoffs');

  const rebellionIxCup = SD_GAMES.find((g) => g.id === 'g-rebellion-ix-cup')!;
  assert.equal(rebellionIxCup.eventName, 'WNFC IX Cup');
  assert.equal(rebellionIxCup.network, 'ESPN 2 / VICTORY+');
  assert.equal(formatGameLeagueAndNetwork(rebellionIxCup, true), 'WNFC · ESPN 2 / VICTORY+');
  assert.equal(formatTickerFooter(rebellionIxCup), 'IX Cup · ESPN 2 / VICTORY+');
  assert.equal(formatScheduleEventLabel(rebellionIxCup), 'IX Cup');

  const rebellionGssAway = SD_GAMES.find((g) => g.id === 'g-rebellion-gss-w1-2026')!;
  assert.equal(rebellionGssAway.venueName, 'Laney Field (Laney College Football Stadium), Oakland, CA');

  const liveNfl = { ...NATIONAL_GAMES.find((g) => g.league === 'NFL')!, status: 'live' as const, statusText: '13:36 - 2nd · NFL' };
  assert.equal(formatScheduleLiveText(liveNfl), 'LIVE · 13:36 - 2nd');

  assert.equal(formatLeagueDisplayLabel('CIFSDS'), 'Prep');
  assert.equal(formatLeagueDisplayLabel('JUCO'), 'JuCo');
  assert.equal(formatLeagueDisplayLabel('NCAAF'), 'NCAA');
});

test('orderScheduleGames puts live games first, then upcoming chronologically, then recent finals', () => {
  const base = SD_GAMES[0];
  const sample: Game[] = [
    { ...base, id: 'final-recent', status: 'final', isoDate: '2026-12-19T18:30:00' },
    { ...base, id: 'upcoming-jan', status: 'upcoming', isoDate: '2027-01-10T13:00:00' },
    { ...base, id: 'live-now', status: 'live', isoDate: '2026-12-20T17:00:00' },
    { ...base, id: 'upcoming-dec', status: 'upcoming', isoDate: '2026-12-23T16:30:00' },
    { ...base, id: 'final-old', status: 'final', isoDate: '2026-11-28T13:00:00' },
  ];
  assert.deepEqual(
    orderScheduleGames(sample).map((g) => g.id),
    ['live-now', 'upcoming-dec', 'upcoming-jan', 'final-recent', 'final-old']
  );
});

test('branded OpenGraph social share card exists in public/ for promotion readiness', () => {
  const ogPath = path.join(process.cwd(), 'public', 'og-sdfootball.jpg');
  assert.ok(fs.existsSync(ogPath), 'Expected public/og-sdfootball.jpg to exist');
  assert.ok(fs.statSync(ogPath).size > 20000, 'Expected non-trivial OG share image');
});

test('Google AdSense ads.txt, verification tags, and /privacy route are configured properly', () => {
  const adsTxtPath = path.join(process.cwd(), 'public', 'ads.txt');
  assert.ok(fs.existsSync(adsTxtPath), 'Expected public/ads.txt to exist');
  assert.equal(
    fs.readFileSync(adsTxtPath, 'utf8').trim(),
    'google.com, pub-7599205605454488, DIRECT, f08c47fec0942fa0'
  );

  const indexHtml = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  assert.ok(
    indexHtml.includes('<meta name="google-adsense-account" content="ca-pub-7599205605454488" />'),
    'Expected google-adsense-account meta tag in index.html'
  );
  assert.ok(
    indexHtml.includes('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7599205605454488'),
    'Expected Google AdSense script tag in index.html'
  );

  const appSource = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
  const adBannerMatches = appSource.match(/<HeaderAdBanner\b/g) ?? [];
  assert.equal(adBannerMatches.length, 1, 'Expected exactly one HeaderAdBanner in App.tsx');
  assert.ok(appSource.indexOf('<TopNav') < appSource.indexOf('<HeaderAdBanner'));
  assert.ok(appSource.indexOf('<HeaderAdBanner') < appSource.indexOf('<main'));
  assert.ok(appSource.includes("activeTab !== 'admin' && <HeaderAdBanner />"));

  const bannerSource = fs.readFileSync(path.join(process.cwd(), 'src/components/HeaderAdBanner.tsx'), 'utf8');
  assert.ok(bannerSource.includes("ADSENSE_CLIENT_ID = 'ca-pub-7599205605454488'"));
  assert.ok(bannerSource.includes("ADSENSE_HEADER_SLOT_ID = '3885280705'"));
  assert.ok(bannerSource.includes('data-ad-format="auto"'));
  assert.ok(bannerSource.includes('data-full-width-responsive="true"'));
  assert.ok(bannerSource.includes('VITE_ADSENSE_HEADER_SLOT'));

  const parsed = parseAppRoute('/privacy', {
    teams: SD_TEAMS,
    articles: SD_ARTICLES,
    games: SD_GAMES,
    venues: SD_VENUES,
  });
  assert.equal(parsed.kind, 'privacy');
  assert.equal(parsed.privacyOpen, true);
});

test('scoreboard status filters expose FINAL and UPCOMING and order each list accurately', () => {
  assert.deepEqual(
    SCORE_STATUS_OPTIONS.map((o) => o.label),
    ['All', 'FINAL', 'UPCOMING']
  );

  const base = SD_GAMES[0];
  const sample: Game[] = [
    { ...base, id: 'final-old', status: 'final', isoDate: '2026-12-12T18:00:00' },
    { ...base, id: 'upcoming-late', status: 'upcoming', isoDate: '2026-12-28T14:00:00' },
    { ...base, id: 'live-now', status: 'live', isoDate: '2026-12-20T17:20:00' },
    { ...base, id: 'final-new', status: 'final', isoDate: '2026-12-20T13:00:00' },
    { ...base, id: 'upcoming-soon', status: 'upcoming', isoDate: '2026-12-23T16:30:00' },
  ];

  const onlyFinal = filterAndOrderScoreTickerGames(sample, 'final');
  assert.deepEqual(
    onlyFinal.map((g) => g.id),
    ['final-new', 'final-old']
  );
  assert.ok(onlyFinal.every((g) => g.status === 'final'));

  const onlyUpcoming = filterAndOrderScoreTickerGames(sample, 'upcoming');
  assert.deepEqual(
    onlyUpcoming.map((g) => g.id),
    ['upcoming-soon', 'upcoming-late']
  );
  assert.ok(onlyUpcoming.every((g) => g.status === 'upcoming'));

  const allTimeline = getScoreTickerTimeline(sample, 'all');
  assert.deepEqual(
    allTimeline.games.map((g) => g.id),
    ['final-old', 'final-new', 'live-now', 'upcoming-soon', 'upcoming-late']
  );
  assert.equal(allTimeline.anchorIndex, 2);

  const upcomingOnlyTimeline = getScoreTickerTimeline(
    sample.filter((g) => g.status === 'upcoming'),
    'all'
  );
  assert.equal(upcomingOnlyTimeline.anchorIndex, 0);

  const finalOnlyTimeline = getScoreTickerTimeline(
    sample.filter((g) => g.status === 'final'),
    'all'
  );
  assert.equal(finalOnlyTimeline.anchorIndex, 1);
  assert.equal(finalOnlyTimeline.games[finalOnlyTimeline.anchorIndex].id, 'final-new');
});

test('orderArticlesByDate sorts Top Headlines newest-first across exact dates, month-only labels, and season recaps', () => {
  const ordered = orderArticlesByDate(SD_ARTICLES);
  assert.deepEqual(
    ordered.slice(0, 10).map((a) => a.id),
    [
      'a-sdfn-top26-lb-2026',
      'a-nfl-week16-recap-2026',
      'a-holiday-bowl-halftime-2026',
      'a-sdfnl-all-star-recap-2026',
      'a-sdsu-hawaii-bowl-recap-2026',
      'a-poinsettia-bowl-recap-2026',
      'a-sdfn-top26-ol-2026',
      'a-nfl-week15-recap-2026',
      'a-sdsu-2027-noncon-schedule',
      'a-sd-bowl-week',
    ]
  );

  // Verify non-decreasing reverse chronological sort keys across all articles
  for (let i = 1; i < ordered.length; i++) {
    const prev = parseArticleDateSortKey(ordered[i - 1].publishedAgo);
    const curr = parseArticleDateSortKey(ordered[i].publishedAgo);
    assert.ok(
      prev.timestamp > curr.timestamp ||
        (prev.timestamp === curr.timestamp && prev.precision >= curr.precision),
      `Expected ${ordered[i - 1].id} (${ordered[i - 1].publishedAgo}) to sort before ${ordered[i].id} (${ordered[i].publishedAgo})`
    );
  }

  // Exact day outranks month-only label when both fall on the 1st of a month
  const dec1 = parseArticleDateSortKey('Dec 1, 2026');
  const decMonth = parseArticleDateSortKey('Dec 2026');
  assert.equal(dec1.timestamp, decMonth.timestamp);
  assert.ok(dec1.precision > decMonth.precision);
  assert.equal(SD_ARTICLES[0]?.id, 'a-sdfn-top26-lb-2026', 'Newest story should lead date-ordered SD_ARTICLES');
});

test('2026 Sheraton Hawaii Bowl final game record and postgame recap highlight verified stats and local San Diego high school standouts', () => {
  const bowl = SD_GAMES.find((g) => g.id === 'g-sdsu-fb-bowl');
  assert.ok(bowl, 'Expected g-sdsu-fb-bowl in SD_GAMES');
  assert.equal(bowl.status, 'final');
  assert.equal(bowl.espnEventId, '401874416');
  assert.equal(bowl.away.code, 'SDSU');
  assert.equal(bowl.away.score, 25);
  assert.equal(bowl.away.record, '6-8');
  assert.deepEqual(bowl.away.lineScores, [7, 18, 0, 0]);
  assert.equal(bowl.home.code, 'UNLV');
  assert.equal(bowl.home.score, 47);
  assert.equal(bowl.home.record, '9-4');
  assert.deepEqual(bowl.home.lineScores, [14, 12, 14, 7]);
  assert.equal(bowl.scoringPlays.length, 11);

  const recap = SD_ARTICLES.find((a) => a.id === 'a-sdsu-hawaii-bowl-recap-2026');
  assert.ok(recap, 'Expected a-sdsu-hawaii-bowl-recap-2026 in SD_ARTICLES');
  assert.equal(recap.isLead, true);
  assert.equal(recap.teamId, 'sdsu-fb');
  assert.equal(recap.visualKey, 'sdsu-hawaii-bowl-recap');
  assert.equal(recap.schedule?.items.length, 11);

  const fullText = [
    recap.title,
    recap.deck,
    ...recap.body,
    ...(recap.sections?.flatMap((s) => [s.heading ?? '', ...s.paragraphs]) ?? []),
  ].join(' ');
  for (const phrase of [
    'Lucky Sutton',
    'Cathedral Catholic',
    '148',
    'Carson Diehl',
    'La Jolla',
    '53',
    'Nathan Acevedo',
    'Lincoln',
    '33-yard',
    'Jackson Arnold',
  ]) {
    assert.ok(fullText.includes(phrase), `Expected Hawaii Bowl recap to mention "${phrase}"`);
  }
  assert.match(fullText, /47[–-]25/, 'Expected Hawaii Bowl recap to mention the 47-25 final score');

  const route = parseAppRoute('/articles/unlv-rolls-past-sdsu-47-25-2026-sheraton-hawaii-bowl', {
    teams: SD_TEAMS,
    articles: SD_ARTICLES,
    games: [...SD_GAMES, ...NATIONAL_GAMES],
    venues: SD_VENUES,
  });
  assert.equal(route.kind, 'article');
  assert.equal(route.articleId, 'a-sdsu-hawaii-bowl-recap-2026');
});

test('2026 SDFNL All-Star Game final box score and recap match verified roster sheets and scoring summary', () => {
  const recap = SD_ARTICLES.find((a) => a.id === 'a-sdfnl-all-star-recap-2026');
  assert.ok(recap, 'Expected a-sdfnl-all-star-recap-2026 in SD_ARTICLES');
  assert.equal(recap.league, 'CIFSDS');
  assert.equal(recap.publishedAgo, 'Dec 26, 2026');
  assert.equal(recap.visualKey, 'sdfnl-all-star-2026-recap');
  assert.equal(recap.imageUrl, '/assets/aistudio/HYpBf7obsAAXsui_43b2751f.jpeg');
  assert.equal(recap.sourceUrl, 'https://www.youtube.com/watch?v=DoeoBP62H78');
  assert.equal(recap.schedule?.items.length, 7);

  const photoUrls = recap.sections?.map((s) => s.photo?.url).filter(Boolean) ?? [];
  assert.ok(photoUrls.includes('/assets/aistudio/HZy0WTNbgAEWsSq_33ef617c.jpeg'));
  assert.ok(photoUrls.includes('/assets/aistudio/HZy0WTJbsAAj63u_033424ca.jpeg'));

  const fullText = [
    recap.title,
    recap.deck,
    ...recap.body,
    ...(recap.sections?.flatMap((s) => [s.heading ?? '', ...s.paragraphs]) ?? []),
    ...(recap.schedule?.items.flatMap((i) => [i.week, i.date, i.matchup, i.note ?? '']) ?? []),
  ].join(' ');
  for (const phrase of [
    'Jordan Roa',
    'Kymani Joseph',
    'Malcholm Ballard',
    'Ryder Watson',
    'Nico Giusti',
    'Romeo Pepi',
    'Gavin Caha',
    'Quentin Uhland',
    'Kolten Thornton',
    'Steele Canyon',
    'Gavin Bibler',
    'Nathan Martinez',
    'Christian Vargas',
    'Akili Smith',
    'Wayne Cherry',
    '28–21',
    '1:22',
  ]) {
    assert.ok(fullText.includes(phrase), `Expected SDFNL recap to mention "${phrase}"`);
  }

  assert.doesNotMatch(fullText, /Romeo Papi|Steele Cayon/i);

  const route = parseAppRoute('/articles/blue-starz-edge-red-starz-28-21-2026-sdfnl-all-star-game', {
    teams: SD_TEAMS,
    articles: SD_ARTICLES,
    games: [...SD_GAMES, ...NATIONAL_GAMES],
    venues: SD_VENUES,
  });
  assert.equal(route.kind, 'article');
  assert.equal(route.articleId, 'a-sdfnl-all-star-recap-2026');
});

test('2026 Holiday Bowl halftime recap and 9-photo Nicole Noel Photography gallery are verified on disk and routable', () => {
  const recap = SD_ARTICLES.find((a) => a.id === 'a-holiday-bowl-halftime-2026');
  assert.ok(recap, 'Expected a-holiday-bowl-halftime-2026 in SD_ARTICLES');
  assert.equal(recap.league, 'NCAAF');
  assert.equal(recap.publishedAgo, 'Dec 28, 2026');
  assert.equal(recap.visualKey, 'holiday-bowl-halftime-2026');
  assert.equal(recap.imageUrl, '/assets/aistudio/2J0A8054_0a77676a.jpg');
  const coverDiskPath = path.join(process.cwd(), 'public', recap.imageUrl.replace(/^\//, ''));
  assert.ok(fs.existsSync(coverDiskPath), `Expected Holiday Bowl cover photo on disk: ${coverDiskPath}`);
  assert.ok(fs.statSync(coverDiskPath).size > 10000);
  assert.equal(recap.isSecondary, true);
  assert.ok(recap.caption.includes('Photo Credit: Nicole Noel Photography'));
  assert.ok(recap.gallery, 'Expected a photo gallery on the Holiday Bowl halftime recap');
  assert.equal(recap.gallery.credit, 'Photo Credit: Nicole Noel Photography');
  assert.equal(
    recap.gallery.externalUrl,
    'https://nicolenoel.smugmug.com/Holiday-Bowl/Arizona-vs-Duke-12-28-26'
  );
  assert.equal(recap.gallery.items.length, 9);

  const expectedPhotos = [
    '/assets/aistudio/image0_da7b7c4a.jpeg',
    '/assets/aistudio/image1_e62f548e.jpeg',
    '/assets/aistudio/image2_5e97e572.jpeg',
    '/assets/aistudio/image3_b9660fc2.jpeg',
    '/assets/aistudio/image4_f1af654b.jpeg',
    '/assets/aistudio/image5_de93303d.jpeg',
    '/assets/aistudio/image6_66452c3a.jpeg',
    '/assets/aistudio/image7_2d74f8e1.jpeg',
    '/assets/aistudio/image8_a38b8210.jpeg',
  ];

  const galleryUrls = recap.gallery.items.map((item) => item.url);
  for (const url of expectedPhotos) {
    assert.ok(galleryUrls.includes(url), `Expected gallery to include ${url}`);
    const diskPath = path.join(process.cwd(), 'public', url.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Expected gallery photo on disk: ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 10000, `Expected non-empty photo file: ${diskPath}`);
  }

  const fullText = [
    recap.title,
    recap.deck,
    ...recap.body,
    ...(recap.sections?.flatMap((s) => [s.heading ?? '', ...s.paragraphs]) ?? []),
    ...(recap.schedule?.items.flatMap((i) => [i.week, i.date, i.matchup, i.note ?? '']) ?? []),
  ].join(' ');
  for (const phrase of [
    '24–14',
    '3–0',
    'Michael Salgado-Medina',
    '26-yard',
    'Noah Fifita',
    '297',
    'Chris Hunter III',
    'Quincy Craig',
    'Kedrick Reescano',
    'Dan Mahan',
    '307',
    'Nate Sheppard',
    'Jaivon Solomon',
    '71-yard',
    'Jonah Burton',
    'Kevin O’Connor',
    'Isaiah Mizell',
    '393',
    '384',
    '27',
    'red-line culture',
    'hasn’t been done in 50 years',
    '11 to the ball',
    'Tonight mattered',
    'man of my word',
  ]) {
    assert.ok(fullText.includes(phrase), `Expected Holiday Bowl story to mention "${phrase}"`);
  }

  const expectedReelUrl =
    'https://www.instagram.com/reel/DhiqQYDzkvD/?utm_source=ig_embed&utm_campaign=loading';
  assert.equal(recap.video?.embedType, 'instagram');
  assert.equal(recap.video?.url, expectedReelUrl);
  assert.equal(
    fs.existsSync(path.join(process.cwd(), 'public/assets/aistudio/HolidayBowl2026_48b58b5a.mov')),
    false,
    'Expected legacy local .mov video to be removed after switching to Instagram embed'
  );

  const holidayGame = SD_GAMES.find((g) => g.id === 'g-holiday-bowl-2026');
  assert.equal(holidayGame?.video?.embedType, 'instagram');
  assert.equal(holidayGame?.video?.url, expectedReelUrl);

  const bowlWeek = SD_ARTICLES.find((a) => a.id === 'a-sd-bowl-week');
  assert.equal(bowlWeek?.video?.embedType, 'instagram');
  assert.equal(bowlWeek?.video?.url, expectedReelUrl);

  const route = parseAppRoute('/articles/2026-onion-holiday-bowl-halftime-recap-photo-gallery', {
    teams: SD_TEAMS,
    articles: SD_ARTICLES,
    games: [...SD_GAMES, ...NATIONAL_GAMES],
    venues: SD_VENUES,
  });
  assert.equal(route.kind, 'article');
  assert.equal(route.articleId, 'a-holiday-bowl-halftime-2026');
});

test('NFL Week 16 recap article covers all 16 matchups, Players of the Week, and resolves cleanly via routes', () => {
  const article = SD_ARTICLES.find((a) => a.id === 'a-nfl-week16-recap-2026');
  assert.ok(article, 'Expected a-nfl-week16-recap-2026 in SD_ARTICLES');
  assert.equal(article.league, 'NFL');
  assert.equal(article.publishedAgo, 'Dec 29, 2026');
  assert.equal(article.visualKey, 'nfl-week16-recap');
  assert.equal(article.schedule?.items.length, 16, 'Expected all 16 Week 16 NFL matchups');
  assert.equal(article.honorees?.items.length, 5, 'Expected 5 Players of the Week honors');

  const fullText = [
    article.title,
    article.deck,
    ...article.body,
    ...(article.sections?.flatMap((s) => [s.heading ?? '', ...s.paragraphs]) ?? []),
    ...(article.honorees?.items.flatMap((h) => [h.name, h.school, h.classYear]) ?? []),
    ...(article.schedule?.items.flatMap((i) => [i.week, i.date, i.matchup, i.note ?? '']) ?? []),
  ].join(' ');

  for (const phrase of [
    'Josh Allen',
    'DJ Moore',
    'Spencer Rattler',
    '139.9',
    'Calais Campbell',
    '3.0 sacks',
    'Mike Jackson',
    'Cam Little',
    'Jahmyr Gibbs',
    'D’Andre Swift',
    'Patrick Mahomes',
    'Cade Klubnik',
    'Samaje Perine',
    'Derwin James Jr.',
    'Tyler Loop',
  ]) {
    assert.ok(fullText.includes(phrase), `Expected Week 16 recap to mention "${phrase}"`);
  }

  const route = parseAppRoute('/articles/nfl-week-16-scores-stats-stories-players-of-the-week', {
    teams: SD_TEAMS,
    articles: SD_ARTICLES,
    games: [...SD_GAMES, ...NATIONAL_GAMES],
    venues: SD_VENUES,
  });
  assert.equal(route.kind, 'article');
  assert.equal(route.articleId, 'a-nfl-week16-recap-2026');
});

test('Top 26 in 2026 Linebackers article includes the exact corrected 26-player list and leads SD_ARTICLES', () => {
  const article = SD_ARTICLES.find((a) => a.id === 'a-sdfn-top26-lb-2026');
  assert.ok(article, 'Expected a-sdfn-top26-lb-2026 in SD_ARTICLES');
  assert.equal(article.isLead, true);
  assert.equal(article.publishedAgo, 'Dec 30, 2026');
  assert.equal(article.visualKey, 'sdfn-top26-lb');
  assert.equal(article.imageUrl, '/assets/aistudio/2J0A2368-X2_aee1ebd5.jpg');
  assert.ok(article.caption.includes('Photo Credit: Nicole Noel Photography'));
  assert.equal(article.honorees?.items.length, 26);

  const expected = [
    ['Zion Almazan', 'Hilltop', '2027'],
    ['Niko Cato', 'Mira Mesa', '2027'],
    ['Kevin Clark', 'Cathedral Catholic', '2027'],
    ['George Collins', 'La Costa Canyon', '2028'],
    ['Jeremy Davis', 'Helix', '2027'],
    ['Seth Fanua', 'Lincoln', '2027'],
    ['Ryan George', 'Lincoln', '2028'],
    ['Emiliano Ituarte', 'Bonita Vista', '2028'],
    ['William Junge', 'Carlsbad', '2028'],
    ['Henry Kendall', 'Torrey Pines', '2027'],
    ['Landen Lockwood', 'San Pasqual', '2027'],
    ['Rowan Marcos', 'Poway', '2027'],
    ['Abraham Matuz', 'Hilltop', '2027'],
    ['Caleb McNickle', 'Mt. Carmel', '2027'],
    ['Cayden Phillips', 'Granite Hills', '2027'],
    ['Dom Principi', 'Torrey Pines', '2028'],
    ['Prince Rodriguez', 'Madison', '2029'],
    ['Trey Ruiz', 'Imperial', '2028'],
    ['Joseph Samuela', 'Cathedral Catholic', '2029'],
    ['Robinson Silva', 'El Capitan', '2029'],
    ['Adrian Sola', 'Madison', '2027'],
    ['Klash Taele', 'Mission Hills', '2029'],
    ['Kai Taitano', 'Mission Hills', '2027'],
    ['Edward Tuala', 'University City', '2028'],
    ['Josh Wilson', 'Santa Fe Christian', '2028'],
    ['Xavier Wilson', 'San Diego', '2027'],
  ];

  assert.deepEqual(
    article.honorees?.items.map((i) => [i.name, i.school, i.classYear]),
    expected
  );

  const fullText = [
    article.title,
    article.deck,
    ...article.body,
    ...(article.sections?.flatMap((s) => [s.heading ?? '', ...s.paragraphs]) ?? []),
  ].join(' ');
  assert.ok(fullText.includes('Rowan Marcos'));
  assert.ok(fullText.includes('Josh Wilson'));
  assert.equal(fullText.includes('Grant Kuykendall'), false);
  assert.equal(fullText.includes('Jordan Lilo'), false);

  const route = parseAppRoute('/articles/top-26-in-2026-linebackers', {
    teams: SD_TEAMS,
    articles: SD_ARTICLES,
    games: [...SD_GAMES, ...NATIONAL_GAMES],
    venues: SD_VENUES,
  });
  assert.equal(route.kind, 'article');
  assert.equal(route.articleId, 'a-sdfn-top26-lb-2026');
});






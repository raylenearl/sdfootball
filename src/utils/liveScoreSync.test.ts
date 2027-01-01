import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ESPN_ENDPOINTS,
  applyLivePatchToMap,
  buildFallbackGameRecap,
  buildLiveStoryline,
  buildMatchupKey,
  customGameDocToGame,
  extractRecapParagraphs,
  mergeGamesWithUpdates,
  normalizeMatchupCode,
  parseCachedLiveBundle,
  parseEspnGameSummary,
  parseEspnScoreboardEvents,
  slugifyGameId,
  type CustomGameDoc,
  type LiveScorePatch,
  type ScoreOverrideDoc,
} from './liveScoreSync';
import { SD_GAMES } from '../data/sdSportsData';
import { NATIONAL_GAMES } from '../data/nationalGamesData';
import { getTabPath, parseAppRoute } from './routes';
import { SD_ARTICLES, SD_TEAMS, SD_VENUES } from '../data/sdSportsData';

test('normalizeMatchupCode resolves known ESPN aliases for live matching', () => {
  assert.equal(normalizeMatchupCode('IU'), 'IND');
  assert.equal(normalizeMatchupCode('bois'), 'BSU');
  assert.equal(normalizeMatchupCode('WSH'), 'WAS');
  assert.equal(
    buildMatchupKey('NFL', 'CIN', 'CAR'),
    'NFL:CIN@CAR'
  );
  assert.equal(
    buildMatchupKey('NCAAF', 'IU', 'BYU'),
    'NCAAF:IND@BYU'
  );
});

test('parseEspnScoreboardEvents parses live, final, and upcoming games accurately', () => {
  const patches = parseEspnScoreboardEvents('NFL', [
    {
      date: '2026-12-20T18:00Z',
      status: { type: { state: 'in', shortDetail: '3:12 - 2nd' } },
      competitions: [
        {
          competitors: [
            { homeAway: 'away', score: '14', team: { abbreviation: 'CIN' }, records: [{ summary: '9-4' }] },
            { homeAway: 'home', score: '10', team: { abbreviation: 'CAR' }, records: [{ summary: '7-6' }] },
          ],
          broadcasts: [{ names: ['Fox'] }],
        },
      ],
    },
    {
      date: '2026-12-20T01:20Z',
      status: { type: { state: 'post', shortDetail: 'Final/OT' } },
      competitions: [
        {
          competitors: [
            { homeAway: 'away', score: '28', team: { abbreviation: 'CHI' }, records: [{ summary: '11-3' }] },
            { homeAway: 'home', score: '34', team: { abbreviation: 'BUF' }, records: [{ summary: '12-2' }] },
          ],
          broadcasts: [{ names: ['CBS'] }],
        },
      ],
    },
  ]);

  assert.equal(patches.length, 2);
  assert.equal(patches[0].status, 'live');
  assert.equal(patches[0].awayScore, 14);
  assert.equal(patches[0].homeScore, 10);
  assert.equal(patches[0].timeLabel, '3:12 - 2nd');
  assert.equal(patches[0].network, 'FOX');
  assert.equal(patches[1].status, 'final');
  assert.equal(patches[1].timeLabel, 'Final · OT');
});

test('mergeGamesWithUpdates enforces Admin Override > Live Feed > Base Data priority', () => {
  const baseGame = NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-cin-car-2026')!;
  const livePatches = {
    [buildMatchupKey('NFL', 'CIN', 'CAR')]: {
      league: 'NFL' as const,
      awayCode: 'CIN',
      homeCode: 'CAR',
      status: 'live' as const,
      statusText: '4:00 - 3rd · NFL',
      timeLabel: '4:00 - 3rd',
      awayScore: 21,
      homeScore: 17,
      awayRecord: '9-4',
      homeRecord: '7-6',
    },
  };

  // Without admin override, live feed wins
  const withLiveOnly = mergeGamesWithUpdates([baseGame], [], livePatches, {});
  assert.equal(withLiveOnly[0].away.score, 21);
  assert.equal(withLiveOnly[0].home.score, 17);
  assert.equal(withLiveOnly[0].timeLabel, '4:00 - 3rd');

  // With admin override, admin override beats live feed while preserving logo/name
  const override: Record<string, ScoreOverrideDoc> = {
    [baseGame.id]: {
      gameId: baseGame.id,
      status: 'final',
      statusText: 'Final · Corrected',
      timeLabel: 'Final',
      awayScore: 28,
      homeScore: 24,
      awayRecord: '10-4',
      homeRecord: '7-7',
      network: 'FOX',
      headlineNote: 'Manual correction verified.',
      updatedBy: 'admin-uid-1',
    },
  };
  const withOverride = mergeGamesWithUpdates([baseGame], [], livePatches, override);
  assert.equal(withOverride[0].status, 'final');
  assert.equal(withOverride[0].away.score, 28);
  assert.equal(withOverride[0].home.score, 24);
  assert.equal(withOverride[0].headlineNote, 'Manual correction verified.');
  assert.equal(withOverride[0].away.code, 'CIN');
});

test('custom games convert cleanly and merge without duplicating base IDs', () => {
  const custom: CustomGameDoc = {
    gameId: slugifyGameId('custom-prep-lincoln-cathedral-2026'),
    league: 'CIFSDS',
    isSanDiegoEvent: true,
    isNational: false,
    eventName: 'CIF San Diego Bowl',
    status: 'final',
    statusText: 'Final',
    dateLabel: 'Fri, Dec 26',
    timeLabel: 'Final',
    isoDate: '2026-12-26T19:00:00-08:00',
    venueName: 'Snapdragon Stadium',
    network: 'NFHS',
    headlineNote: 'Added from Score Manager.',
    awayCode: 'LINC',
    awayName: 'Lincoln Hornets',
    awayRecord: '12-2',
    awayScore: 31,
    awayColor: '#006633',
    homeCode: 'CCHS',
    homeName: 'Cathedral Catholic Dons',
    homeRecord: '11-3',
    homeScore: 28,
    homeColor: '#002147',
    createdBy: 'admin-uid',
    updatedBy: 'admin-uid',
  };

  const game = customGameDocToGame(custom);
  assert.equal(game.isSanDiegoEvent, true);
  assert.deepEqual(game.categories, ['prep']);
  const merged = mergeGamesWithUpdates(SD_GAMES, [custom], {}, {});
  assert.equal(merged.length, SD_GAMES.length + 1);
});

test('/admin route and /manage alias resolve cleanly to Admin tab', () => {
  assert.equal(getTabPath('admin'), '/admin');
  const lookup = {
    teams: SD_TEAMS,
    articles: SD_ARTICLES,
    games: [...SD_GAMES, ...NATIONAL_GAMES],
    venues: SD_VENUES,
  };
  const parsedAdmin = parseAppRoute('/admin', lookup);
  assert.equal(parsedAdmin.tab, 'admin');
  assert.equal(parsedAdmin.kind, 'tab');

  const parsedLegacy = parseAppRoute('/manage', lookup);
  assert.equal(parsedLegacy.tab, 'admin');
  assert.equal(parsedLegacy.kind, 'tab');
});

test('parseEspnScoreboardEvents extracts event ID, line scores, leaders, situation, and win probability', () => {
  const patches = parseEspnScoreboardEvents('NFL', [
    {
      id: '401873129',
      date: '2026-12-20T18:00Z',
      status: { type: { state: 'in', shortDetail: '5:54 - 3rd' } },
      competitions: [
        {
          competitors: [
            {
              id: '4',
              homeAway: 'away',
              score: '13',
              team: { id: '4', abbreviation: 'CIN' },
              records: [{ summary: '9-5' }],
              linescores: [{ value: 7, period: 1 }, { value: 6, period: 2 }, { value: 0, period: 3 }],
            },
            {
              id: '29',
              homeAway: 'home',
              score: '38',
              team: { id: '29', abbreviation: 'CAR' },
              records: [{ summary: '8-6' }],
              linescores: [{ value: 14, period: 1 }, { value: 17, period: 2 }, { value: 7, period: 3 }],
            },
          ],
          broadcasts: [{ names: ['Fox'] }],
          leaders: [
            {
              name: 'passingYards',
              leaders: [
                {
                  displayValue: '20/27, 295 YDS, 3 TD',
                  athlete: { displayName: 'Bryce Young' },
                  team: { id: '29', abbreviation: 'CAR' },
                },
              ],
            },
            {
              name: 'rushingYards',
              leaders: [
                {
                  displayValue: '17 CAR, 87 YDS, 2 TD',
                  athlete: { displayName: 'Chuba Hubbard' },
                  team: { id: '29', abbreviation: 'CAR' },
                },
              ],
            },
          ],
          situation: {
            downDistanceText: '3rd & 7 at CAR 31',
            lastPlay: {
              text: 'B. Young pass incomplete short right to T. McMillan.',
              probability: { awayWinPercentage: 0.02, homeWinPercentage: 0.98 },
            },
          },
        },
      ],
    },
  ]);

  assert.equal(patches.length, 1);
  const p = patches[0];
  assert.equal(p.espnEventId, '401873129');
  assert.deepEqual(p.periodHeaders, ['1', '2', '3']);
  assert.deepEqual(p.awayLineScores, [7, 6, 0]);
  assert.deepEqual(p.homeLineScores, [14, 17, 7]);
  assert.equal(p.leaders?.length, 2);
  assert.equal(p.leaders?.[0].name, 'Bryce Young');
  assert.equal(p.leaders?.[0].category, 'Passing');
  assert.equal(p.situationText, '3rd & 7 at CAR 31');
  assert.equal(p.lastPlay, 'B. Young pass incomplete short right to T. McMillan.');
  assert.deepEqual(p.winProbability, { away: 2, home: 98 });
});

test('mergeGamesWithUpdates replaces stale game text with live score-accurate storyline and stats', () => {
  const staleGame = {
    ...NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-cin-car-2026')!,
    headlineNote: 'Cincinnati and Carolina are tied 7–7 in the first quarter.',
  };

  const livePatch = {
    league: 'NFL' as const,
    espnEventId: '401873129',
    awayCode: 'CIN',
    homeCode: 'CAR',
    status: 'live' as const,
    statusText: '5:54 - 3rd · NFL',
    timeLabel: '5:54 - 3rd',
    awayScore: 13,
    homeScore: 38,
    awayRecord: '9-5',
    homeRecord: '8-6',
    periodHeaders: ['1', '2', '3'],
    awayLineScores: [7, 6, 0],
    homeLineScores: [14, 17, 7],
    leaders: [
      { category: 'Passing', name: 'Bryce Young', teamCode: 'CAR', line: '20/27, 295 YDS, 3 TD' },
      { category: 'Rushing', name: 'Chuba Hubbard', teamCode: 'CAR', line: '17 CAR, 87 YDS, 2 TD' },
    ],
    situationText: '3rd & 7 at CAR 31',
    lastPlay: 'B. Young pass incomplete.',
    winProbability: { away: 2, home: 98 },
  };

  const merged = mergeGamesWithUpdates(
    [staleGame],
    [],
    { [buildMatchupKey('NFL', 'CIN', 'CAR')]: livePatch },
    {}
  );

  assert.equal(merged[0].espnEventId, '401873129');
  assert.equal(
    merged[0].headlineNote,
    'Carolina leads Cincinnati 38–13 (5:54 - 3rd). Bryce Young (20/27, 295 YDS, 3 TD) · Chuba Hubbard (17 CAR, 87 YDS, 2 TD).'
  );
  assert.ok(!merged[0].headlineNote.includes('7–7'));
  assert.deepEqual(merged[0].periodHeaders, ['1', '2', '3']);
  assert.deepEqual(merged[0].away.lineScores, [7, 6, 0]);
  assert.deepEqual(merged[0].home.lineScores, [14, 17, 7]);
  assert.equal(merged[0].topPerformer.name, 'Bryce Young');
  assert.equal(merged[0].liveSituation, '3rd & 7 at CAR 31');
  assert.deepEqual(merged[0].winProbability, { away: 2, home: 98 });
});

test('buildLiveStoryline handles final headlines, fallback recaps, upcoming games, and NY/LA plural verbs', () => {
  const sfLac = NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-sf-lac-2026')!;
  const cinCar = NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-cin-car-2026')!;

  assert.equal(
    buildLiveStoryline(cinCar, {
      league: 'NFL',
      awayCode: 'CIN',
      homeCode: 'CAR',
      status: 'upcoming',
      statusText: '10:00 AM PT',
      timeLabel: '10:00 AM PT',
      awayScore: null,
      homeScore: null,
      awayRecord: '9-4',
      homeRecord: '7-6',
    }),
    null
  );

  assert.equal(
    buildLiveStoryline(cinCar, {
      league: 'NFL',
      awayCode: 'CIN',
      homeCode: 'CAR',
      status: 'final',
      statusText: 'Final · NFL',
      timeLabel: 'Final',
      awayScore: 13,
      homeScore: 41,
      awayRecord: '9-5',
      homeRecord: '8-6',
      headline: 'Bryce Young throws 4 TDs as Carolina routs Cincinnati 41–13',
    }),
    'Bryce Young throws 4 TDs as Carolina routs Cincinnati 41–13'
  );

  assert.equal(
    buildLiveStoryline(cinCar, {
      league: 'NFL',
      awayCode: 'CIN',
      homeCode: 'CAR',
      status: 'final',
      statusText: 'Final · NFL',
      timeLabel: 'Final',
      awayScore: 13,
      homeScore: 41,
      awayRecord: '9-5',
      homeRecord: '8-6',
    }),
    'Final: Carolina defeated Cincinnati 41–13.'
  );

  assert.equal(
    buildLiveStoryline(sfLac, {
      league: 'NFL',
      awayCode: 'SF',
      homeCode: 'LAC',
      status: 'live',
      statusText: '2:00 - 4th · NFL',
      timeLabel: '2:00 - 4th',
      awayScore: 20,
      homeScore: 27,
      awayRecord: '10-4',
      homeRecord: '9-5',
    }),
    'LA Chargers lead San Francisco 27–20 (2:00 - 4th).'
  );
});

test('parseEspnGameSummary parses team stats (including 3rd down & inverted turnovers), scoring plays, and team leaders', () => {
  const summary = parseEspnGameSummary(
    {
      boxscore: {
        teams: [
          {
            team: { abbreviation: 'CIN' },
            statistics: [
              { name: 'totalYards', displayValue: '240' },
              { name: 'thirdDownEff', displayValue: '2-10' },
              { name: 'turnovers', displayValue: '3' },
            ],
          },
          {
            team: { abbreviation: 'CAR' },
            statistics: [
              { name: 'totalYards', displayValue: '410' },
              { name: 'thirdDownEff', displayValue: '6-10' },
              { name: 'turnovers', displayValue: '1' },
            ],
          },
        ],
      },
      scoringPlays: [
        {
          period: { number: 1 },
          clock: { displayValue: '9:12' },
          team: { abbreviation: 'CAR' },
          text: 'Tetairoa McMillan 44 Yd pass from Bryce Young (Kick good)',
          awayScore: 0,
          homeScore: 7,
        },
      ],
      leaders: [
        {
          team: { abbreviation: 'CAR' },
          leaders: [
            {
              name: 'passingYards',
              leaders: [{ athlete: { displayName: 'Bryce Young' }, displayValue: '20/27, 295 YDS, 3 TD' }],
            },
            {
              name: 'totalTackles',
              leaders: [{ athlete: { displayName: 'Ignored Defender' }, displayValue: '9 TOT' }],
            },
          ],
        },
      ],
      article: { headline: 'Panthers dominate Bengals in Week 15' },
    },
    'CIN',
    'CAR'
  );

  assert.equal(summary.statComparison.length, 3);
  const thirdDown = summary.statComparison.find((s) => s.label === '3rd Down Conv.');
  assert.equal(thirdDown?.awayShare, 25);
  const turnovers = summary.statComparison.find((s) => s.label === 'Turnovers');
  assert.equal(turnovers?.awayShare, 25);
  assert.equal(summary.scoringPlays.length, 1);
  assert.equal(summary.scoringPlays[0].period, 'Q1');
  assert.equal(summary.scoringPlays[0].scoreAfter, '0–7');
  assert.equal(summary.teamLeaders.length, 1);
  assert.equal(summary.teamLeaders[0].leaders.length, 1);
  assert.equal(summary.teamLeaders[0].leaders[0].name, 'Bryce Young');
  assert.equal(summary.headline, 'Panthers dominate Bengals in Week 15');
});

test('extractRecapParagraphs strips HTML links, fixes datelines, decodes entities, and returns up to 2 paragraphs', () => {
  const story =
    'CHARLOTTE, N.C. -- — <a href="http://example.com">Bryce Young</a> threw for 340 yards &amp; four TDs as Carolina beat Cincinnati 45-20 on Sunday.\n\n\r\n' +
    '              <a href="http://example.com">Chuba Hubbard</a> ran for 100 yards and two touchdowns to give him 19 for the season.\n\n\r\n' +
    '              A third paragraph that should not be included when maxParagraphs is 2.';

  const paragraphs = extractRecapParagraphs(story, 2);
  assert.equal(paragraphs.length, 2);
  assert.equal(
    paragraphs[0],
    'CHARLOTTE, N.C. — Bryce Young threw for 340 yards & four TDs as Carolina beat Cincinnati 45-20 on Sunday.'
  );
  assert.equal(
    paragraphs[1],
    'Chuba Hubbard ran for 100 yards and two touchdowns to give him 19 for the season.'
  );
  assert.ok(!paragraphs.join(' ').includes('<a'));
});

test('parseEspnGameSummary parses recap paragraphs, attendance, red zone, and penalties', () => {
  const summary = parseEspnGameSummary(
    {
      boxscore: {
        teams: [
          {
            team: { abbreviation: 'CIN' },
            statistics: [
              { name: 'totalYards', displayValue: '369' },
              { name: 'redZoneAttempts', displayValue: '0-3' },
              { name: 'totalPenaltiesYards', displayValue: '7-44' },
            ],
          },
          {
            team: { abbreviation: 'CAR' },
            statistics: [
              { name: 'totalYards', displayValue: '458' },
              { name: 'redZoneAttempts', displayValue: '4-4' },
              { name: 'totalPenaltiesYards', displayValue: '3-25' },
            ],
          },
        ],
      },
      article: {
        headline: 'Panthers clobber Bengals 45-20',
        story:
          'CHARLOTTE, N.C. -- — Bryce Young threw four touchdown passes in a 45-20 rout over Cincinnati on Sunday.\n\n' +
          'Chuba Hubbard added 100 rushing yards and two scores as Carolina clinched the NFC South.',
      },
      gameInfo: { attendance: 73585 },
    },
    'CIN',
    'CAR'
  );

  assert.equal(summary.recapParagraphs.length, 2);
  assert.equal(summary.attendance, '73,585');
  assert.ok(summary.statComparison.some((s) => s.label === 'Red Zone'));
  assert.ok(summary.statComparison.some((s) => s.label === 'Penalties'));
});

test('buildFallbackGameRecap builds a 2-paragraph recap from game stats and leaders when no wire story is available', () => {
  const balPit = {
    ...NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-bal-pit-2026')!,
    status: 'final' as const,
    timeLabel: 'Final · OT',
    headlineNote: '',
    periodHeaders: ['1', '2', '3', '4', 'OT'],
    away: {
      ...NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-bal-pit-2026')!.away,
      score: 13,
      lineScores: [0, 7, 0, 6, 0],
    },
    home: {
      ...NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-bal-pit-2026')!.home,
      score: 13,
      lineScores: [0, 10, 0, 3, 0],
    },
    liveLeaders: [
      { category: 'Passing', name: 'Mason Rudolph', teamCode: 'PIT', line: '22/35, 198 YDS' },
      { category: 'Rushing', name: 'Derrick Henry', teamCode: 'BAL', line: '18 CAR, 82 YDS, 1 TD' },
    ],
  };

  const recap = buildFallbackGameRecap(balPit, {
    statComparison: [
      { label: 'Total Yards', awayValue: '312', homeValue: '295', awayShare: 51 },
      { label: 'Passing Yards', awayValue: '184', homeValue: '198', awayShare: 48 },
      { label: 'Rushing Yards', awayValue: '128', homeValue: '97', awayShare: 57 },
      { label: 'Turnovers', awayValue: '1', homeValue: '2', awayShare: 67 },
    ],
    scoringPlays: [],
    teamLeaders: [],
    recapParagraphs: [],
  });

  assert.equal(recap.length, 2);
  assert.ok(recap[0].includes('13–13') && recap[0].includes('overtime'));
  assert.ok(recap[1].includes('Mason Rudolph') && recap[1].includes('312'));
});

test('parseCachedLiveBundle hydrates fresh cached scores and rejects expired or empty cache payloads', () => {
  const now = 1_766_300_000_000;
  const fresh = parseCachedLiveBundle(
    {
      cachedAtMs: now - 60_000,
      syncedAt: '2026-12-21T02:00:00.000Z',
      count: 1,
      liveCount: 1,
      patches: {
        'NFL:DET@MIN': {
          league: 'NFL',
          awayCode: 'DET',
          homeCode: 'MIN',
          status: 'live',
          statusText: '11:20 - 2nd · NFL',
          timeLabel: '11:20 - 2nd',
          awayScore: 10,
          homeScore: 7,
          awayRecord: '10-3',
          homeRecord: '10-3',
        },
      },
    },
    now
  );
  assert.ok(fresh);
  assert.equal(fresh.count, 1);
  assert.equal(fresh.liveCount, 1);
  assert.equal(fresh.patches['NFL:DET@MIN'].awayScore, 10);

  const expired = parseCachedLiveBundle(
    {
      cachedAtMs: now - 13 * 60 * 60 * 1000,
      patches: fresh.patches,
    },
    now
  );
  assert.equal(expired, null);

  const empty = parseCachedLiveBundle(
    {
      cachedAtMs: now - 1000,
      patches: {},
    },
    now
  );
  assert.equal(empty, null);
});

test('bundled national seed games contain no stale pre-sync live 1st-quarter scores', () => {
  const staleLive = NATIONAL_GAMES.filter((g) => g.status === 'live');
  assert.deepEqual(
    staleLive.map((g) => g.id),
    [],
    'Static NATIONAL_GAMES should not ship stale live scores that flash before live auto-sync'
  );
});

test('completed NFL Week 16 games and Week 17 NYE game are marked final with verified scores and espnEventIds', () => {
  const w16Games = NATIONAL_GAMES.filter((g) => g.league === 'NFL' && g.id.includes('-w16-'));
  assert.equal(w16Games.length, 16);
  for (const g of w16Games) {
    assert.equal(g.status, 'final', `Expected ${g.id} to be final, not ${g.status}`);
    assert.equal(typeof g.away.score, 'number', `Expected numeric away score for ${g.id}`);
    assert.equal(typeof g.home.score, 'number', `Expected numeric home score for ${g.id}`);
    assert.ok(g.espnEventId, `Expected espnEventId on ${g.id}`);
  }

  const nye = NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-w17-bal-cin-2026');
  assert.ok(nye);
  assert.equal(nye.status, 'final');
  assert.equal(nye.away.score, 30);
  assert.equal(nye.home.score, 37);
  assert.equal(nye.espnEventId, '401873156');

  // Verify ESPN_ENDPOINTS covers Weeks 16, 17, 18 and default NFL scoreboard
  const nflUrls = ESPN_ENDPOINTS.filter((ep) => ep.league === 'NFL').map((ep) => ep.url);
  assert.ok(nflUrls.some((u) => u.includes('week=16')));
  assert.ok(nflUrls.some((u) => u.includes('week=17')));
  assert.ok(nflUrls.some((u) => u.includes('week=18')));
  assert.ok(nflUrls.some((u) => u.endsWith('/nfl/scoreboard')));

  // Verify a future upcoming rematch with a different espnEventId cannot clobber a completed final
  const patches: Record<string, LiveScorePatch> = {};
  const finalPatch: LiveScorePatch = {
    league: 'NFL',
    espnEventId: '401873142',
    awayCode: 'BUF',
    homeCode: 'DEN',
    status: 'final',
    statusText: 'Final · NFL',
    timeLabel: 'Final',
    awayScore: 24,
    homeScore: 20,
    awayRecord: '13-2',
    homeRecord: '11-4',
  };
  const rematchPatch: LiveScorePatch = {
    league: 'NFL',
    espnEventId: '401899999',
    awayCode: 'BUF',
    homeCode: 'DEN',
    status: 'upcoming',
    statusText: 'TBD',
    timeLabel: 'TBD',
    awayScore: null,
    homeScore: null,
    awayRecord: '14-3',
    homeRecord: '12-5',
  };
  applyLivePatchToMap(patches, finalPatch);
  applyLivePatchToMap(patches, rematchPatch);
  assert.equal(patches['NFL:BUF@DEN'].status, 'final');
  assert.equal(patches['NFL:BUF@DEN'].awayScore, 24);

  const bufDen = NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-w16-buf-den-2026')!;
  const merged = mergeGamesWithUpdates(
    [bufDen],
    [],
    { 'NFL:BUF@DEN': rematchPatch },
    {}
  );
  assert.equal(merged[0].status, 'final');
  assert.equal(merged[0].away.score, 24);
  assert.equal(merged[0].home.score, 20);
});





import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMatchupKey,
  customGameDocToGame,
  mergeGamesWithUpdates,
  normalizeMatchupCode,
  parseEspnScoreboardEvents,
  slugifyGameId,
  type CustomGameDoc,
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

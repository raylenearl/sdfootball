import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SD_ARTICLES, SD_GAMES, SD_TEAMS } from '../data/sdSportsData';
import { NATIONAL_GAMES } from '../data/nationalGamesData';
import {
  GRAPHIC_DIMENSIONS,
  buildArticleGraphicSpec,
  buildGameGraphicSpec,
  resolveArticleGraphicLogos,
  wrapWordsToLines,
} from './graphicExport';
import {
  buildArticleSharePayload,
  buildFacebookShareUrl,
  buildGameSharePayload,
  buildXShareUrl,
  triggerNativeShare,
} from './shareUtils';
import {
  NEWSLETTER_CADENCE_OPTIONS,
  NEWSLETTER_EMAIL_MAX_LENGTH,
  createSubscriberDocId,
  dedupeSubscribersByEmail,
  formatSubscribersCsv,
  isValidSubscriberDocId,
  validateNewsletterEmail,
} from './newsletterValidation';

test('Game graphic specs support 1080x1080 and 1080x1350 with winner detection and SDFN branding', () => {
  const mnf = NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-ne-kc-2026');
  assert.ok(mnf, 'Expected MNF game');

  const sq = buildGameGraphicSpec(mnf!, '1080x1080');
  assert.equal(sq.width, 1080);
  assert.equal(sq.height, 1080);
  assert.equal(sq.filename, 'sdfn-ne-at-kc-1080x1080.png');
  assert.equal(sq.brandTag, 'SAN DIEGO FOOTBALL NETWORK');
  assert.equal(sq.awayWon, true);
  assert.equal(sq.homeWon, false);
  assert.equal(sq.away.score, '23');
  assert.equal(sq.home.score, '20');
  assert.deepEqual(sq.lineScoreHeaders, ['1', '2', '3', '4']);
  assert.deepEqual(sq.awayLineScores, [7, 6, 0, 10]);

  const tall = buildGameGraphicSpec(mnf!, '1080x1350');
  assert.equal(tall.width, 1080);
  assert.equal(tall.height, 1350);
  assert.equal(tall.filename, 'sdfn-ne-at-kc-1080x1350.png');
  assert.equal(GRAPHIC_DIMENSIONS['1080x1080'].width, 1080);
  assert.equal(GRAPHIC_DIMENSIONS['1080x1350'].height, 1350);
  assert.equal(sq.topPerformersMode, 'single');
  assert.equal(sq.topPerformerName, 'Tommy DeVito');
  assert.equal(sq.topPerformerTeamCode, 'NE');

  const sfLac = NATIONAL_GAMES.find((g) => g.id === 'g-nat-nfl-sf-lac-2026');
  assert.ok(sfLac, 'Expected SF at LAC game with team stats');
  const sfSq = buildGameGraphicSpec(sfLac!, '1080x1080');
  const sfTall = buildGameGraphicSpec(sfLac!, '1080x1350');
  assert.equal(sfSq.teamStats.length, 4);
  assert.equal(sfTall.teamStats.length, 5);
  assert.equal(sfSq.teamStatsTitle, 'TEAM STATS');

  const withSummary = buildGameGraphicSpec(mnf!, '1080x1350', {
    statComparison: [
      { label: 'Total Yards', awayValue: '362', homeValue: '248', awayShare: 59 },
      { label: 'Passing Yards', awayValue: '255', homeValue: '109', awayShare: 70 },
      { label: 'Rushing Yards', awayValue: '107', homeValue: '139', awayShare: 43 },
      { label: 'First Downs', awayValue: '22', homeValue: '15', awayShare: 59 },
      { label: 'Turnovers', awayValue: '0', homeValue: '1', awayShare: 100 },
      { label: 'Penalties', awayValue: '4-35', homeValue: '6-50', awayShare: 58 },
    ],
    scoringPlays: [],
    teamLeaders: [
      {
        teamCode: 'NE',
        leaders: [
          { category: 'Passing', name: 'Tommy DeVito', teamCode: 'NE', line: '23/36, 255 YDS, 2 TD' },
          { category: 'Rushing', name: 'Rhamondre Stevenson', teamCode: 'NE', line: '18 CAR, 76 YDS' },
          { category: 'Receiving', name: 'Hunter Henry', teamCode: 'NE', line: '6 REC, 84 YDS, TD' },
        ],
      },
      {
        teamCode: 'KC',
        leaders: [
          { category: 'Passing', name: 'Patrick Mahomes', teamCode: 'KC', line: '15/27, 109 YDS, 0 TD' },
          { category: 'Rushing', name: 'Kenneth Walker', teamCode: 'KC', line: '21 CAR, 113 YDS, 2 TD' },
          { category: 'Receiving', name: 'Travis Kelce', teamCode: 'KC', line: '5 REC, 49 YDS' },
        ],
      },
    ],
    recapParagraphs: [],
  });
  assert.equal(withSummary.topPerformersMode, 'teams');
  assert.equal(withSummary.topPerformerLabel, 'TOP PERFORMERS');
  assert.equal(withSummary.teamLeaders.length, 2);
  assert.equal(withSummary.teamLeaders[0].leaders.length, 3);
  assert.equal(withSummary.teamStats.length, 5);
  assert.equal(withSummary.teamStats[4].awayShare, 92);

  const sqSummary = buildGameGraphicSpec(mnf!, '1080x1080', {
    statComparison: [
      { label: 'Total Yards', awayValue: '362', homeValue: '248', awayShare: 59 },
      { label: 'Passing Yards', awayValue: '255', homeValue: '109', awayShare: 70 },
    ],
    scoringPlays: [],
    teamLeaders: [
      {
        teamCode: 'NE',
        leaders: [
          { category: 'Passing', name: 'Tommy DeVito', teamCode: 'NE', line: '23/36, 255 YDS, 2 TD' },
          { category: 'Rushing', name: 'Rhamondre Stevenson', teamCode: 'NE', line: '18 CAR, 76 YDS' },
          { category: 'Receiving', name: 'Hunter Henry', teamCode: 'NE', line: '6 REC, 84 YDS, TD' },
        ],
      },
    ],
    recapParagraphs: [],
  });
  assert.equal(sqSummary.teamLeaders[0].leaders.length, 2);
});

test('Article graphic specs and text wrapping handle top stories cleanly', () => {
  const lead = SD_ARTICLES[0];
  const nflArticle = SD_ARTICLES.find((a) => a.id === 'a-nfl-week15-recap-2026');
  assert.ok(nflArticle);
  const sdsuArticle = SD_ARTICLES.find((a) => a.id === 'a-sdsu-2027-noncon-schedule');
  assert.ok(sdsuArticle);
  const sdsuTeam = SD_TEAMS.find((t) => t.id === sdsuArticle!.teamId);

  const specLead = buildArticleGraphicSpec(lead, undefined, '1080x1350');
  assert.equal(specLead.width, 1080);
  assert.equal(specLead.height, 1350);
  assert.equal(specLead.brandTag, 'SAN DIEGO FOOTBALL NETWORK');
  assert.ok(specLead.keyNumbers.length > 0 && specLead.keyNumbers.length <= 4);

  const specTeam = buildArticleGraphicSpec(sdsuArticle!, sdsuTeam, '1080x1080');
  assert.equal(specTeam.width, 1080);
  assert.equal(specTeam.height, 1080);
  assert.equal(specTeam.bgGradient[1], sdsuTeam?.primaryColor);
  assert.equal('brandLogoSrc' in specLead, false);
  assert.equal('brandLogoSrc' in specTeam, false);

  const nflLogos = resolveArticleGraphicLogos(nflArticle!);
  assert.deepEqual(
    nflLogos.map((l) => l.code),
    ['CAR', 'BUF', 'DET', 'SF']
  );
  assert.equal(specTeam.featureLogos.length, 1);

  const jucoArticle = SD_ARTICLES.find((a) => a.id === 'a-sd-juco-fb-roundup');
  assert.ok(jucoArticle);
  assert.equal(resolveArticleGraphicLogos(jucoArticle!).length, 4);

  for (const a of SD_ARTICLES) {
    const t = SD_TEAMS.find((team) => team.id === a.teamId);
    for (const logo of resolveArticleGraphicLogos(a, t)) {
      const diskPath = path.join(process.cwd(), 'public', logo.logoSrc.replace(/^\//, ''));
      assert.ok(fs.existsSync(diskPath), `Missing logo file for ${a.id}: ${logo.logoSrc}`);
    }
  }

  const wrapped = wrapWordsToLines(
    ['San', 'Diego', 'Football', 'Network', 'covers', 'every', 'county', 'program'],
    (s) => s.length * 10,
    180,
    2
  );
  assert.equal(wrapped.length, 2);
  assert.ok(wrapped[1].endsWith('…'));
});

test('Share helpers build article and game payloads, invoke native share, handle AbortError, and fall back to clipboard', async () => {
  const sampleGame = SD_GAMES[0];
  const gamePayload = buildGameSharePayload(sampleGame, 'https://www.sdfootball.net/games/test');
  assert.ok(gamePayload.title.includes('San Diego Football Network'));
  assert.equal(gamePayload.url, 'https://www.sdfootball.net/games/test');

  const artPayload = buildArticleSharePayload(SD_ARTICLES[0], 'https://www.sdfootball.net/articles/test');
  assert.ok(artPayload.title.includes(SD_ARTICLES[0].title));

  let sharedCalled = 0;
  let copiedValue = '';
  const nativeOutcome = await triggerNativeShare(artPayload, {
    nativeShare: async () => {
      sharedCalled += 1;
    },
    copyText: async (text) => {
      copiedValue = text;
    },
  });
  assert.equal(nativeOutcome.status, 'shared');
  assert.equal(sharedCalled, 1);
  assert.equal(copiedValue, '');

  const cancelledOutcome = await triggerNativeShare(artPayload, {
    nativeShare: async () => {
      const err = new Error('User canceled');
      err.name = 'AbortError';
      throw err;
    },
    copyText: async (text) => {
      copiedValue = text;
    },
  });
  assert.equal(cancelledOutcome.status, 'cancelled');
  assert.equal(copiedValue, '');

  const fallbackOutcome = await triggerNativeShare(artPayload, {
    copyText: async (text) => {
      copiedValue = text;
    },
  });
  assert.equal(fallbackOutcome.status, 'copied');
  assert.equal(copiedValue, artPayload.url);

  const fbUrl = buildFacebookShareUrl(artPayload.url);
  assert.equal(
    fbUrl,
    'https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fwww.sdfootball.net%2Farticles%2Ftest'
  );

  const xUrl = new URL(buildXShareUrl(artPayload));
  assert.equal(xUrl.origin, 'https://x.com');
  assert.equal(xUrl.pathname, '/intent/tweet');
  assert.equal(xUrl.searchParams.get('url'), artPayload.url);
  assert.equal(xUrl.searchParams.get('via'), 'sdfootball');
  assert.ok(xUrl.searchParams.get('text')?.includes(SD_ARTICLES[0].title));
  assert.ok(!xUrl.searchParams.get('text')?.includes('| San Diego Football Network'));
});

test('Newsletter email validation and Firestore subscriber doc ID match blueprint and security rules constraints', () => {
  assert.equal(validateNewsletterEmail('').valid, false);
  assert.equal(validateNewsletterEmail('not-an-email').valid, false);
  assert.equal(validateNewsletterEmail('a@b').valid, false);
  assert.equal(
    validateNewsletterEmail(`${'a'.repeat(NEWSLETTER_EMAIL_MAX_LENGTH)}@example.com`).valid,
    false
  );

  const ok = validateNewsletterEmail('  Fan@SDfootball.NET ');
  assert.equal(ok.valid, true);
  assert.equal(ok.email, 'fan@sdfootball.net');

  const docId = createSubscriberDocId(1766380000000, 'abc123');
  assert.ok(isValidSubscriberDocId(docId));
  assert.deepEqual(
    NEWSLETTER_CADENCE_OPTIONS.map((o) => o.id),
    ['both', 'weekly', 'gameday']
  );

  const rulesSource = fs.readFileSync(path.join(process.cwd(), 'firestore.rules'), 'utf8');
  assert.ok(rulesSource.includes('match /newsletterSubscribers/{subscriberId}'));
  assert.ok(
    rulesSource.includes('allow list: if isSignedIn() && request.query.limit <= 250 && isAdmin();')
  );
  assert.ok(rulesSource.includes('allow update: if false;'));
  assert.ok(rulesSource.includes('isValidNewsletterSubscriber(incoming(), subscriberId)'));
});

test('Newsletter subscriber deduplication and CSV export neutralize formulas and preserve order', () => {
  const rows = [
    {
      email: 'Fan@Example.com',
      cadence: 'both' as const,
      source: 'right_rail' as const,
      createdAtIso: '2026-12-25T19:00:00.000Z',
    },
    {
      email: 'fan@example.com',
      cadence: 'weekly' as const,
      source: 'footer' as const,
      createdAtIso: '2026-12-24T19:00:00.000Z',
    },
    {
      email: '=SUM(A1:A2)@evil.test',
      cadence: 'gameday' as const,
      source: 'footer' as const,
      createdAtIso: null,
    },
  ];

  const deduped = dedupeSubscribersByEmail(rows);
  assert.equal(deduped.length, 2);
  assert.equal(deduped[0].cadence, 'both');
  assert.equal(deduped[1].email, '=SUM(A1:A2)@evil.test');

  const csv = formatSubscribersCsv(deduped);
  const lines = csv.split('\n');
  assert.equal(lines[0], 'email,cadence,source,subscribed_at');
  assert.equal(lines[1], 'fan@example.com,both,right_rail,2026-12-25T19:00:00.000Z');
  assert.equal(lines[2], "'=sum(a1:a2)@evil.test,gameday,footer,");
});

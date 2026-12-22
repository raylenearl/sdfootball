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
  wrapWordsToLines,
} from './graphicExport';
import {
  buildArticleSharePayload,
  buildGameSharePayload,
  triggerNativeShare,
} from './shareUtils';
import {
  NEWSLETTER_CADENCE_OPTIONS,
  NEWSLETTER_EMAIL_MAX_LENGTH,
  createSubscriberDocId,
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
});

test('Article graphic specs and text wrapping handle top stories cleanly', () => {
  const lead = SD_ARTICLES[0];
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
  assert.ok(rulesSource.includes('allow update: if false;'));
  assert.ok(rulesSource.includes('isValidNewsletterSubscriber(incoming(), subscriberId)'));
});

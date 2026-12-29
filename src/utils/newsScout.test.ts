import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SD_ARTICLES } from '../data/sdSportsData';
import type { PublishedArticleDoc } from '../types';
import {
  SCOUT_LIMITS,
  extractJsonFromModelOutput,
  isSimilarHeadline,
  mergeSiteArticles,
  normalizeScoutDraft,
  publishedDocToArticle,
  sanitizeHttpUrl,
  sanitizeImageUrl,
  slugifyArticleId,
} from './newsScout';

describe('newsScout URL & input sanitization', () => {
  it('allows only http and https external URLs and strips dangerous schemes', () => {
    assert.equal(sanitizeHttpUrl('https://espn.com/nfl/story'), 'https://espn.com/nfl/story');
    assert.equal(sanitizeHttpUrl('http://example.com/news'), 'http://example.com/news');
    assert.equal(sanitizeHttpUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>'), null);
    assert.equal(sanitizeHttpUrl('vbscript:msgbox(1)'), null);
    assert.equal(sanitizeHttpUrl('/relative/path'), null);
  });

  it('allows only safe http/https or local /assets/ image URLs and rejects traversal or scripts', () => {
    assert.equal(sanitizeImageUrl('/assets/football.jpg'), '/assets/football.jpg');
    assert.equal(
      sanitizeImageUrl('https://cdn.example.com/photo.jpg'),
      'https://cdn.example.com/photo.jpg'
    );
    assert.equal(sanitizeImageUrl('/assets/../etc/passwd'), '');
    assert.equal(sanitizeImageUrl('javascript:alert(1)'), '');
    assert.equal(sanitizeImageUrl('//evil.example.com/a.jpg'), '');
  });

  it('creates Firestore-safe scout article IDs within length cap', () => {
    const id = slugifyArticleId('Chargers & Aztecs Rumor Wire: Big 2026 Trade Buzz!!!');
    assert.ok(id.startsWith('scout-'));
    assert.ok(id.length <= SCOUT_LIMITS.articleIdMax);
    assert.match(id, /^[a-z0-9-]+$/);
  });
});

describe('newsScout JSON extraction & normalization', () => {
  it('extracts JSON from fenced markdown blocks or surrounding prose', () => {
    const fenced = 'Here are the stories:\n```json\n{"articles":[{"title":"Test"}]}\n```\nDone.';
    assert.deepEqual(extractJsonFromModelOutput(fenced), { articles: [{ title: 'Test' }] });

    const bare = 'Result: {"articles":[{"title":"Raw"}]}';
    assert.deepEqual(extractJsonFromModelOutput(bare), { articles: [{ title: 'Raw' }] });
  });

  it('normalizes raw scout output to Firestore blueprint bounds and merges grounding citations', () => {
    const normalized = normalizeScoutDraft(
      {
        title: 'NFL Coaching Carousel Heats Up Ahead of Week 17',
        kicker: 'NFL Rumor Wire',
        deck: 'Multiple league insiders report front offices are accelerating interviews.',
        league: 'NFL',
        storyType: 'rumor',
        body: [
          'First reported paragraph covering coaching movement across the league.',
          'Second paragraph examining playoff implications and draft positioning.',
        ],
        keyNumbers: [{ label: 'Openings', value: '5' }],
        sources: [
          { title: 'Malicious', url: 'javascript:alert(1)' },
          { title: 'ESPN Wire', url: 'https://www.espn.com/nfl/story' },
        ],
      },
      [{ title: 'NFL.com Report', url: 'https://www.nfl.com/news/coaching-buzz' }],
      'nfl',
      new Date('2026-12-29T18:00:00.000Z')
    );

    assert.ok(normalized);
    assert.equal(normalized.league, 'NFL');
    assert.deepEqual(normalized.categories, ['pro']);
    assert.equal(normalized.storyType, 'rumor');
    assert.equal(normalized.visualKey, 'scout-rumor-wire');
    assert.equal(normalized.sources.length, 2);
    assert.ok(normalized.sources.every((s) => s.url.startsWith('https://')));
  });

  it('detects near-duplicate headlines to avoid drafting repeat stories', () => {
    assert.equal(
      isSimilarHeadline('Chargers eyeing veteran receiver before playoffs', [
        'Chargers Eyeing Veteran Receiver Ahead of Playoffs',
      ]),
      true
    );
    assert.equal(
      isSimilarHeadline('Arizona tops Duke in Holiday Bowl thriller', [
        'NFL playoff picture entering Week 17',
      ]),
      false
    );
  });
});

describe('mergeSiteArticles', () => {
  it('keeps static lead story first and inserts approved articles cleanly without duplicates', () => {
    const approved: PublishedArticleDoc = {
      articleId: 'scout-20261229-nfl-playoff-buzz',
      title: 'NFL Playoff Seeding Scenarios Entering Final Weekend',
      kicker: 'NFL Wire',
      deck: 'Three divisions remain undecided heading into the final regular-season slate.',
      categories: ['pro'],
      league: 'NFL',
      publishedAgo: 'Dec 29, 2026',
      publishedAtIso: '2026-12-29T19:00:00.000Z',
      readTime: '3 min read',
      visualKey: 'scout-nfl-wire',
      imageUrl: '',
      imageAlt: 'NFL Wire graphic',
      caption: 'NFL playoff picture graphic',
      storyType: 'breaking',
      body: [
        'Paragraph one detailing the AFC and NFC wild-card scenarios.',
        'Paragraph two highlighting key tiebreakers and injury updates.',
      ],
      pullQuote: '',
      keyNumbers: [{ label: 'Spots Open', value: '3' }],
      sources: [{ title: 'NFL.com', url: 'https://www.nfl.com/standings' }],
      createdBy: 'admin-uid',
      updatedBy: 'admin-uid',
    };

    const merged = mergeSiteArticles(SD_ARTICLES, [approved]);
    assert.equal(merged[0].id, SD_ARTICLES[0].id);
    assert.equal(merged[0].isLead, true);
    assert.equal(merged[1].id, approved.articleId);
    assert.equal(merged.length, SD_ARTICLES.length + 1);

    const converted = publishedDocToArticle(approved);
    assert.equal(converted.isLead, undefined);
    assert.equal(converted.sources?.length, 1);
  });
});

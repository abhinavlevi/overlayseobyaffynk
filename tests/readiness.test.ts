import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateAIReadiness } from '../src/lib/readiness/score.ts';

test('calculateAIReadiness returns 0 and locked state for empty input', () => {
  const res = calculateAIReadiness({ websiteConnected: false });
  assert.equal(res.overallScore, 0);
  assert.equal(res.optimizationUnlocked, false);
  assert.equal(res.state, 'Learning');
  assert.ok(res.missingItems.length > 0);
});

test('calculateAIReadiness enforces 90% threshold before unlocking optimization', () => {
  const partial = calculateAIReadiness({
    websiteConnected: true,
    businessDescription: 'We build cloud infrastructure.',
    niche: 'SaaS',
    businessConfirmed: true,
    primaryAudience: 'DevOps engineers',
    customerProblemsCount: 1,
    audienceConfirmed: true,
    toneStyle: 'professional',
    voiceConfirmed: true,
    pagesCrawledCount: 1,
    sectionsAnalyzedCount: 0,
    targetKeywordsCount: 2,
    seoGoalsCount: 1,
    conversionGoal: 'Improve Google rankings',
    userFeedbackCount: 1,
  });
  assert.ok(partial.overallScore < 90);
  assert.equal(partial.optimizationUnlocked, false);

  const complete = calculateAIReadiness({
    websiteConnected: true,
    businessDescription: 'We build cloud infrastructure.',
    niche: 'SaaS',
    businessConfirmed: true,
    primaryAudience: 'DevOps engineers',
    customerProblemsCount: 1,
    audienceConfirmed: true,
    toneStyle: 'professional',
    voiceConfirmed: true,
    pagesCrawledCount: 5,
    sectionsAnalyzedCount: 4,
    targetKeywordsCount: 3,
    seoGoalsCount: 2,
    conversionGoal: 'Improve Google rankings',
    userFeedbackCount: 1,
  });
  assert.equal(complete.overallScore, 100);
  assert.equal(complete.optimizationUnlocked, true);
  assert.equal(complete.state, 'Optimization ready');
});

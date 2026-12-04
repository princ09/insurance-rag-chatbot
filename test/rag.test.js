import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Retriever, compose, detectLang } from '../docs/rag.js';
const kb = JSON.parse(fs.readFileSync(new URL('../docs/kb.json', import.meta.url)));
const R = new Retriever(kb);
const ask = (q) => R.search(q);
const top = (q) => ask(q).top[0].fact;

test('language detection', () => {
  assert.equal(detectLang('What is the free look period?'), 'en');
  assert.equal(detectLang('फ्री लुक पीरियड कितने दिन का होता है?'), 'hi');
  assert.equal(detectLang('फ्री लुक कालावधी किती दिवसांचा आहे?'), 'mr');
  assert.equal(detectLang('death claim kitne din me milta hai'), 'hi-latn');
});
const cases = [
  ['How many days is the free look period for life insurance?', 'free-look-life'],
  ['How long does the insurer have to approve a cashless request?', 'cashless-timelines'],
  ['What is the moratorium period in health insurance?', 'moratorium-health'],
  ['How do I complain to the Insurance Ombudsman?', ['ombudsman-eligibility','complaint-path']],
  ['What is subrogation?', 'subrogation-contribution'],
  ['what is the waiting period for pre-existing diseases', 'ped-waiting'],
  ['Can the insurer reject my renewal because I claimed last year?', 'renewal-health'],
  ['What is the third party cover in motor insurance and IDV?', 'motor-insurance'],
  ['फ्री लुक पीरियड कितने दिन का होता है?', ['free-look-life','free-look-health']],
  ['कैशलेस क्लेम के लिए बीमा कंपनी को कितना समय मिलता है?', 'cashless-timelines'],
  ['बीमा लोकपाल के पास शिकायत कैसे करें?', ['ombudsman-eligibility','ombudsman-limit','complaint-path']],
  ['मोराटोरियम पीरियड क्या है', 'moratorium-health'],
  ['नॉमिनी बदलने में कितना समय लगता है', 'service-requests'],
  ['आरोग्य विम्यात मोरॅटोरियम कालावधी काय आहे?', 'moratorium-health'],
  ['मृत्यू दावा किती दिवसांत निकाली निघतो?', 'death-claim-timeline'],
  ['विमा लोकपालाकडे तक्रार कशी करावी?', ['ombudsman-eligibility','complaint-path']],
  ['death claim kitne din me milta hai', 'death-claim-timeline'],
  ['cashless claim ka time limit kya hai', 'cashless-timelines'],
  ['What is the maximum amount the Insurance Ombudsman can award?', ['ombudsman-limit','ombudsman-award']],
  ['How many days to settle a non-cashless health claim?', 'health-claim-settlement'],
  ['When is a surveyor needed for a motor claim?', 'general-claim-survey'],
  ['What happens to unclaimed insurance money after 10 years?', 'unclaimed-amounts'],
  ['How do I revive a lapsed life policy?', 'lapse-revival'],
  ['How many days does the new insurer have to accept a port request?', 'portability'],
  ['लोकपाल की सीमा कितने लाख है', ['ombudsman-limit','ombudsman-award']],
];
for (const [q, f] of cases) test('retrieves ' + [].concat(f)[0] + ' for: ' + q, () => assert.ok([].concat(f).includes(top(q)), `${q} -> ${top(q)}`));
test('answers in the question language', () => {
  assert.equal(compose(R, ask('फ्री लुक पीरियड कितने दिन का होता है?')).lang, 'hi');
  assert.match(compose(R, ask('फ्री लुक कालावधी किती दिवसांचा आहे?')).answer.text, /30 दिवसांचा/);
  assert.match(compose(R, ask('What is the free look period?')).answer.text, /30 day/);
});
test('refuses off-topic questions instead of guessing', () => {
  for (const q of ['who won the cricket world cup', 'how to bake a chocolate cake', 'bitcoin price today', 'मौसम कैसा रहेगा कल'])
    assert.equal(ask(q).confident, false, q);
});
test('every answer carries citations', () => {
  const a = compose(R, ask('What is Section 45?')); assert.ok(a.cites.length > 0); assert.ok(a.cites.every(c => c.url.startsWith('http')));
});

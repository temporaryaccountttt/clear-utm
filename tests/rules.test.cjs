'use strict';

const assert = require('node:assert/strict');
const manifest = require('../manifest.json');
const rules = require('../rules.json').sort((a, b) => b.priority - a.priority);

const origin = 'https://example.com';
const paths = [
  ["/?utm_source=chatgpt.com", "/"],
  ["/?utm_source=google", "/"],
  ["/?utm_source=bing", "/"],
  ["/?utm_source=newsletter", "/"],
  ["/a?UTM_SOURCE=CHATGPT.COM", "/a"],
  ["/a?utm_source=chatgpt.com#top", "/a#top"],
  ["/a?utm_source=chatgpt.com&q=x#top", "/a?q=x#top"],
  ["/a?q=x&utm_source=foo#top", "/a?q=x#top"],
  ["/a?q=x&utm_source=foo&lang=ja#top", "/a?q=x&lang=ja#top"],
  ["/a?utm_source=foo&utm_source=bar&q=x", "/a?q=x"],
  ["/a?utm_source=foo&utm_source=bar", "/a"],
  ["/a?utm_source=foo&q=x&UTM_SOURCE=bar#anchor", "/a?q=x#anchor"],
  ["/a?q=x&utm_source=foo&utm_source=bar&lang=ja", "/a?q=x&lang=ja"],
  ["/a?utm_source=foo&utm_medium=email", "/a?utm_medium=email"],
  ["/a?next=%3Futm_source%3Dfoo", "/a?next=%3Futm_source%3Dfoo"],
  ["/a#?utm_source=foo", "/a#?utm_source=foo"],
  ["/a?notutm_source=foo", "/a?notutm_source=foo"],
  ["/a?utm_source_extra=foo", "/a?utm_source_extra=foo"],
  ["/a?q=utm_source=foo", "/a?q=utm_source=foo"],
  ["/a?utm_source=foo&", "/a"],
  ["/a?q=x&utm_source=foo&", "/a?q=x"],
  ["/a?utm_source=%E6%97%A5%E6%9C%AC&x=%2F%26", "/a?x=%2F%26"],
  ["/a?utm_source=a=b=c&x=1", "/a?x=1"],
  ["/a?%=x&UTM_Source=foo&x=1&x=2#h", "/a?%=x&x=1&x=2#h"],
  ["/utm_source=foo", "/utm_source=foo"],
  ["/a?utm_medium=email&utm_campaign=summer", "/a?utm_medium=email&utm_campaign=summer"],
  ["/a?utm_source=foo&x=", "/a?x="],
  ["/a?q=x&utm_source=foo&x=#h", "/a?q=x&x=#h"],
  ["/a?%75tm_source=foo", "/a?%75tm_source=foo"],
];

const urls = [
  ["http://example.com/a?utm_source=", "http://example.com/a"],
  ["http://example.com/a?utm_source", "http://example.com/a"],
  ["ftp://example.com/a?utm_source=foo", "ftp://example.com/a?utm_source=foo"],
];

function cleanUrl(url, method = 'get', resourceType = 'main_frame') {
  for (let redirects = 0; redirects < 20; redirects++) {
    let redirected = false;

    for (const { condition, action } of rules) {
      if (!condition.requestMethods.includes(method)) continue;
      if (!condition.resourceTypes.includes(resourceType)) continue;

      const flags = condition.isUrlFilterCaseSensitive ? '' : 'i';
      const match = new RegExp(condition.regexFilter, flags).exec(url);
      if (!match) continue;

      const next = action.redirect.regexSubstitution.replace(
        /\\(\d)/g, (_, index) => match[Number(index)] ?? ''
      );
      if (next === url) throw new Error('Redirect loop');

      url = next;
      redirected = true;
      break;
    }

    if (!redirected) return url;
  }

  throw new Error('Too many redirects');
}

assert.equal(manifest.manifest_version, 3);
assert.equal(manifest.declarative_net_request.rule_resources[0].path, 'rules.json');
assert.equal(new Set(rules.map(rule => rule.id)).size, rules.length);

for (const [input, expected] of paths) {
  assert.equal(cleanUrl(origin + input), origin + expected, input);
}

for (const [input, expected] of urls) {
  assert.equal(cleanUrl(input), expected, input);
}

const sample = origin + '/?utm_source=foo';
assert.equal(cleanUrl(sample, 'post'), sample);
for (const type of ['sub_frame', 'xmlhttprequest', 'image']) {
  assert.equal(cleanUrl(sample, 'get', type), sample);
}

console.log('URL rule tests passed');

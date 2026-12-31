'use strict';
const assert = require('node:assert/strict');
const manifest = require('../manifest.json');
const rules = require('../rules.json');
const cases = [
  [
    "https://example.com/?utm_source=chatgpt.com",
    "https://example.com/"
  ],
  [
    "https://example.com/?utm_source=google",
    "https://example.com/"
  ],
  [
    "https://example.com/?utm_source=bing",
    "https://example.com/"
  ],
  [
    "https://example.com/?utm_source=newsletter",
    "https://example.com/"
  ],
  [
    "http://example.com/a?utm_source=",
    "http://example.com/a"
  ],
  [
    "http://example.com/a?utm_source",
    "http://example.com/a"
  ],
  [
    "https://example.com/a?UTM_SOURCE=CHATGPT.COM",
    "https://example.com/a"
  ],
  [
    "https://example.com/a?utm_source=chatgpt.com#top",
    "https://example.com/a#top"
  ],
  [
    "https://example.com/a?utm_source=chatgpt.com&q=x#top",
    "https://example.com/a?q=x#top"
  ],
  [
    "https://example.com/a?q=x&utm_source=foo#top",
    "https://example.com/a?q=x#top"
  ],
  [
    "https://example.com/a?q=x&utm_source=foo&lang=ja#top",
    "https://example.com/a?q=x&lang=ja#top"
  ],
  [
    "https://example.com/a?utm_source=foo&utm_source=bar&q=x",
    "https://example.com/a?q=x"
  ],
  [
    "https://example.com/a?utm_source=foo&utm_source=bar",
    "https://example.com/a"
  ],
  [
    "https://example.com/a?utm_source=foo&q=x&UTM_SOURCE=bar#anchor",
    "https://example.com/a?q=x#anchor"
  ],
  [
    "https://example.com/a?q=x&utm_source=foo&utm_source=bar&lang=ja",
    "https://example.com/a?q=x&lang=ja"
  ],
  [
    "https://example.com/a?utm_source=foo&utm_medium=email",
    "https://example.com/a?utm_medium=email"
  ],
  [
    "https://example.com/a?next=%3Futm_source%3Dfoo",
    "https://example.com/a?next=%3Futm_source%3Dfoo"
  ],
  [
    "https://example.com/a#?utm_source=foo",
    "https://example.com/a#?utm_source=foo"
  ],
  [
    "https://example.com/a?notutm_source=foo",
    "https://example.com/a?notutm_source=foo"
  ],
  [
    "https://example.com/a?utm_source_extra=foo",
    "https://example.com/a?utm_source_extra=foo"
  ],
  [
    "https://example.com/a?q=utm_source=foo",
    "https://example.com/a?q=utm_source=foo"
  ],
  [
    "https://example.com/a?utm_source=foo&",
    "https://example.com/a"
  ],
  [
    "https://example.com/a?q=x&utm_source=foo&",
    "https://example.com/a?q=x"
  ],
  [
    "https://example.com/a?utm_source=%E6%97%A5%E6%9C%AC&x=%2F%26",
    "https://example.com/a?x=%2F%26"
  ],
  [
    "https://example.com/a?utm_source=a=b=c&x=1",
    "https://example.com/a?x=1"
  ],
  [
    "https://example.com/a?%=x&UTM_Source=foo&x=1&x=2#h",
    "https://example.com/a?%=x&x=1&x=2#h"
  ],
  [
    "https://example.com/utm_source=foo",
    "https://example.com/utm_source=foo"
  ],
  [
    "https://example.com/a?utm_medium=email&utm_campaign=summer",
    "https://example.com/a?utm_medium=email&utm_campaign=summer"
  ],
  [
    "https://example.com/a?utm_source=foo&x=",
    "https://example.com/a?x="
  ],
  [
    "https://example.com/a?q=x&utm_source=foo&x=#h",
    "https://example.com/a?q=x&x=#h"
  ],
  [
    "https://example.com/a?%75tm_source=foo",
    "https://example.com/a?%75tm_source=foo"
  ],
  [
    "ftp://example.com/a?utm_source=foo",
    "ftp://example.com/a?utm_source=foo"
  ]
];

assert.equal(manifest.manifest_version,3);
assert.equal(manifest.declarative_net_request.rule_resources[0].path,'rules.json');
assert.equal(new Set(rules.map(r=>r.id)).size,rules.length);

const simulate = (url,method="get",type="main_frame")=>{
 for(let i=0;i<20;i++){
  let match=false;
  for(const r of [...rules].sort((a,b)=>b.priority-a.priority)){
   const c=r.condition;
   if(!c.requestMethods.includes(method)||!c.resourceTypes.includes(type))continue;
   const m=new RegExp(c.regexFilter,c.isUrlFilterCaseSensitive?"":"i").exec(url);
   if(!m)continue;
   const next=r.action.redirect.regexSubstitution.replace(/\\([0-9])/g,(_,n)=>m[Number(n)]??"");
   if(next===url)throw new Error("self redirect");
   url=next;match=true;break;
  }
  if(!match)return url;
 }
 throw new Error("redirect limit");
};

for (const [input, expected] of cases) {
  assert.equal(simulate(input), expected, input);
}
const sample = 'https://example.com/?utm_source=foo';
for (const [method, type] of [['post','main_frame'],['get','sub_frame'],['get','xmlhttprequest'],['get','image']]) {
  assert.equal(simulate(sample, method, type), sample);
}
console.log(`PASS ${cases.length + 4} URL/filter test cases (simulation).`);

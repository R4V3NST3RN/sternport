// Vytáhne z index.html esc() a hi() a ověří zvýrazňování.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadHi } from "./helpers.mjs";

const { esc, hi } = loadHi();

function check(text, q, exp){
  test(`hi | ${JSON.stringify(text)} + ${JSON.stringify(q)}`, () => {
    const got = hi(text, q);
    if(exp !== undefined) assert.equal(got, exp);
  });
}
check("Tom & Jerry", "&", "Tom <mark>&amp;</mark> Jerry");
check("Tom & Jerry", "amp", "Tom &amp; Jerry");
check("<b>bold</b>", "b", "&lt;<mark>b</mark>&gt;<mark>b</mark>old&lt;/<mark>b</mark>&gt;");
check("ABC abc", "b", "A<mark>B</mark>C a<mark>b</mark>c");
check("a.*b (x) [y]", ".*", "a<mark>.*</mark>b (x) [y]");
check("a.*b (x) [y]", "(", "a.*b <mark>(</mark>x) [y]");
check("a.*b (x) [y]", "[", "a.*b (x) <mark>[</mark>y]");
check("axxb", ".*", "axxb");
check(`Tom & "Jerry" <i>`, "", esc(`Tom & "Jerry" <i>`));
check(`Tom & "Jerry" <i>`, undefined, esc(`Tom & "Jerry" <i>`));
check("aaa", "aa", "<mark>aa</mark>a");
check(`Say "hi"`, '"', `Say <mark>&quot;</mark>hi<mark>&quot;</mark>`);

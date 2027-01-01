import test from 'node:test';
import assert from 'node:assert/strict';
import { appLogo, appMark } from '../src/ui/app-marks.js';

const apps=['outlook','slack','openreview','scholar','linkedin','car','pet','life','trip','bin','patent'];

test('launcher and notification icons stay distinct and safe to repeat in one document',()=>{
  for(const [render,size] of [[appLogo,64],[appMark,26]]) {
    const icons=apps.map(render);
    assert.deepEqual(apps.map(render),icons);
    assert.equal(new Set(icons).size,apps.length);
    for(const icon of icons) {
      assert.match(icon,new RegExp('^<svg [^>]*width="'+size+'" height="'+size+'"'));
      assert.match(icon,/aria-hidden="true"/);
      assert.match(icon,/focusable="false"/);
      assert.doesNotMatch(icon,/\b(id|href|src)="|url\(|<style|<script|undefined|NaN/);
    }
  }
});

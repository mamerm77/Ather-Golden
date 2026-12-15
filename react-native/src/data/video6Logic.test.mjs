import {test} from 'node:test'; import assert from 'node:assert/strict';
import {COLOR_SCHEMES,LANGUAGES18,searchLanguages,PRAYER_METHODS,clampOffset,searchSettings,SACRED_FREE,storageLabel,PAGE_COLORS,READING_LAYOUTS} from './video6Logic.ts';
test('video6 catalogues',()=>{assert.equal(COLOR_SCHEMES.length,7);assert.equal(LANGUAGES18.length,18);assert.equal(PAGE_COLORS.length,5);assert.equal(READING_LAYOUTS.length,3);assert.ok(PRAYER_METHODS.length>=6)});
test('search/clamp/labels',()=>{assert.deepEqual(searchLanguages('english'),['English']);assert.equal(clampOffset(99),30);assert.equal(clampOffset(-99),-30);assert.ok(searchSettings('prayer').length);assert.ok(SACRED_FREE.includes('free forever'));assert.equal(storageLabel(2048),'2.0 GB')});

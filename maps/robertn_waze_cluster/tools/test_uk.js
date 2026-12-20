'use strict';
const assert = require('assert');
const i = require('../src/i18n');
const words = require('../locales/uk.json').words;
for (const lang of [undefined,'DEUTSCH','ENGLISCH__UK','UKRAINISCH']) {
    i.setHmiLanguage(lang);
    assert.strictEqual(i.language(), 'uk');
    for (const key of Object.keys(words)) assert.strictEqual(i.t(key), words[key]);
}
assert.strictEqual(i.t('Maps on cluster'), 'Waze Кластер');
console.log(Object.keys(words).length, 'UK strings OK');

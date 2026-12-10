const assert = require("node:assert/strict");
const test = require("node:test");
const { translateOperator } = require("../translations");

test("translates Chen Li and Mcmean to Russian regardless of input casing", () => {
  assert.equal(translateOperator("CHEN LI", "ru"), "ЧЕН ЛИ");
  assert.equal(translateOperator("MCMEAN", "ru"), "МАКМИН");
  assert.equal(translateOperator("Chen li", "ru"), "ЧЕН ЛИ");
  assert.equal(translateOperator("Mcmean", "ru"), "МАКМИН");
});

test("preserves English and other locale behavior for uppercase operator names", () => {
  assert.equal(translateOperator("CHEN LI", "en"), "CHEN LI");
  assert.equal(translateOperator("MCMEAN", "en"), "MCMEAN");
  assert.equal(translateOperator("CHEN LI", "fr"), "CHEN LI");
  assert.equal(translateOperator("MCMEAN", "fr"), "MCMEAN");
});

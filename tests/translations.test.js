const assert = require("node:assert/strict");
const test = require("node:test");
const { translateMission, translateOperator } = require("../translations");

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

test("translates Craig to the Russian name while preserving its English spelling", () => {
  assert.equal(translateOperator("Craig", "ru"), "КРЕЙГ");
  assert.equal(translateOperator("CRAIG", "ru"), "КРЕЙГ");
  assert.equal(translateOperator("Craig", "en"), "Craig");
  assert.equal(translateOperator("Craig", "fr"), "Craig");
});

test("uses the approved Russian mission values without changing English keys", () => {
  const approved = {
    "Skip": "Пропустить",
    "Breach": "Штурм",
    "B.S.S": "B.S.S",
    "Basic Mission": "Базовое задание",
    "Bayonet": "Штык",
    "Clean Up": "Зачистка",
    "Common Only": "Только обычные",
    "Cover": "Прикрытие",
    "Hammer": "Молот",
    "HILDR": "HILDR",
    "Knife": "Нож",
    "Local": "Местные",
    "Logistics": "Доставка",
    "Rare Only": "Только редкие",
    "Recon": "Разведка",
    "Showdown": "Разборка",
    "Uncommon Only": "Только необычные"
  };

  for (const [key, russian] of Object.entries(approved)) {
    assert.equal(translateMission(key, "en"), key);
    assert.equal(translateMission(key, "ru"), russian);
  }
});

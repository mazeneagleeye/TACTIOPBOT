const { missionData } = require("../missionDataActive");

function assignBestOperators(missions) {
  const selected = missions
    .map((mission, slotIndex) => ({ mission, slotIndex }))
    .filter(({ mission }) => mission && mission.toLowerCase() !== "skip");

  selected.sort((a, b) => b.slotIndex - a.slotIndex);

  const perOperator = {};
  for (const { mission, slotIndex } of selected) {
    for (const [operator, value] of Object.entries(missionData[mission] || {})) {
      if (!perOperator[operator]) perOperator[operator] = {};
      perOperator[operator][slotIndex] = value;
    }
  }

  const results = {};
  for (const { mission } of selected) results[mission] = [];

  const tieGroups = {};
  for (const [operator, valuesBySlot] of Object.entries(perOperator)) {
    const entries = Object.entries(valuesBySlot).map(([slotIndex, value]) => ({
      slotIndex: Number(slotIndex),
      value
    }));
    const maxValue = Math.max(...entries.map(({ value }) => value));
    const bestSlots = entries
      .filter(({ value }) => value === maxValue)
      .sort((a, b) => b.slotIndex - a.slotIndex);
    const tieKey = bestSlots.map(({ slotIndex }) => slotIndex).join(",");
    if (!tieGroups[tieKey]) tieGroups[tieKey] = { slots: bestSlots, operators: [] };
    tieGroups[tieKey].operators.push({ op: operator, maxValue });
  }

  for (const { slots, operators } of Object.values(tieGroups)) {
    if (slots.length === 1) {
      const missionName = selected.find(({ slotIndex }) => slotIndex === slots[0].slotIndex).mission;
      for (const { op, maxValue } of operators) {
        results[missionName].push({ op, value: maxValue });
      }
      continue;
    }

    operators.sort((a, b) => a.op.localeCompare(b.op));
    const perSlot = Math.floor(operators.length / slots.length);
    const remainder = operators.length % slots.length;
    let operatorIndex = 0;

    for (let slotOffset = 0; slotOffset < slots.length; slotOffset += 1) {
      const count = perSlot + (slotOffset < remainder ? 1 : 0);
      const missionName = selected.find(
        ({ slotIndex }) => slotIndex === slots[slotOffset].slotIndex
      ).mission;
      for (let index = 0; index < count; index += 1) {
        const operator = operators[operatorIndex];
        results[missionName].push({ op: operator.op, value: operator.maxValue });
        operatorIndex += 1;
      }
    }
  }

  for (const mission of Object.keys(results)) {
    results[mission].sort((a, b) => (b.value - a.value) || a.op.localeCompare(b.op));
  }

  return results;
}

function getSelectedSlots(missions) {
  return missions
    .map((mission, slotIndex) => ({ mission, slotIndex }))
    .filter(({ mission }) => mission && mission.toLowerCase() !== "skip");
}

function getAllOperatorNames() {
  const operators = new Set();
  for (const missionOperators of Object.values(missionData)) {
    for (const operator of Object.keys(missionOperators || {})) operators.add(operator);
  }
  return Array.from(operators).sort((a, b) => a.localeCompare(b));
}

function calculateSmartQuotas(selectedSlots, operatorCount) {
  const totalWeight = selectedSlots.reduce((sum, slot) => sum + (slot.slotIndex + 1), 0);
  const quotas = selectedSlots.map((slot) => {
    const weight = slot.slotIndex + 1;
    const exact = (weight / totalWeight) * operatorCount;
    return { count: Math.round(exact), remainder: exact - Math.floor(exact) };
  });

  let used = quotas.reduce((sum, quota) => sum + quota.count, 0);
  const addOrder = quotas
    .map((quota, index) => ({ index, remainder: quota.remainder }))
    .sort((a, b) => (b.remainder - a.remainder) || (b.index - a.index));

  for (let index = 0; used < operatorCount; index += 1, used += 1) {
    quotas[addOrder[index % addOrder.length].index].count += 1;
  }

  for (let index = quotas.length - 1; used > operatorCount && index >= 0;) {
    if (quotas[index].count > 0) {
      quotas[index].count -= 1;
      used -= 1;
    }
    index = index === 0 ? quotas.length - 1 : index - 1;
  }

  return quotas.map(({ count }) => count);
}

function assignSmartBalanceOperators(missions) {
  const selectedSlots = getSelectedSlots(missions);
  const results = missions.map(() => []);
  if (selectedSlots.length === 0) return results;

  const operators = getAllOperatorNames();
  const quotas = calculateSmartQuotas(selectedSlots, operators.length);
  const remaining = quotas.slice();

  const operatorProfiles = operators.map((operator) => {
    const scores = selectedSlots.map((slot, selectedIndex) => ({
      selectedIndex,
      slotIndex: slot.slotIndex,
      mission: slot.mission,
      value: (missionData[slot.mission] && missionData[slot.mission][operator]) || 0
    }));
    const bestValue = scores.reduce((max, score) => Math.max(max, score.value), 0);
    return { op: operator, bestValue, scores };
  });

  operatorProfiles.sort((a, b) => (b.bestValue - a.bestValue) || a.op.localeCompare(b.op));

  for (const profile of operatorProfiles) {
    const rankedScores = profile.scores
      .slice()
      .sort((a, b) =>
        (b.value - a.value) ||
        (b.slotIndex - a.slotIndex) ||
        a.mission.localeCompare(b.mission)
      );

    let target = rankedScores.find((score) => remaining[score.selectedIndex] > 0);
    if (!target) target = rankedScores[rankedScores.length - 1];

    if (target) {
      results[target.slotIndex].push({ op: profile.op, value: target.value });
      remaining[target.selectedIndex] = Math.max(0, remaining[target.selectedIndex] - 1);
    }
  }

  for (const operatorsForSlot of results) {
    operatorsForSlot.sort((a, b) => (b.value - a.value) || a.op.localeCompare(b.op));
  }

  return results;
}

module.exports = {
  assignBestOperators,
  assignSmartBalanceOperators,
  calculateSmartQuotas,
  getAllOperatorNames,
  getSelectedSlots
};

const { SlashCommandBuilder } = require("discord.js");
const { AttachmentBuilder } = require("discord.js");
const generateMissionImage = require("../image/generateMissionImage.js");
const { buildGameChatMessages } = require("../utils/gameChatMode");
const { missionData } = require("../missionDataActive.js");
const { getDb } = require("../db");
const { makeWorkflow, buildCompletionButton, COLLECTION_NAME } = require("../utils/clanMissionWorkflow");
const { sortOperatorsByColor } = require("../utils/operatorColors");
const {
  languages,
  normalizeLanguage,
  translateMission,
  translateOperator,
  translateUi
} = require("../translations.js");

const missionChoices = [
  { name: "Skip", value: "Skip" },
  { name: "Breach", value: "Breach" },
  { name: "B.S.S", value: "B.S.S" },
  { name: "Basic Mission", value: "Basic Mission" },
  { name: "Bayonet", value: "Bayonet" },
  { name: "Clean Up", value: "Clean Up" },
  { name: "Common Only", value: "Common Only" },
  { name: "Cover", value: "Cover" },
  { name: "Hammer", value: "Hammer" },
  { name: "HILDR", value: "HILDR" },
  { name: "Knife", value: "Knife" },
  { name: "Locals", value: "Locals" },
  { name: "Logistics", value: "Logistics" },
  { name: "Rare Only", value: "Rare Only" },
  { name: "Recon", value: "Recon" },
  { name: "Showdown", value: "Showdown" },
  { name: "Uncommon Only", value: "Uncommon Only" }
];

const placementModes = [
  { name: "Default Mode", value: "default" },
  { name: "Smart Balance Mode", value: "smart_balance" },
  { name: "Game Chat Mode", value: "gamechat", description: "Generate Tacticool chat messages" }
];

function addMissionOption(command, optionName, description) {
  return command.addStringOption(option =>
    option
      .setName(optionName)
      .setDescription(description)
      .setRequired(false)
      .setAutocomplete(true)
  );
}

function getLocalizedMissionChoices(language, focusedValue = "") {
  const query = String(focusedValue || "").trim().toLowerCase();
  const localizedChoices = missionChoices.map(choice => ({
    name: translateMission(choice.value, language),
    value: choice.value,
    englishName: choice.name
  }));

  const filtered = query
    ? localizedChoices.filter(choice =>
        choice.name.toLowerCase().includes(query) ||
        choice.englishName.toLowerCase().includes(query)
      )
    : localizedChoices;

  return filtered.slice(0, 25).map(({ name, value, englishName }) => ({
    name: name === englishName ? name : `${name} (${englishName})`,
    value
  }));
}

function createClanMissionCommand() {
  let command = new SlashCommandBuilder()
    .setName("clanmission")
    .setDescription("Pick missions and get best operators placement for your clan")
    .addStringOption(option => {
      option.setName("language").setDescription("Output language").setRequired(true);
      languages.forEach(choice => option.addChoices(choice));
      return option;
    });

  for (let i = 1; i <= 8; i++) {
    command = addMissionOption(command, `m${i}`, `Mission ${i}`);
  }

  // Mode option added AFTER missions and is NOT required
  command.addStringOption(option => {
    option.setName("mode").setDescription("Placement mode (optional, default: Default Mode)").setRequired(false);
    placementModes.forEach(choice => option.addChoices(choice));
    return option;
  });

  return command;
}

// Assign operators with fair distribution rules:
// - If an operator has the SAME star value across multiple selected missions, distribute it fairly across those missions.
//   - Even split: distribute evenly.
//   - Odd split: give the extra copy to the higher-priority mission (higher mission slot index, e.g. Mission 8 > Mission 7).
// - Otherwise, place the operator in the mission where it has the highest value.
// - Missions are processed from highest priority to lowest (Mission 8 → Mission 1).
function assignBestOperators(missions) {

  const selected = missions
    .map((m, idx) => ({ mission: m, slotIndex: idx }))
    .filter(x => x.mission && x.mission.toLowerCase() !== 'skip');

  // Priority: Mission 8 first, then 7... Mission 1 last
  selected.sort((a, b) => b.slotIndex - a.slotIndex);

  // Build a per-operator map of slotIndex->value
  const perOp = {};
  for (const { mission, slotIndex } of selected) {
    const ops = missionData[mission] || {};
    for (const [op, value] of Object.entries(ops)) {
      if (!perOp[op]) perOp[op] = {};
      perOp[op][slotIndex] = value;
    }
  }

  // Prepare result buckets (key by mission name)
  const results = {};
  for (const { mission } of selected) results[mission] = [];

  // Group operators by their tie pattern (which missions they achieve max value in)
  const tieGroups = {};
  for (const [op, valuesBySlot] of Object.entries(perOp)) {
    const entries = Object.entries(valuesBySlot).map(([slotIndexStr, value]) => ({
      slotIndex: Number(slotIndexStr),
      value
    }));
    if (entries.length === 0) continue;

    const maxValue = Math.max(...entries.map(e => e.value));
    const bestSlots = entries
      .filter(e => e.value === maxValue)
      .sort((a, b) => b.slotIndex - a.slotIndex); // higher priority first

    const tieKey = bestSlots.map(s => s.slotIndex).join(',');
    if (!tieGroups[tieKey]) tieGroups[tieKey] = { slots: bestSlots, operators: [] };
    tieGroups[tieKey].operators.push({ op, maxValue });
  }

  // Distribute operators within each tie group
  for (const { slots, operators } of Object.values(tieGroups)) {
    if (slots.length === 1) {
      // No tie - assign all to the single best slot
      const missionName = selected.find(s => s.slotIndex === slots[0].slotIndex).mission;
      for (const { op, maxValue } of operators) {
        results[missionName].push({ op, value: maxValue });
      }
    } else {
      // Tie - distribute evenly across slots
      // Sort operators alphabetically for deterministic distribution
      operators.sort((a, b) => a.op.localeCompare(b.op));

      const perSlot = Math.floor(operators.length / slots.length);
      const remainder = operators.length % slots.length;

      let opIndex = 0;
      for (let i = 0; i < slots.length; i++) {
        const count = perSlot + (i < remainder ? 1 : 0);
        const missionName = selected.find(s => s.slotIndex === slots[i].slotIndex).mission;
        for (let j = 0; j < count; j++) {
          results[missionName].push({ op: operators[opIndex].op, value: operators[opIndex].maxValue });
          opIndex++;
        }
      }
    }
  }

  // Sort operators within each mission by value desc, then name asc
  for (const mission of Object.keys(results)) {
    results[mission].sort((a, b) => (b.value - a.value) || a.op.localeCompare(b.op));
  }

  return results;
}

function getSelectedSlots(missions) {
  return missions
    .map((mission, slotIndex) => ({ mission, slotIndex }))
    .filter(item => item.mission && item.mission.toLowerCase() !== "skip");
}

function getAllOperatorNames() {
  const operators = new Set();
  for (const ops of Object.values(missionData)) {
    for (const op of Object.keys(ops || {})) operators.add(op);
  }
  return Array.from(operators).sort((a, b) => a.localeCompare(b));
}

function calculateSmartQuotas(selectedSlots, operatorCount) {
  const totalWeight = selectedSlots.reduce((sum, slot) => sum + (slot.slotIndex + 1), 0);
  const quotas = selectedSlots.map((slot) => {
    const weight = slot.slotIndex + 1;
    const exact = (weight / totalWeight) * operatorCount;
    return {
      count: Math.round(exact),
      remainder: exact - Math.floor(exact)
    };
  });

  let used = quotas.reduce((sum, quota) => sum + quota.count, 0);
  const addOrder = quotas
    .map((quota, index) => ({ index, remainder: quota.remainder }))
    .sort((a, b) => (b.remainder - a.remainder) || (b.index - a.index));

  for (let i = 0; used < operatorCount; i++, used++) {
    quotas[addOrder[i % addOrder.length].index].count++;
  }

  for (let i = quotas.length - 1; used > operatorCount && i >= 0;) {
    if (quotas[i].count > 0) {
      quotas[i].count--;
      used--;
    }
    i = i === 0 ? quotas.length - 1 : i - 1;
  }

  return quotas.map(quota => quota.count);
}

async function deferMissionReply(interaction) {
  const interactionAgeMs = interaction.createdTimestamp
    ? Date.now() - interaction.createdTimestamp
    : null;
  try {
    await interaction.deferReply();
    console.log(`[clanmission] Deferred interaction ${interaction.id}; ageMs=${interactionAgeMs ?? "unknown"}`);
    return { expired: false };
  } catch (error) {
    const alreadyAcknowledged = interaction.deferred || interaction.replied;
    console.error("[clanmission] deferReply failed", {
      interactionId: interaction.id,
      interactionAgeMs,
      code: error?.code,
      status: error?.status,
      alreadyAcknowledged: Boolean(alreadyAcknowledged),
      message: error?.message
    });
    return {
      expired: !alreadyAcknowledged && Number(error?.code) === 10062
    };
  }
}

async function sendInitialResponse(interaction, payload) {
  if (interaction.deferred || interaction.replied) {
    return interaction.editReply(payload);
  }

  const response = await interaction.reply({ ...payload, withResponse: true });
  return response?.resource?.message || interaction.fetchReply();
}

function assignSmartBalanceOperators(missions) {
  const selectedSlots = getSelectedSlots(missions);
  const results = missions.map(() => []);
  if (selectedSlots.length === 0) return results;

  const operators = getAllOperatorNames();
  const quotas = calculateSmartQuotas(selectedSlots, operators.length);
  const remaining = quotas.slice();

  const operatorProfiles = operators.map(op => {
    const scores = selectedSlots.map((slot, selectedIndex) => ({
      selectedIndex,
      slotIndex: slot.slotIndex,
      mission: slot.mission,
      value: (missionData[slot.mission] && missionData[slot.mission][op]) || 0
    }));
    const bestValue = scores.reduce((max, score) => Math.max(max, score.value), 0);
    return { op, bestValue, scores };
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

    let target = rankedScores.find(score => remaining[score.selectedIndex] > 0);
    if (!target) {
      target = rankedScores[rankedScores.length - 1];
    }

    if (target) {
      results[target.slotIndex].push({ op: profile.op, value: target.value });
      remaining[target.selectedIndex] = Math.max(0, remaining[target.selectedIndex] - 1);
    }
  }

  for (const ops of results) {
    ops.sort((a, b) => (b.value - a.value) || a.op.localeCompare(b.op));
  }

  return results;
}

module.exports = {
  data: createClanMissionCommand(),

  async autocomplete(interaction) {
    const focused = interaction.options.getFocused(true);
    if (!/^m[1-8]$/.test(focused.name)) {
      return interaction.respond([]);
    }

    const language = normalizeLanguage(interaction.options.getString("language"));
    return interaction.respond(getLocalizedMissionChoices(language, focused.value));
  },

  async execute(interaction) {
    // Acknowledge before option parsing, assignment, or image generation.
    const deferResult = await deferMissionReply(interaction);
    if (deferResult.expired) {
      console.error(`[clanmission] Interaction ${interaction.id} expired before it could be acknowledged; no reply will be attempted.`);
      return;
    }

    // NOW get language, missions, and process
    const language = normalizeLanguage(interaction.options.getString("language"));
    const placementMode = interaction.options.getString("mode") || "default";
    const missions = [];
    for (let i = 1; i <= 8; i++) {
      const m = interaction.options.getString(`m${i}`);
      missions.push(m ? m : "Skip");
    }

    // Ensure at least one non-skip mission
    const nonSkip = missions.filter(m => m && m.toLowerCase() !== "skip");
    if (nonSkip.length === 0) {
      try {
        const message = translateUi("mustPickMission", language);
        return await sendInitialResponse(interaction, { content: message });
      } catch (err) {
        console.error("[clanmission] Could not send mission validation response:", err?.message || err);
      }
      return;
    }

    // Assign operators using the selected placement mode.
    const smartResults = placementMode === "smart_balance"
      ? assignSmartBalanceOperators(missions)
      : null;
    const results = smartResults || assignBestOperators(missions);

    // Build textual reply, preserving skipped slots in output order
    let reply = `**${translateUi("title", language)}**\n\n`;
    missions.forEach((m, i) => {
      const missionLabel = m && m.toLowerCase() !== 'skip'
        ? translateMission(m, language)
        : `(${translateUi("skipped", language)})`;
      const header = `M${i + 1} - ${missionLabel}`;
      if (!m || m.toLowerCase() === 'skip') {
        // Skipped mission: just show header
        reply += `${header}\n\n`;
        return;
      }

      const opsList = smartResults
        ? (smartResults[i] || [])
        : (results[m] && results[m].length ? results[m] : []);
      if (opsList.length === 0) {
        reply += `${header}\n- ${translateUi("noOperators", language)}\n\n`;
        return;
      }

      // Compact inline list, no numbers
      const names = sortOperatorsByColor(opsList).map(o => translateOperator(o.op, language)).join(' , ');
      reply += `${header}\n- ${names}\n\n`;
    });

    let sentMessage;
    try {
      sentMessage = await sendInitialResponse(interaction, { content: reply });
      console.log(`[clanmission] Mission plan text sent; messageId=${sentMessage?.id || "unknown"}`);
    } catch (sendError) {
      console.error("[clanmission] Could not send the mission plan:", {
        interactionId: interaction.id,
        code: sendError?.code,
        status: sendError?.status,
        message: sendError?.message
      });
      return;
    }

    if (placementMode !== "gamechat") {
      try {
        // Keep all 8 slots and use the same operators shown in the text plan.
        const missionObjects = missions.map((m, index) => {
          if (!m || m.toLowerCase() === "skip") {
            return {
              name: translateMission("Skip", language),
              originalName: "Skip",
              skippedLabel: translateUi("skipped", language).toUpperCase(),
              operators: []
            };
          }
          const missionOps = smartResults ? (smartResults[index] || []) : (results[m] || []);
          return {
            name: translateMission(m, language),
            originalName: m,
            noOperatorsLabel: translateUi("noOperators", language),
            operators: sortOperatorsByColor(missionOps).map(o => ({
              name: o.op,
              originalName: o.op,
              displayName: translateOperator(o.op, language),
              value: o.value
            }))
          };
        });

        console.log("[clanmission] Image missions:", missionObjects.map(m => m.name));
        const buffer = await generateMissionImage(missionObjects);
        if (!buffer || buffer.length === 0) {
          throw new Error("generateMissionImage returned an invalid buffer.");
        }

        const attachment = new AttachmentBuilder(buffer, { name: "clan_mission.png" });
        await interaction.editReply({ content: reply, files: [attachment] });
        console.log(`[clanmission] Mission image attached; messageId=${sentMessage?.id || "unknown"}`);
      } catch (imageError) {
        console.error("[clanmission] Image generation or attachment failed; keeping the text plan.", {
          interactionId: interaction.id,
          code: imageError?.code,
          message: imageError?.message || imageError
        });
      }
    }

    if (interaction.guildId && sentMessage?.id) {
      try {
        const workflow = makeWorkflow({
          guildId: interaction.guildId,
          channelId: interaction.channelId,
          messageId: sentMessage.id,
          language,
          placementMode,
          missions: missions.map((mission, index) => {
            const operators = mission && mission.toLowerCase() !== "skip"
              ? (smartResults ? smartResults[index] || [] : results[mission] || [])
              : [];
            return {
              mission,
              operators: operators.map(operator => ({ op: operator.op, value: operator.value }))
            };
          })
        });
        if (workflow) {
          const db = getDb();
          if (!db) throw new Error("MongoDB is unavailable for mission completion workflows.");
          await db.collection(COLLECTION_NAME).insertOne(workflow);
          await sentMessage.edit({ components: buildCompletionButton(workflow) });
          console.log(`[clan-mission-workflow] Enabled completion button for message ${sentMessage.id}.`);
        }
      } catch (workflowError) {
        console.error("[clan-mission-workflow] Could not enable mission completion:", workflowError?.message || workflowError);
        try {
          await interaction.followUp({
            content: translateUi("workflowUnavailable", language),
            ephemeral: true
          });
        } catch (notificationError) {
          console.error("[clan-mission-workflow] Could not notify about unavailable workflow:", {
            code: notificationError?.code,
            message: notificationError?.message || notificationError
          });
        }
      }
    }

    if (placementMode === "gamechat") {
      const gamePlacements = missions.map((m, i) => {
        if (!m || m.toLowerCase() === "skip") {
          return { mission: null, operators: [] };
        }
        const opsList = smartResults
          ? (smartResults[i] || [])
          : (results[m] && results[m].length ? results[m] : []);
        return {
          mission: translateMission(m, language),
          operators: sortOperatorsByColor(opsList).map(o => translateOperator(o.op, language))
        };
      });

      const gameMessages = buildGameChatMessages(gamePlacements);
      for (const msg of gameMessages) {
        try {
          await interaction.followUp(msg);
        } catch (gameChatError) {
          console.error("[clanmission] Could not send game-chat message:", {
            code: gameChatError?.code,
            message: gameChatError?.message || gameChatError
          });
          break;
        }
      }
    }
  },
  _internal: {
    assignBestOperators,
    assignSmartBalanceOperators,
    calculateSmartQuotas,
    deferMissionReply,
    sendInitialResponse
  }
};

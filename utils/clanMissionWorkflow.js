const crypto = require("node:crypto");
const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
  StringSelectMenuBuilder
} = require("discord.js");
const { getDb } = require("../db");
const { normalizeLanguage, translateMission, translateOperator, translateUi } = require("../translations");
const { missionData } = require("../missionDataActive");
const generateMissionImage = require("../image/generateMissionImage");
const { AttachmentBuilder } = require("discord.js");
const { sortOperatorsByColor } = require("./operatorColors");

const COLLECTION_NAME = "clan_mission_workflows";
const WORKFLOW_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
const EDIT_LIFETIME_MS = 30 * 60 * 1000;

function makeWorkflow({ guildId, channelId, messageId, language, missions, placementMode }) {
  const slots = missions
    .map((mission, index) => ({ ...mission, slotIndex: index + 1 }))
    .filter(mission => mission.mission && mission.mission.toLowerCase() !== "skip");
  if (!slots.length) return null;

  const assignments = {};
  for (const slot of slots) {
    for (const operator of slot.operators || []) {
      if (assignments[operator.op] !== undefined) {
        throw new Error(`Duplicate operator assignment in mission plan: ${operator.op}`);
      }
      assignments[operator.op] = slot.slotIndex;
    }
  }

  return {
    _id: crypto.randomUUID(),
    guildId,
    channelId,
    messageId,
    language: normalizeLanguage(language),
    placementMode,
    missions: missions.map((mission, index) => ({ ...mission, slotIndex: index + 1 })),
    slots,
    assignments,
    currentPosition: 0,
    status: "active",
    history: [],
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + WORKFLOW_LIFETIME_MS)
  };
}

function getCurrentSlot(workflow) {
  return workflow.slots[workflow.currentPosition] || null;
}

function getOperatorsForSlot(workflow, slotIndex) {
  return Object.keys(workflow.assignments)
    .filter(operator => workflow.assignments[operator] === slotIndex);
}

function getFutureSlots(workflow) {
  return workflow.slots.slice(workflow.currentPosition + 1);
}

function validateDestination(workflow, operator, destinationSlot) {
  const currentSlot = getCurrentSlot(workflow);
  return Boolean(
    currentSlot &&
    getOperatorsForSlot(workflow, currentSlot.slotIndex).includes(operator) &&
    getFutureSlots(workflow).some(slot => slot.slotIndex === destinationSlot)
  );
}

function getMissionScore(mission, operator) {
  const operators = missionData[mission] || {};
  const exactScore = operators[operator];
  if (typeof exactScore === "number") return exactScore;
  const matchingOperator = Object.keys(operators).find(
    name => name.toLowerCase() === operator.toLowerCase()
  );
  return matchingOperator ? operators[matchingOperator] : 0;
}

function buildAutomaticReassignment(workflow) {
  const currentSlot = getCurrentSlot(workflow);
  const futureSlots = getFutureSlots(workflow);
  const assignments = { ...workflow.assignments };
  const moves = [];
  if (!currentSlot || futureSlots.length === 0) return { assignments, moves };

  const destinationCounts = new Map(
    futureSlots.map(slot => [
      slot.slotIndex,
      getOperatorsForSlot(workflow, slot.slotIndex).length
    ])
  );

  for (const operator of getOperatorsForSlot(workflow, currentSlot.slotIndex)) {
    const scores = futureSlots.map((slot, index) => ({
      slot,
      index,
      score: getMissionScore(slot.mission, operator)
    }));
    const bestScore = Math.max(...scores.map(candidate => candidate.score));
    const destinations = scores
      .filter(candidate => candidate.score === bestScore)
      .sort((a, b) =>
        (destinationCounts.get(a.slot.slotIndex) - destinationCounts.get(b.slot.slotIndex)) ||
        (a.index - b.index)
      );
    const destination = destinations[0];
    assignments[operator] = destination.slot.slotIndex;
    destinationCounts.set(
      destination.slot.slotIndex,
      destinationCounts.get(destination.slot.slotIndex) + 1
    );
    moves.push({
      operator,
      fromSlot: currentSlot.slotIndex,
      toSlot: destination.slot.slotIndex,
      score: destination.score
    });
  }

  return { assignments, moves };
}

function buildCompletionButton(workflow) {
  const currentSlot = getCurrentSlot(workflow);
  if (!currentSlot || workflow.status !== "active") return [];
  const label = translateUi("missionDone", workflow.language)
    .replace("{mission}", String(currentSlot.slotIndex));
  return [new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`cmw:done:${workflow._id}`)
      .setLabel(label)
      .setStyle(ButtonStyle.Success)
  )];
}

function buildOperatorComponents(workflow, page = 0) {
  const language = workflow.language;
  const operators = sortOperatorsByColor(getOperatorsForSlot(workflow, getCurrentSlot(workflow).slotIndex));
  const pageCount = Math.max(1, Math.ceil(operators.length / 25));
  const currentPage = Math.min(Math.max(0, page), pageCount - 1);
  const pageOperators = operators.slice(currentPage * 25, (currentPage + 1) * 25);
  const rows = [];

  if (pageOperators.length) {
    rows.push(new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId(`cmw:operator:${workflow._id}:${currentPage}`)
        .setPlaceholder(translateUi("selectOperator", language))
        .addOptions(pageOperators.map(operator => ({
          label: translateOperator(operator, language).slice(0, 100),
          value: operator
        })))
    ));
  }

  if (pageCount > 1) {
    const buttons = [];
    if (currentPage > 0) {
      buttons.push(new ButtonBuilder()
        .setCustomId(`cmw:page:${workflow._id}:${currentPage - 1}`)
        .setLabel(translateUi("previousPage", language))
        .setStyle(ButtonStyle.Secondary));
    }
    if (currentPage < pageCount - 1) {
      buttons.push(new ButtonBuilder()
        .setCustomId(`cmw:page:${workflow._id}:${currentPage + 1}`)
        .setLabel(translateUi("nextPage", language))
        .setStyle(ButtonStyle.Secondary));
    }
    rows.push(new ActionRowBuilder().addComponents(buttons));
  }

  rows.push(...buildDraftActions(workflow));
  return rows;
}

function buildDraftActions(workflow) {
  return [new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`cmw:confirm:${workflow._id}`)
      .setLabel(translateUi("confirm", workflow.language))
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`cmw:cancel:${workflow._id}`)
      .setLabel(translateUi("cancel", workflow.language))
      .setStyle(ButtonStyle.Secondary)
  )];
}

function buildDestinationComponents(workflow, operator) {
  const language = workflow.language;
  const destinations = getFutureSlots(workflow);
  if (!destinations.length) return buildDraftActions(workflow);
  return [
    new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId(`cmw:destination:${workflow._id}:${operator}`)
        .setPlaceholder(translateUi("selectDestination", language))
        .addOptions(destinations.map(slot => ({
          label: `M${slot.slotIndex} - ${translateMission(slot.mission, language)}`.slice(0, 100),
          value: String(slot.slotIndex)
        })))
    ),
    ...buildDraftActions(workflow)
  ];
}

function buildDraftSummary(workflow) {
  const language = workflow.language;
  const current = getCurrentSlot(workflow);
  const changedOperators = sortOperatorsByColor(Object.keys(workflow.assignments)
    .filter(operator => workflow.assignments[operator] === current.slotIndex)
  );
  const lines = changedOperators.map(operator => {
    const destination = workflow.draftAssignments[operator];
    const slot = workflow.slots.find(item => item.slotIndex === destination);
    return `• ${translateOperator(operator, language)} → M${destination} (${translateMission(slot.mission, language)})`;
  });
  return lines.length ? lines.join("\n") : translateUi("noOperatorsToReassign", language);
}

function buildAutomaticReassignmentSummary(workflow) {
  const language = workflow.language;
  const moves = sortOperatorsByColor(workflow.reassignmentMoves || [], move => move.operator);
  if (!moves.length) return translateUi("noOperatorsToReassign", language);
  return moves.map(move => {
    const destination = workflow.slots.find(slot => slot.slotIndex === move.toSlot);
    return `• ${translateOperator(move.operator, language)} → M${move.toSlot} (${translateMission(destination.mission, language)})`;
  }).join("\n");
}

async function getWorkflow(workflowId) {
  const db = getDb();
  if (!db) throw new Error("MongoDB is unavailable for mission completion workflows.");
  return db.collection(COLLECTION_NAME).findOne({ _id: workflowId });
}

function canManageMissions(interaction) {
  return Boolean(interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild));
}

async function deny(interaction, key, language) {
  const content = translateUi(key, language);
  if (interaction.deferred || interaction.replied) {
    return interaction.followUp({ content, ephemeral: true });
  }
  return interaction.reply({ content, ephemeral: true });
}

async function startEditing(interaction, workflow) {
  const now = new Date();
  const collection = getDb().collection(COLLECTION_NAME);
  await collection.updateOne(
    { _id: workflow._id, status: "editing", editExpiresAt: { $lte: now } },
    {
      $set: { status: "active" },
      $unset: { editorId: "", draftAssignments: "", editExpiresAt: "", pendingOperator: "", reassignmentMoves: "" }
    }
  );
  const automaticReassignment = buildAutomaticReassignment(workflow);
  const result = await collection.updateOne(
    { _id: workflow._id, status: "active", currentPosition: workflow.currentPosition, expiresAt: { $gt: now } },
    {
      $set: {
        status: "editing",
        editorId: interaction.user.id,
        draftAssignments: automaticReassignment.assignments,
        reassignmentMoves: automaticReassignment.moves,
        editExpiresAt: new Date(now.getTime() + EDIT_LIFETIME_MS)
      }
    }
  );
  if (!result.matchedCount) {
    return deny(interaction, "missionInProgress", workflow.language);
  }
  const updated = await getWorkflow(workflow._id);
  const currentSlot = getCurrentSlot(updated);
  const operators = getOperatorsForSlot(updated, currentSlot.slotIndex);
  const listing = operators.length
    ? sortOperatorsByColor(operators).map(operator => `• ${translateOperator(operator, updated.language)}`).join("\n")
    : translateUi("noOperatorsToReassign", updated.language);
  const preview = buildAutomaticReassignmentSummary(updated);
  return interaction.reply({
    content: `${translateUi(
      getFutureSlots(updated).length ? "automaticReassignmentPreview" : "noFutureMissions",
      updated.language
    ).replace("{mission}", `M${currentSlot.slotIndex}`)}\n${getFutureSlots(updated).length ? preview : listing}`,
    components: buildDraftActions(updated),
    ephemeral: true
  });
}

async function getEditableWorkflow(interaction, workflowId) {
  const workflow = await getWorkflow(workflowId);
  if (!workflow) return { error: "workflowExpired", language: "en" };
  if (workflow.expiresAt <= new Date() || workflow.status === "expired") {
    return { error: "workflowExpired", language: workflow.language };
  }
  if (workflow.status === "editing" && (!workflow.editExpiresAt || workflow.editExpiresAt <= new Date())) {
    await getDb().collection(COLLECTION_NAME).updateOne(
      {
        _id: workflow._id,
        status: "editing",
        editExpiresAt: workflow.editExpiresAt || null
      },
      { $set: { status: "active" }, $unset: { editorId: "", draftAssignments: "", editExpiresAt: "", pendingOperator: "", reassignmentMoves: "" } }
    );
    return { error: "workflowExpired", language: workflow.language };
  }
  if (workflow.status !== "editing" || workflow.editorId !== interaction.user.id) {
    return { error: "missionInProgress", language: workflow.language };
  }
  return { workflow };
}

async function advanceWorkflow(workflow, interaction) {
  const current = getCurrentSlot(workflow);
  const nextPosition = workflow.currentPosition + 1;
  const nextStatus = nextPosition < workflow.slots.length ? "active" : "completed";
  const historyEntry = {
    slotIndex: current.slotIndex,
    mission: current.mission,
    operators: getOperatorsForSlot(workflow, current.slotIndex),
    previousAssignments: { ...workflow.assignments },
    assignments: { ...workflow.draftAssignments },
    reassignmentMoves: workflow.reassignmentMoves || [],
    completedBy: interaction.user.id,
    completedAt: new Date()
  };
  const result = await getDb().collection(COLLECTION_NAME).updateOne(
    {
      _id: workflow._id,
      status: "editing",
      editorId: interaction.user.id,
      currentPosition: workflow.currentPosition,
      editExpiresAt: { $gt: new Date() }
    },
    {
      $set: {
        status: nextStatus,
        assignments: workflow.draftAssignments,
        currentPosition: nextPosition,
        updatedAt: new Date()
      },
      $push: { history: historyEntry },
      $unset: { editorId: "", draftAssignments: "", editExpiresAt: "", pendingOperator: "", reassignmentMoves: "" }
    }
  );
  if (!result.matchedCount) return false;
  return { ...workflow, status: nextStatus, assignments: workflow.draftAssignments, currentPosition: nextPosition, history: [...workflow.history, historyEntry] };
}

async function refreshPlanMessage(client, workflow) {
  const channel = await client.channels.fetch(workflow.channelId);
  if (!channel || !channel.messages) throw new Error("Mission plan channel is unavailable.");
  const message = await channel.messages.fetch(workflow.messageId);
  const language = workflow.language;
  const remainingSlots = workflow.slots.slice(workflow.currentPosition);
  let content = `**${translateUi("title", language)}**\n\n`;
  for (const mission of remainingSlots) {
    const title = `M${mission.slotIndex} - ${translateMission(mission.mission, language)}`;
    const assigned = Object.keys(workflow.assignments)
      .filter(operator => workflow.assignments[operator] === mission.slotIndex);
    const displayAssigned = sortOperatorsByColor(assigned);
    content += `${title}\n- ${displayAssigned.length ? displayAssigned.map(operator => translateOperator(operator, language)).join(" , ") : translateUi("noOperators", language)}\n\n`;
  }
  if (!remainingSlots.length) content += translateUi("planComplete", language);
  const components = buildCompletionButton(workflow);
  const editOptions = { content, components };
  if (workflow.placementMode !== "gamechat") {
    const missionObjects = remainingSlots.map(mission => {
      const assigned = Object.keys(workflow.assignments)
        .filter(operator => workflow.assignments[operator] === mission.slotIndex);
      return {
        name: translateMission(mission.mission, language),
        originalName: mission.mission,
        slotIndex: mission.slotIndex,
        noOperatorsLabel: translateUi("noOperators", language),
        operators: sortOperatorsByColor(assigned).map(operator => {
          const operatorName = operator;
          return {
            name: operatorName,
            originalName: operatorName,
            displayName: translateOperator(operatorName, language),
            value: getMissionScore(mission.mission, operator)
          };
        })
      };
    });
    if (missionObjects.length) {
      const buffer = await generateMissionImage(missionObjects);
      if (!buffer || buffer.length === 0) throw new Error("Mission image refresh returned an invalid buffer.");
      editOptions.files = [new AttachmentBuilder(buffer, { name: "clan_mission.png" })];
    } else {
      editOptions.attachments = [];
    }
  }
  if (editOptions.files) editOptions.attachments = [];
  await message.edit(editOptions);
}

async function handleWorkflowInteraction(interaction, client) {
  const [namespace, action, workflowId, extra] = interaction.customId.split(":");
  if (namespace !== "cmw") return false;

  const current = await getWorkflow(workflowId);
  const language = current?.language || "en";
  if (!current || current.expiresAt <= new Date()) return deny(interaction, "workflowExpired", language);
  if (!canManageMissions(interaction)) return deny(interaction, "notAllowed", language);

  if (action === "done") {
    if (current.status !== "active") return deny(interaction, "missionInProgress", language);
    return startEditing(interaction, current);
  }

  if (action === "page") {
    const editable = await getEditableWorkflow(interaction, workflowId);
    if (editable.error) return deny(interaction, editable.error, editable.language);
    const currentSlot = getCurrentSlot(editable.workflow);
    const operators = sortOperatorsByColor(getOperatorsForSlot(editable.workflow, currentSlot.slotIndex));
    const listing = operators.map(operator => `• ${translateOperator(operator, language)}`).join("\n");
    return interaction.update({
      content: `${translateUi("reassignPrompt", language).replace("{mission}", `M${currentSlot.slotIndex}`)}\n${listing}`,
      components: buildOperatorComponents(editable.workflow, Number(extra))
    });
  }

  if (action === "operator") {
    const editable = await getEditableWorkflow(interaction, workflowId);
    if (editable.error) return deny(interaction, editable.error, editable.language);
    const operator = interaction.values[0];
    const currentSlot = getCurrentSlot(editable.workflow);
    if (!getOperatorsForSlot(editable.workflow, currentSlot.slotIndex).includes(operator)) {
      return deny(interaction, "invalidAssignment", language);
    }
    const result = await getDb().collection(COLLECTION_NAME).updateOne(
      { _id: workflowId, status: "editing", editorId: interaction.user.id },
      { $set: { pendingOperator: operator } }
    );
    if (!result.matchedCount) return deny(interaction, "missionInProgress", language);
    return interaction.update({
      content: `${translateUi("selectDestination", language)}: **${translateOperator(operator, language)}**`,
      components: buildDestinationComponents(editable.workflow, operator)
    });
  }

  if (action === "destination") {
    const editable = await getEditableWorkflow(interaction, workflowId);
    if (editable.error) return deny(interaction, editable.error, editable.language);
    const operator = extra;
    const destinationSlot = Number(interaction.values[0]);
    if (
      editable.workflow.pendingOperator !== operator ||
      !Number.isInteger(destinationSlot) ||
      !validateDestination(editable.workflow, operator, destinationSlot)
    ) {
      return deny(interaction, "invalidAssignment", language);
    }
    const draftAssignments = { ...editable.workflow.draftAssignments, [operator]: destinationSlot };
    const result = await getDb().collection(COLLECTION_NAME).updateOne(
      { _id: workflowId, status: "editing", editorId: interaction.user.id, pendingOperator: operator },
      { $set: { draftAssignments }, $unset: { pendingOperator: "" } }
    );
    if (!result.matchedCount) return deny(interaction, "missionInProgress", language);
    const updated = { ...editable.workflow, draftAssignments };
    return interaction.update({
      content: `${translateUi("assignmentReview", language)}\n${buildDraftSummary(updated)}`,
      components: [
        new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`cmw:more:${workflowId}`).setLabel(translateUi("assignAnother", language)).setStyle(ButtonStyle.Secondary),
          ...buildDraftActions(updated)[0].components
        )
      ]
    });
  }

  if (action === "more") {
    const editable = await getEditableWorkflow(interaction, workflowId);
    if (editable.error) return deny(interaction, editable.error, editable.language);
    return interaction.update({
      content: translateUi("selectOperator", language),
      components: buildOperatorComponents(editable.workflow)
    });
  }

  if (action === "cancel") {
    const result = await getDb().collection(COLLECTION_NAME).updateOne(
      { _id: workflowId, status: "editing", editorId: interaction.user.id },
      { $set: { status: "active" }, $unset: { editorId: "", draftAssignments: "", editExpiresAt: "", pendingOperator: "", reassignmentMoves: "" } }
    );
    if (!result.matchedCount) return deny(interaction, "missionInProgress", language);
    return interaction.update({ content: translateUi("cancelSuccess", language), components: [] });
  }

  if (action === "confirm") {
    const editable = await getEditableWorkflow(interaction, workflowId);
    if (editable.error) return deny(interaction, editable.error, editable.language);
    const currentSlot = getCurrentSlot(editable.workflow);
    const currentOperators = getOperatorsForSlot(editable.workflow, currentSlot.slotIndex);
    if (
      editable.workflow.pendingOperator ||
      (getFutureSlots(editable.workflow).length > 0 &&
        currentOperators.some(operator => editable.workflow.draftAssignments[operator] === currentSlot.slotIndex))
    ) {
      return deny(interaction, "invalidAssignment", language);
    }
    const committed = await advanceWorkflow(editable.workflow, interaction);
    if (!committed) return deny(interaction, "missionInProgress", language);
    await interaction.update({ content: translateUi("completeSuccess", language), components: [] });
    try {
      await refreshPlanMessage(client, committed);
    } catch (error) {
      console.error("[clan-mission-workflow] Saved assignments; plan message refresh failed:", error?.message || error);
      return interaction.followUp({ content: translateUi("refreshFailed", language), ephemeral: true });
    }
    return true;
  }

  return deny(interaction, "invalidAssignment", language);
}

module.exports = {
  COLLECTION_NAME,
  makeWorkflow,
  getCurrentSlot,
  getOperatorsForSlot,
  getFutureSlots,
  validateDestination,
  buildCompletionButton,
  handleWorkflowInteraction,
  _internal: { buildDraftSummary, buildOperatorComponents, buildDestinationComponents }
};

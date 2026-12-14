const assert = require("node:assert/strict");
const Module = require("node:module");
const test = require("node:test");
const { languages, translateUi, uiTranslations } = require("../translations");
const { missionData } = require("../missionDataActive");
const {
  COLOR_GROUPS,
  getOperatorColor,
  getOperatorName,
  sortOperatorsByColor
} = require("../utils/operatorColors");

const workflows = new Map();
const workflowCollection = {
  async findOne(filter) {
    const workflow = workflows.get(filter._id);
    return workflow ? structuredClone(workflow) : null;
  },
  async updateOne(filter, update) {
    const workflow = workflows.get(filter._id);
    const matches = workflow && Object.entries(filter).every(([key, expected]) => {
      const actual = workflow[key];
      if (expected && typeof expected === "object" && expected.$gt) return actual > expected.$gt;
      return actual === expected;
    });
    if (!matches) return { matchedCount: 0 };
    Object.assign(workflow, structuredClone(update.$set || {}));
    for (const key of Object.keys(update.$unset || {})) delete workflow[key];
    for (const [key, value] of Object.entries(update.$push || {})) workflow[key].push(structuredClone(value));
    return { matchedCount: 1 };
  }
};
const dbPath = require.resolve("../db");
const previousDbModule = require.cache[dbPath];
const fakeDbModule = new Module(dbPath);
fakeDbModule.filename = dbPath;
fakeDbModule.loaded = true;
fakeDbModule.exports = {
  getDb: () => ({
    collection: name => {
      assert.equal(name, "clan_mission_workflows");
      return workflowCollection;
    }
  })
};
require.cache[dbPath] = fakeDbModule;
const {
  buildCompletionButton,
  getFutureSlots,
  getOperatorsForSlot,
  handleWorkflowInteraction,
  makeWorkflow,
  validateDestination,
  _internal: workflowUi
} = require("../utils/clanMissionWorkflow");
const { _internal: commandLifecycle } = require("../commands/clanmission");
if (previousDbModule) require.cache[dbPath] = previousDbModule;
else delete require.cache[dbPath];

const localizedWorkflowKeys = [
  "missionDone", "reassignPrompt", "selectOperator", "selectDestination", "assignmentReview",
  "confirm", "cancel", "assignAnother", "completeSuccess", "cancelSuccess", "missionInProgress",
  "notAllowed", "workflowExpired", "invalidAssignment", "noOperatorsToReassign", "missionCompleted",
  "refreshFailed", "workflowUnavailable", "previousPage", "nextPage", "noFutureMissions",
  "automaticReassignmentPreview", "planComplete"
];

test("workflow UI translations define every new key in all 19 supported languages", () => {
  assert.equal(languages.length, 19);
  for (const key of localizedWorkflowKeys) {
    assert.ok(uiTranslations[key], `missing translation key: ${key}`);
    for (const { value } of languages) {
      assert.equal(typeof uiTranslations[key][value], "string", `${key} missing ${value}`);
      assert.notEqual(translateUi(key, value), key, `${key} fell back to its key in ${value}`);
    }
  }
});

test("operator colors cover the configured groups and Batya has a 50/50 split", () => {
  for (const [group, operators] of Object.entries(COLOR_GROUPS)) {
    assert.ok(operators.length > 0, `${group} group should not be empty`);
    for (const operator of operators) {
      assert.equal(getOperatorColor(operator), getOperatorColor(operator.toUpperCase()));
      assert.ok(getOperatorColor(operator), `missing color for ${operator}`);
    }
  }

  const batya = getOperatorColor("Batya");
  assert.deepEqual(batya.colors, ["#42B8FF", "#B56BFF"]);
  assert.equal(batya.glows.length, 2);
  assert.equal(getOperatorColor("Snek"), getOperatorColor("Wolf"));
  assert.ok(COLOR_GROUPS.orange.includes("Snek"));
  assert.ok(!COLOR_GROUPS.orange.includes("Shek"));
  assert.equal(getOperatorColor("McMean"), getOperatorColor("Mcmean"));
  assert.equal(getOperatorColor("Unknown operator"), null);
});

test("operator colors resolve every mission-data name and supported operator object shape", () => {
  const operators = new Set(
    Object.values(missionData).flatMap(mission => Object.keys(mission || {}))
  );
  for (const operator of operators) {
    assert.ok(getOperatorColor(operator), `missing color for mission-data operator ${operator}`);
  }
  assert.equal(getOperatorName({ op: "Wolf" }), "Wolf");
  assert.equal(getOperatorName({ originalName: "Batya", name: "translated name" }), "Batya");
  assert.equal(getOperatorColor(getOperatorName({ op: "McMean" })), getOperatorColor("Mcmean"));
});

test("central color sorting is stable within groups and places Batya with purple", () => {
  const original = [
    { op: "Wolf" }, { op: "Varg" }, { op: "Rookie" }, { op: "Craig" },
    { op: "Klaus" }, { op: "Owen" }, { op: "Mishka" }
  ];
  assert.deepEqual(
    sortOperatorsByColor(original).map(({ op }) => op),
    ["Wolf", "Craig", "Varg", "Owen", "Klaus", "Rookie", "Mishka"]
  );
  assert.deepEqual(
    sortOperatorsByColor(["Batya", "Wolf", "Owen", "Klaus", "Rookie"]),
    ["Wolf", "Batya", "Owen", "Klaus", "Rookie"]
  );
  const workflow = makeWorkflow({
    guildId: "guild",
    channelId: "channel",
    messageId: "message",
    language: "en",
    missions: [{
      mission: "Breach",
      operators: ["Wolf", "Varg", "Rookie", "Craig", "Klaus", "Owen", "Mishka"]
        .map(op => ({ op, value: 1 }))
    }]
  });
  assert.deepEqual(
    workflowUi.buildOperatorComponents(workflow)[0].components[0].toJSON().options.map(option => option.value),
    ["Wolf", "Craig", "Varg", "Owen", "Klaus", "Rookie", "Mishka"]
  );
  assert.deepEqual(original.map(({ op }) => op), [
    "Wolf", "Varg", "Rookie", "Craig", "Klaus", "Owen", "Mishka"
  ]);
});

test("clanmission safely sends one initial response after defer failures", async () => {
  const replyMessage = { id: "reply-message" };
  const replyCalls = [];
  const unacknowledged = {
    deferred: false,
    replied: false,
    async reply(payload) {
      replyCalls.push(payload);
      this.replied = true;
      return { resource: { message: replyMessage } };
    },
    async followUp() {
      assert.fail("followUp must not acknowledge an interaction");
    }
  };
  assert.equal(
    await commandLifecycle.sendInitialResponse(unacknowledged, { content: "plan" }),
    replyMessage
  );
  assert.deepEqual(replyCalls, [{ content: "plan", withResponse: true }]);

  const editCalls = [];
  const deferred = {
    deferred: true,
    replied: false,
    async editReply(payload) {
      editCalls.push(payload);
      return replyMessage;
    },
    async reply() {
      assert.fail("already-deferred interactions must not be replied to again");
    }
  };
  assert.equal(
    await commandLifecycle.sendInitialResponse(deferred, { content: "plan" }),
    replyMessage
  );
  assert.deepEqual(editCalls, [{ content: "plan" }]);

  const expired = {
    id: "expired-interaction",
    createdTimestamp: Date.now() - 4000,
    deferred: false,
    replied: false,
    async deferReply() {
      throw Object.assign(new Error("Unknown interaction"), { code: 10062 });
    }
  };
  assert.deepEqual(await commandLifecycle.deferMissionReply(expired), { expired: true });
});

test("mission completion follows selected slots and supports different destinations per operator", () => {
  const missions = [
    { mission: "Skip", operators: [] },
    { mission: "Breach", operators: [{ op: "Wolf", value: 199 }, { op: "Batya", value: 209 }] },
    { mission: "Knife", operators: [] },
    { mission: "Hammer", operators: [] }
  ];
  const workflow = makeWorkflow({
    guildId: "guild",
    channelId: "channel",
    messageId: "message",
    language: "en",
    missions
  });

  assert.deepEqual(getFutureSlots(workflow).map(slot => slot.slotIndex), [3, 4]);
  assert.deepEqual(getOperatorsForSlot(workflow, 2), ["Wolf", "Batya"]);
  assert.equal(validateDestination(workflow, "Batya", 3), true);
  assert.equal(validateDestination(workflow, "Wolf", 4), true);
  assert.equal(validateDestination(workflow, "Wolf", 1), false);
  assert.equal(validateDestination(workflow, "Unknown", 3), false);
  assert.equal(buildCompletionButton(workflow)[0].components[0].data.label, "M2 DONE ✓");
});

test("mission workflow rejects duplicate operator assignments", () => {
  assert.throws(() => makeWorkflow({
    guildId: "guild",
    channelId: "channel",
    messageId: "message",
    language: "en",
    missions: [
      { mission: "Breach", operators: [{ op: "Wolf", value: 1 }] },
      { mission: "Knife", operators: [{ op: "Wolf", value: 2 }] }
    ]
  }), /Duplicate operator assignment/);
});

test("workflow permissions and atomic mission claiming reject unauthorized and competing users", async () => {
  workflows.clear();
  const workflow = makeWorkflow({
    guildId: "guild",
    channelId: "channel",
    messageId: "message",
    language: "en",
    missions: [{ mission: "Breach", operators: [{ op: "Wolf", value: 199 }] }]
  });
  workflows.set(workflow._id, workflow);
  const createInteraction = (userId, permitted) => ({
    customId: `cmw:done:${workflow._id}`,
    memberPermissions: { has: () => permitted },
    user: { id: userId },
    reply: async () => {},
    followUp: async () => {}
  });

  let deniedReply;
  const denied = createInteraction("unauthorized", false);
  denied.reply = async response => { deniedReply = response; };
  await handleWorkflowInteraction(denied, {});
  assert.equal(deniedReply.content, translateUi("notAllowed", "en"));
  assert.equal(workflows.get(workflow._id).status, "active");

  const firstUser = createInteraction("operator-a", true);
  const secondUser = createInteraction("operator-b", true);
  const responses = [];
  firstUser.reply = async response => { responses.push(response); };
  secondUser.reply = async response => { responses.push(response); };
  await Promise.all([
    handleWorkflowInteraction(firstUser, {}),
    handleWorkflowInteraction(secondUser, {})
  ]);
  assert.equal(workflows.get(workflow._id).status, "editing");
  assert.equal(responses.filter(response => response.ephemeral).length, 2);
  assert.equal(
    responses.filter(response => response.content === translateUi("missionInProgress", "en")).length,
    1
  );
});

test("confirmed workflow saves independent operator destinations and advances to the next mission", async () => {
  workflows.clear();
  const workflow = makeWorkflow({
    guildId: "guild",
    channelId: "channel",
    messageId: "message",
    language: "en",
    placementMode: "gamechat",
    missions: [
      { mission: "Breach", operators: [{ op: "Wolf", value: 199 }, { op: "Batya", value: 209 }] },
      { mission: "Knife", operators: [] },
      { mission: "Hammer", operators: [] }
    ]
  });
  workflows.set(workflow._id, workflow);
  const edits = [];
  const client = {
    channels: {
      fetch: async () => ({
        messages: {
          fetch: async () => ({ edit: async options => edits.push(options) })
        }
      })
    }
  };
  const interaction = (action, { userId = "manager", values = [], extra = "" } = {}) => ({
    customId: `cmw:${action}:${workflow._id}${extra ? `:${extra}` : ""}`,
    memberPermissions: { has: () => true },
    user: { id: userId },
    values,
    reply: async () => {},
    update: async () => {}
  });
  await handleWorkflowInteraction(interaction("done"), client);

  await handleWorkflowInteraction(interaction("operator", { values: ["Wolf"] }), client);
  await handleWorkflowInteraction(
    interaction("destination", { values: ["2"], extra: "Wolf" }),
    client
  );
  await handleWorkflowInteraction(interaction("more"), client);
  await handleWorkflowInteraction(interaction("operator", { values: ["Batya"] }), client);
  await handleWorkflowInteraction(
    interaction("destination", { values: ["3"], extra: "Batya" }),
    client
  );
  await handleWorkflowInteraction(interaction("confirm"), client);

  const saved = workflows.get(workflow._id);
  assert.equal(saved.status, "active");
  assert.equal(saved.currentPosition, 1);
  assert.equal(saved.assignments.Wolf, 2);
  assert.equal(saved.assignments.Batya, 3);
  assert.equal(saved.history.length, 1);
  assert.equal(saved.history[0].previousAssignments.Wolf, 1);
  assert.equal(saved.history[0].assignments.Batya, 3);
  assert.equal(edits.length, 1);
  assert.ok(edits[0].components[0].components[0].data.label.includes("M2"));
});

test("completion auto-assigns by missionData scores and refreshes without the completed mission", async () => {
  workflows.clear();
  const workflow = makeWorkflow({
    guildId: "guild",
    channelId: "channel",
    messageId: "message",
    language: "en",
    placementMode: "default",
    missions: [
      { mission: "Skip", operators: [] },
      {
        mission: "Locals",
        operators: [{ op: "Craig", value: 212 }, { op: "Miro", value: 496 }]
      },
      { mission: "Breach", operators: [] },
      { mission: "Logistics", operators: [] }
    ]
  });
  workflows.set(workflow._id, workflow);
  const edits = [];
  const client = {
    channels: {
      fetch: async () => ({
        messages: {
          fetch: async () => ({ edit: async options => edits.push(options) })
        }
      })
    }
  };
  let preview;
  const interaction = (action) => ({
    customId: `cmw:${action}:${workflow._id}`,
    memberPermissions: { has: () => true },
    user: { id: "manager" },
    reply: async response => { preview = response; },
    update: async () => {}
  });

  const doneInteraction = interaction("done");
  await handleWorkflowInteraction(doneInteraction, client);
  assert.match(preview.content, /Craig → M3 \(Breach\)/);
  assert.match(preview.content, /Miro → M4 \(Logistics\)/);
  assert.equal(workflows.get(workflow._id).assignments.Craig, 2);
  assert.equal(workflows.get(workflow._id).assignments.Miro, 2);

  await handleWorkflowInteraction(interaction("confirm"), client);

  const saved = workflows.get(workflow._id);
  assert.equal(saved.assignments.Craig, 3);
  assert.equal(saved.assignments.Miro, 4);
  assert.equal(saved.currentPosition, 1);
  assert.equal(saved.history[0].previousAssignments.Craig, 2);
  assert.equal(saved.history[0].assignments.Miro, 4);
  assert.equal(edits.length, 1);
  assert.doesNotMatch(edits[0].content, /M2 - Locals/);
  assert.match(edits[0].content, /M3 - Breach/);
  assert.match(edits[0].content, /M4 - Logistics/);
  assert.equal(edits[0].files.length, 1);
  assert.equal(edits[0].components[0].components[0].data.label, "M3 DONE ✓");
});

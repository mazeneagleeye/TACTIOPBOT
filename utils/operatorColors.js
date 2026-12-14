const COLOR_GROUPS = Object.freeze({
  orange: Object.freeze([
    "Wolf", "Kirin", "Ray", "Miro", "Zloy", "Craig", "Dmitry", "Apollon",
    "Chen Li", "Snek", "Ferry", "Whisper", "Phoenix", "JB", "Dutch", "Moses",
    "Charon", "Diana"
  ]),
  purple: Object.freeze([
    "Owen", "Capisce", "Syndrome", "Valera", "Thor", "Spencer", "Jason", "Joe",
    "Hawk", "Mia", "Mcmean", "David", "Varg"
  ]),
  blue: Object.freeze(["Travis", "Victor", "Shi", "Boris", "Klaus"]),
  white: Object.freeze(["Mishka", "Lens", "Rookie", "Rick"])
});

const COLOR_STYLES = Object.freeze({
  orange: Object.freeze({ color: "#FF8C24", glow: "rgba(255, 140, 36, 0.72)" }),
  purple: Object.freeze({ color: "#B56BFF", glow: "rgba(181, 107, 255, 0.72)" }),
  blue: Object.freeze({ color: "#42B8FF", glow: "rgba(66, 184, 255, 0.72)" }),
  white: Object.freeze({ color: "#F4F7FF", glow: "rgba(244, 247, 255, 0.68)" }),
  batya: Object.freeze({
    colors: Object.freeze(["#42B8FF", "#B56BFF"]),
    glows: Object.freeze(["rgba(66, 184, 255, 0.65)", "rgba(181, 107, 255, 0.65)"])
  })
});

const operatorColors = new Map();
const operatorColorOrder = new Map();
const groupOrder = ["orange", "purple", "blue", "unclassified", "white"];
for (const [group, names] of Object.entries(COLOR_GROUPS)) {
  for (const name of names) {
    operatorColors.set(name.toLowerCase(), COLOR_STYLES[group]);
    operatorColorOrder.set(name.toLowerCase(), groupOrder.indexOf(group));
  }
}
operatorColors.set("batya", COLOR_STYLES.batya);
operatorColorOrder.set("batya", groupOrder.indexOf("purple"));

function getOperatorColor(operatorName) {
  return operatorColors.get(String(operatorName || "").trim().toLowerCase()) || null;
}

function getOperatorName(operator) {
  return typeof operator === "string"
    ? operator
    : operator?.op || operator?.originalName || operator?.name || operator?.displayName;
}

function sortOperatorsByColor(operators, getName = getOperatorName) {
  return operators
    .map((operator, index) => ({
      operator,
      index,
      order: operatorColorOrder.get(String(getName(operator) || "").trim().toLowerCase())
    }))
    .sort((a, b) => {
      const orderA = a.order === undefined ? groupOrder.indexOf("unclassified") : a.order;
      const orderB = b.order === undefined ? groupOrder.indexOf("unclassified") : b.order;
      return orderA - orderB || a.index - b.index;
    })
    .map(({ operator }) => operator);
}

module.exports = { COLOR_GROUPS, getOperatorColor, getOperatorName, sortOperatorsByColor };

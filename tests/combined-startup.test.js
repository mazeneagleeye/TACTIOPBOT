const assert = require("node:assert/strict");
const net = require("node:net");
const path = require("node:path");
const { spawn } = require("node:child_process");
const test = require("node:test");

const root = path.resolve(__dirname, "..");

async function getAvailablePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitForServer(baseUrl, timeoutMs = 15_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Combined application did not become ready.");
}

test("combined application serves the website and WhatsApp simulator", async () => {
  const port = await getAvailablePort();
  const child = spawn(process.execPath, ["index.js"], {
    cwd: root,
    env: {
      ...process.env,
      PORT: String(port),
      NODE_ENV: "test",
      WHATSAPP_MODE: "mock",
      DISCORD_TOKEN: "",
      MONGODB_URI: "",
      MONGODB_DATABASE: ""
    },
    stdio: ["ignore", "pipe", "pipe"]
  });

  let stderr = "";
  child.stderr.on("data", (chunk) => { stderr += chunk.toString(); });

  try {
    const baseUrl = `http://127.0.0.1:${port}`;
    try {
      await waitForServer(baseUrl);
    } catch (error) {
      error.message += `\nChild stderr:\n${stderr}`;
      throw error;
    }

    const website = await fetch(`${baseUrl}/`);
    assert.equal(website.status, 200);
    assert.match(await website.text(), /TACTIOPBOT/);

    const start = await fetch(`${baseUrl}/dev/message`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ from: "combined-test", text: "!clanmission" })
    });
    assert.equal(start.status, 200);
    assert.match((await start.json()).reply, /Placement Mode/);

    const selection = await fetch(`${baseUrl}/dev/message`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ from: "combined-test", text: "1" })
    });
    assert.equal(selection.status, 200);
    assert.match((await selection.json()).reply, /Mission 1 of 8/);
  } finally {
    child.kill("SIGTERM");
    await new Promise((resolve) => {
      const timeout = setTimeout(() => {
        child.kill("SIGKILL");
        resolve();
      }, 5_000);
      child.once("exit", () => {
        clearTimeout(timeout);
        resolve();
      });
    });
  }

  assert.doesNotMatch(stderr, /Missing DISCORD_TOKEN/);
});

const assert = require("node:assert/strict");
const net = require("node:net");
const path = require("node:path");
const fs = require("node:fs");
const vm = require("node:vm");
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

test("web music player selects and loads soundtrack tracks", () => {
  const listeners = {};
  const musicPlayer = {
    open: false,
    addEventListener(type, handler) {
      listeners[`player:${type}`] = handler;
    }
  };
  const musicTrack = {
    value: "1",
    addEventListener(type, handler) {
      listeners[`track:${type}`] = handler;
    }
  };
  const musicAudio = {
    currentTime: 0,
    ended: false,
    src: "",
    loadCalled: false,
    load() {
      this.loadCalled = true;
    },
    addEventListener(type, handler) {
      listeners[`audio:${type}`] = handler;
    }
  };
  const musicStatus = { textContent: "" };

  const document = {
    documentElement: { classList: { add() {} } },
    querySelector(selector) {
      if (selector === ".music-player") return musicPlayer;
      if (selector === "#music-track") return musicTrack;
      if (selector === "#music-audio") return musicAudio;
      if (selector === "#music-status") return musicStatus;
      return null;
    },
    querySelectorAll() {
      return [];
    }
  };

  const context = {
    document,
    window: {
      matchMedia: () => ({ matches: false }),
      setInterval() {}
    },
    navigator: {},
    console
  };

  vm.runInNewContext(
    fs.readFileSync(path.join(root, "public", "site.js"), "utf8"),
    context
  );

  assert.equal(musicAudio.src, "/media/music/music1.mp4");
  assert.equal(musicAudio.loadCalled, true);
  assert.match(musicStatus.textContent, /Track 01 selected/);

  musicTrack.value = "9";
  listeners["track:change"]();
  assert.equal(musicAudio.src, "/media/music/music9.mp4");
  assert.match(musicStatus.textContent, /Track 09 selected/);

  listeners["audio:playing"]();
  assert.match(musicStatus.textContent, /Playing Track 09/);
});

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

    for (let track = 1; track <= 9; track += 1) {
      const music = await fetch(`${baseUrl}/media/music/music${track}.mp4`, {
        headers: { range: "bytes=0-1023" }
      });
      assert.equal(music.status, 206);
      assert.match(music.headers.get("content-range"), /^bytes 0-1023\/\d+$/);
      assert.equal((await music.arrayBuffer()).byteLength, 1024);
    }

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

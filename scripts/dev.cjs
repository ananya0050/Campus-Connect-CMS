const { spawn } = require("node:child_process");
const { platform } = require("node:os");

const npmCommand = platform() === "win32" ? "npm.cmd" : "npm";
const children = [
  start("api", ["run", "dev:server"]),
  start("web", ["run", "dev:client"])
];

function start(name, args) {
  const command = platform() === "win32" ? "cmd.exe" : npmCommand;
  const commandArgs =
    platform() === "win32"
      ? ["/d", "/s", "/c", [npmCommand, ...args].join(" ")]
      : args;

  const child = spawn(command, commandArgs, {
    cwd: process.cwd(),
    stdio: ["inherit", "pipe", "pipe"]
  });

  child.stdout.on("data", (data) => write(name, data));
  child.stderr.on("data", (data) => write(name, data));
  child.on("exit", (code) => {
    if (code && code !== 0) console.error(`[${name}] exited with code ${code}`);
  });

  return child;
}

function write(name, data) {
  for (const line of data.toString().split(/\r?\n/)) {
    if (line.trim()) console.log(`[${name}] ${line}`);
  }
}

function shutdown() {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
}

process.on("SIGINT", () => {
  shutdown();
  process.exit(0);
});

process.on("SIGTERM", () => {
  shutdown();
  process.exit(0);
});

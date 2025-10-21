#!/usr/bin/env node

// src/index.ts
import { Cli, Command } from "clipanion";

// src/interactive.ts
import { intro, outro, select, multiselect, spinner, confirm, isCancel, note } from "@clack/prompts";

// src/actions/scan.ts
import { getPackages } from "@manypkg/get-packages";
async function scanPackages(cwd) {
  const { packages } = await getPackages(cwd);
  return packages.map((p) => ({ name: p.packageJson.name ?? p.dir, dir: p.dir }));
}

// src/actions/run.ts
import { Listr } from "listr2";
import { execa } from "execa";
async function runScript(opts) {
  const { cwd, script, packages, pm } = opts;
  const buildCmd = (pkg) => {
    if (pm === "pnpm") return ["-C", cwd, "run", "-F", pkg, script];
    if (pm === "yarn") return ["-C", cwd, "workspace", pkg, "run", script];
    return ["-C", cwd, "run", script, "--workspace", pkg];
  };
  const tasks = new Listr(
    packages.map((pkg) => ({
      title: `${pkg}: ${script}`,
      task: () => execa(pm, buildCmd(pkg), { stdio: "inherit" })
    })),
    { concurrent: 3, exitOnError: false }
  );
  await tasks.run();
}

// src/actions/toggle-eslint.ts
import { promises as fs } from "fs";
async function toggleEslint({ settingsPath, mode, targets }) {
  const raw = await fs.readFile(settingsPath, "utf8").catch(async () => {
    const bootstrap = { "eslint.options": { overrideConfig: { ignorePatterns: [] } } };
    await fs.mkdir(settingsPath.replace(/\/[^/]+$/, ""), { recursive: true });
    await fs.writeFile(settingsPath, JSON.stringify(bootstrap, null, 2));
    return JSON.stringify(bootstrap);
  });
  const json = JSON.parse(raw);
  const oc = (json["eslint.options"] ??= {})["overrideConfig"] ??= {};
  const list = Array.isArray(oc.ignorePatterns) ? oc.ignorePatterns : oc.ignorePatterns = [];
  const toGlob = (t) => t.endsWith("/**") ? t : `${t}/**`;
  if (mode === "disable") {
    for (const t of targets) {
      const g = toGlob(t);
      if (!list.includes(g)) list.push(g);
    }
  } else {
    const set = new Set(targets.map(toGlob));
    oc.ignorePatterns = list.filter((g) => !set.has(g));
  }
  await fs.writeFile(settingsPath, JSON.stringify(json, null, 2));
}

// src/interactive.ts
import { bold, green } from "kleur/colors";
async function runInteractive(cwd) {
  intro(bold("\u{1F680} devctl \u2014 Project Manager"));
  const action = await select({
    message: "\uBB34\uC5C7\uC744 \uD560\uAE4C\uC694?",
    options: [
      { value: "run", label: "\uD328\uD0A4\uC9C0\uC5D0 \uC2A4\uD06C\uB9BD\uD2B8 \uC2E4\uD589 (pnpm run \u2026)" },
      { value: "lint-toggle", label: "ESLint \uD1A0\uAE00 (\uBD80\uC218 \uAE30\uB2A5)" },
      { value: "scan", label: "\uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uD328\uD0A4\uC9C0 \uC2A4\uCE94" },
      { value: "exit", label: "\uC885\uB8CC" }
    ],
    initialValue: "run"
  });
  if (isCancel(action) || action === "exit") return outro("bye!");
  const s = spinner();
  s.start("\uD328\uD0A4\uC9C0 \uC2A4\uCE94 \uC911\u2026");
  const pkgs = await scanPackages(cwd);
  s.stop(`${pkgs.length}\uAC1C \uD328\uD0A4\uC9C0 \uBC1C\uACAC`);
  const pkgChoices = pkgs.map((p) => ({
    value: p.name,
    label: `${p.name} (${p.dir.replace(cwd + "/", "")})`
  }));
  let chosen = [];
  if (action !== "scan") {
    chosen = await multiselect({
      message: "\uB300\uC0C1 \uD328\uD0A4\uC9C0\uB97C \uC120\uD0DD\uD558\uC138\uC694 (Space\uB85C \uC120\uD0DD/\uD574\uC81C, Enter \uD655\uC815)",
      options: pkgChoices,
      required: true
    });
    if (isCancel(chosen)) return outro("\uCDE8\uC18C");
  }
  if (action === "run") {
    const script = await select({
      message: "\uC2E4\uD589\uD560 \uC2A4\uD06C\uB9BD\uD2B8?",
      options: [
        { value: "build", label: "build" },
        { value: "dev", label: "dev" },
        { value: "test", label: "test" },
        { value: "custom", label: "\uC9C1\uC811 \uC785\uB825" }
      ],
      initialValue: "build"
    });
    if (isCancel(script)) return outro("\uCDE8\uC18C");
    let scriptName = script;
    if (script === "custom") {
      const { text } = await import("@clack/prompts");
      const custom = await text({ message: "\uC2A4\uD06C\uB9BD\uD2B8 \uC774\uB984 \uC785\uB825 (\uC608: lint)" });
      if (isCancel(custom) || !custom) return outro("\uCDE8\uC18C");
      scriptName = custom;
    }
    const ok = await confirm({ message: `${scriptName} \uB97C ${chosen.length}\uAC1C \uD328\uD0A4\uC9C0\uC5D0 \uC2E4\uD589\uD560\uAE4C\uC694?` });
    if (isCancel(ok) || !ok) return outro("\uCDE8\uC18C");
    await runScript({ cwd, script: scriptName, packages: chosen, pm: "pnpm" });
    note(`${green("\uC644\uB8CC")} ${scriptName} @ ${chosen.join(", ")}`, "Run");
  }
  if (action === "lint-toggle") {
    const mode = await select({
      message: "ESLint \uC0C1\uD0DC\uB97C \uC120\uD0DD",
      options: [
        { value: "disable", label: "OFF (\uBB34\uC2DC\uBAA9\uB85D\uC5D0 \uCD94\uAC00)" },
        { value: "enable", label: "ON (\uBB34\uC2DC\uBAA9\uB85D\uC5D0\uC11C \uC81C\uAC70)" }
      ],
      initialValue: "disable"
    });
    if (isCancel(mode)) return outro("\uCDE8\uC18C");
    await toggleEslint({
      settingsPath: ".vscode/settings.json",
      mode,
      targets: chosen
    });
    note(`${green("OK")} ESLint ${mode} \u2192 ${chosen.join(", ")}`, "ESLint");
  }
  if (action === "scan") {
    const list = pkgs.map((p) => `- ${p.name}  (${p.dir})`).join("\n");
    note(list || "(none)", "Packages");
  }
  outro("\uC644\uB8CC!");
}

// src/index.ts
var UiCommand = class extends Command {
  static paths = [["ui"]];
  async execute() {
    console.log(process.cwd());
    await runInteractive(process.cwd());
  }
};
var cli = new Cli({
  binaryLabel: "devctl",
  binaryName: "devctl",
  binaryVersion: "0.1.0"
});
cli.register(UiCommand);
await cli.runExit(process.argv.slice(2));
//# sourceMappingURL=index.js.map
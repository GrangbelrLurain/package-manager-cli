#!/usr/bin/env node
import { Cli, Command } from "clipanion";
import { runInteractive } from "./interactive.js";

class UiCommand extends Command {
  static paths = [["ui"]];
  async execute() {
    console.log(process.cwd());
    await runInteractive(process.cwd());
  }
}

const cli = new Cli({
  binaryLabel: "devctl",
  binaryName: "devctl",
  binaryVersion: "0.1.0",
});
cli.register(UiCommand);

// 필요하면 non-UI 명령도 추가 가능: devctl run, devctl project scan 등
await cli.runExit(process.argv.slice(2));

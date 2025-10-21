import { execa } from "execa";
import { log } from "@clack/prompts";

export async function runScript(dir: string, script: string) {
  try {
    await execa("yarn", [script], {
      detached: true,
      cwd: dir,
    });
  } catch {
    return;
  }
}

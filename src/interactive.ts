import { intro, outro, select, isCancel } from "@clack/prompts";
import { bold } from "kleur/colors";
import { runScript } from "./features/run-script";
import { cliPackages } from "./app/config/cli-packages";

export async function runInteractive(cwd: string) {
  intro(bold("🚀 프로젝트 매니저"));

  // 1) 프로젝트 선택
  while (true) {
    const selectPacakge = await select({
      message: "프로젝트 선택",
      options: [
        ...cliPackages.map((pkg) => ({
          value: pkg.dir,
          label: pkg.name,
        })),
        { value: "exit", label: "종료" },
      ],
      initialValue: "b2c",
    });

    if (isCancel(selectPacakge) || selectPacakge === "exit") return outro("프로젝트 매니저를 종료합니다.");

    const pkg = cliPackages.find((pkg) => pkg.dir === selectPacakge);

    if (!pkg) return outro("프로젝트를 찾을 수 없습니다.");

    const selectScript = await select({
      message: `[Project: ${pkg.name}] 스크립트 선택`,
      options: [...Object.keys(pkg.scripts).map((key) => ({ value: key, label: key })), { value: "return", label: "프로젝트 선택" }],
      initialValue: "b2c",
    });

    if (isCancel(selectScript) || selectScript === "return") continue;

    runScript(pkg.dir, selectScript);

    outro("완료!");
  }
}

import { Package } from "../../entities/packages";

export const cliPackages: Package[] = [
  {
    name: "B2C AS-IS",
    dir: "Modetour_B2C/ModeTourB2C",
    scripts: {
      "pc:dev": "yarn workspace b2c-pc dev",
      "mo:dev": "yarn workspace b2c-mo dev -H 0.0.0.0 -p 3001",
      dev: "yarn workspaces foreach -pti --from '{b2c-pc,b2c-mo}' run dev",
      "pc:https": "yarn workspace b2c-pc dev --hostname localhost --ssl -p 3000",
      "mo:https": "yarn workspace b2c-mo dev --hostname localhost --ssl -p 3000",
      "pc:dev:https": "yarn workspace b2c-pc dev --hostname newgen_pc.modetour.dev --ssl -p 443",
      "dev:https": "yarn workspaces foreach -pti --from '{b2c-pc,b2c-mo}' run dev -- --hostname localhost --ssl",
      "pc:build": "yarn workspace b2c-pc build",
      "mo:build": "yarn workspace b2c-mo build",
    },
  },
  {
    name: "B2C TO-BE",
    dir: "Modetour_PlatformWeb/ModeTourB2C",
    scripts: {
      "pc:dev": "yarn workspace b2c-pc dev",
      "mo:dev": "yarn workspace b2c-mo dev -H 0.0.0.0 -p 3001",
      dev: "yarn workspaces foreach -pti --from '{b2c-pc,b2c-mo}' run dev",
      "pc:https": "yarn workspace b2c-pc dev --hostname localhost --ssl -p 3000",
      "mo:https": "yarn workspace b2c-mo dev --hostname localhost --ssl -p 3000",
      "pc:dev:https": "yarn workspace b2c-pc dev --hostname newgen_pc.modetour.dev --ssl -p 443",
      "dev:https": "yarn workspaces foreach -pti --from '{b2c-pc,b2c-mo}' run dev -- --hostname localhost --ssl",
      "pc:build": "yarn workspace b2c-pc build",
      "mo:build": "yarn workspace b2c-mo build",
    },
  },
  {
    name: "ONBP",
    dir: "Modetour_PlatformWeb_ONBP/ModeTourB2C",
    scripts: {
      "pc:dev": "yarn workspace b2c-pc dev",
      "mo:dev": "yarn workspace b2c-mo dev -H 0.0.0.0 -p 3001",
      dev: "yarn workspaces foreach -pti --from '{b2c-pc,b2c-mo}' run dev",
      "pc:https": "yarn workspace b2c-pc dev --hostname localhost --ssl -p 3000",
      "mo:https": "yarn workspace b2c-mo dev --hostname localhost --ssl -p 3000",
      "pc:dev:https": "yarn workspace b2c-pc dev --hostname newgen_pc.modetour.dev --ssl -p 443",
      "dev:https": "yarn workspaces foreach -pti --from '{b2c-pc,b2c-mo}' run dev -- --hostname localhost --ssl",
      "pc:build": "yarn workspace b2c-pc build",
      "mo:build": "yarn workspace b2c-mo build",
    },
  },
];

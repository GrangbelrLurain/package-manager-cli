export interface Package {
  name: string;
  dir: string;
  scripts: Record<string, string>;
}

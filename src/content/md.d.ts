// .md files are imported as raw strings (see webpack rule in next.config.js).
declare module "*.md" {
  const content: string;
  export default content;
}

// webpack require.context - used to auto-discover all .md docs.
interface WebpackRequireContext {
  keys(): string[];
  (id: string): { default: string };
}

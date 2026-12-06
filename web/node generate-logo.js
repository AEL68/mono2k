const fs = require("fs");
const vm = require("vm");

const source = fs.readFileSync("web/panel.js", "utf8");
const context = { window: {} };
vm.runInNewContext(source, context);

const logo = context.window.M2K_PANEL.LOGO;
const paths = logo.paths
  .map(([d, rule]) => `  <path d="${d}" fill-rule="${rule}"/>`)
  .join("\n");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${logo.w}" height="${logo.h}" viewBox="0 0 ${logo.w} ${logo.h}">
  <g fill="#0b0b0b">
${paths}
  </g>
</svg>
`;

fs.writeFileSync("web/brand/mono2k-logo.svg", svg);
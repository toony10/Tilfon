// Part of the build: the stylesheet goes out as it is. It also gets an empty
// type file, because TypeScript 6 and later look for one when a project does
// import "tilfon/styles.css".

import { copyFileSync, writeFileSync } from "node:fs";

copyFileSync("src/styles.css", "dist/styles.css");
writeFileSync("dist/styles.d.ts", "export {};\n");

#!/usr/bin/env node

import { main } from "./docx-generator.js";

main().catch((err) => {
  console.error("Generation failed:", err.message);
  process.exit(1);
});

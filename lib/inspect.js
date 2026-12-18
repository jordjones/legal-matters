#!/usr/bin/env node

import { main } from "./docx-inspector.js";

main().catch((err) => {
  console.error("Inspection failed:", err.message);
  process.exit(1);
});

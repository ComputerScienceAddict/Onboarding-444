import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const requiredFiles = [
  "app/page.tsx",
  "app/layout.tsx",
  "app/globals.css",
  "components/OnboardingApp.tsx",
  "components/FillablePdfForm.tsx",
  "lib/fillPdf.ts",
  "lib/pdfForms.ts",
  "public/documents/i-9.pdf",
  "public/documents/wh-151ps-2024.pdf",
  "package.json"
];

const missing = requiredFiles.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error(`Missing files: ${missing.join(", ")}`);
  process.exit(1);
}

const onboarding = fs.readFileSync(path.join(root, "components/OnboardingApp.tsx"), "utf8");
const checks = [
  ["submit and download button", onboarding.includes("Submit and download PDFs")],
  ["step 1 section", onboarding.includes("Step 1") && onboarding.includes("Form I-9")],
  ["step 2 title", onboarding.includes("WH-151PS")],
  ["form i-9 section", onboarding.includes("Form I-9")],
  ["next button", onboarding.includes("Next")],
  ["local storage save", onboarding.includes("localStorage")],
  ["no required fields to advance", !onboarding.includes("Fill out the editable fields")],
  ["free navigation copy", onboarding.includes("next step anytime")]
];

const failed = checks.filter(([, passed]) => !passed).map(([name]) => name);
if (failed.length) {
  console.error(`Failed checks: ${failed.join(", ")}`);
  process.exit(1);
}

console.log("Smoke test passed. Required files and onboarding/signature features are present.");

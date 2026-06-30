import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const requiredFiles = [
  "app/page.tsx",
  "app/layout.tsx",
  "app/globals.css",
  "components/OnboardingApp.tsx",
  "components/FillablePdfForm.tsx",
  "components/DirectDepositForm.tsx",
  "lib/directDeposit.ts",
  "lib/fillPdf.ts",
  "lib/i18n.ts",
  "lib/pdfForms.ts",
  "public/documents/i-9.pdf",
  "public/documents/w-4.pdf",
  "public/documents/janiking-employment-application-spanish.pdf",
  "public/documents/wh-151ps-2024.pdf",
  "package.json"
];

const missing = requiredFiles.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error(`Missing files: ${missing.join(", ")}`);
  process.exit(1);
}

const onboarding = fs.readFileSync(path.join(root, "components/OnboardingApp.tsx"), "utf8");
const i18n = fs.readFileSync(path.join(root, "lib/i18n.ts"), "utf8");
const checks = [
  ["language provider wired", onboarding.includes("useLanguage")],
  ["english translations", i18n.includes('submitDownload: "Submit and download combined PDF"')],
  ["spanish translations", i18n.includes('submitDownload: "Enviar y descargar PDF combinado"')],
  ["combined packet download", onboarding.includes("downloadOnboardingPacket")],
  ["direct deposit step", onboarding.includes("formDirectDeposit") && onboarding.includes("DirectDepositForm")],
  ["direct deposit fields", i18n.includes("fieldDirectDepositBankName")],
  ["four-form flow", onboarding.includes("formEmployment") && onboarding.includes("formW4")],
  ["step keys", i18n.includes("step1") && i18n.includes("formI9") && i18n.includes("formW4")],
  ["local storage save", onboarding.includes("localStorage")],
  ["no required fields to advance", !onboarding.includes("Fill out the editable fields")],
  ["language toggle", onboarding.includes('setLocale("es")')]
];

const failed = checks.filter(([, passed]) => !passed).map(([name]) => name);
if (failed.length) {
  console.error(`Failed checks: ${failed.join(", ")}`);
  process.exit(1);
}

console.log("Smoke test passed. Required files and bilingual onboarding UI are present.");

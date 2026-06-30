import { PDFDocument } from "pdf-lib";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

const FORM_HIGHLIGHTS = [
  {
    name: "I-9 Section 1",
    file: "public/documents/i-9.pdf",
    fields: [
      "Last Name (Family Name)",
      "Last Name Family Name from Section 1",
      "First Name Given Name",
      "First Name Given Name from Section 1",
      "Employee Middle Initial (if any)",
      "Middle initial if any from Section 1",
      "Employee Other Last Names Used (if any)",
      "Address Street Number and Name",
      "Apt Number (if any)",
      "City or Town",
      "State",
      "ZIP Code",
      "Date of Birth mmddyyyy",
      "US Social Security Number",
      "Employees E-mail Address",
      "Telephone Number",
      "CB_1",
      "CB_2",
      "CB_3",
      "CB_4",
      "3 A lawful permanent resident Enter USCIS or ANumber",
      "Exp Date mmddyyyy",
      "USCIS ANumber",
      "Form I94 Admission Number",
      "Foreign Passport Number and Country of IssuanceRow1",
      "Signature of Employee",
      "Today's Date mmddyyy"
    ]
  },
  {
    name: "WH-151PS worker signature",
    file: "public/documents/wh-151ps-2024.pdf",
    fields: ["Text440", "Text441"]
  }
];

let failed = false;

for (const form of FORM_HIGHLIGHTS) {
  const bytes = fs.readFileSync(path.join(root, form.file));
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pdfFieldNames = new Set(pdf.getForm().getFields().map((field) => field.getName()));
  const missing = form.fields.filter((name) => !pdfFieldNames.has(name));

  console.log(`${form.name}: ${form.fields.length - missing.length}/${form.fields.length} highlight fields found in PDF`);
  if (missing.length) {
    console.error("  missing:", missing);
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}

console.log("Highlight field verification passed.");

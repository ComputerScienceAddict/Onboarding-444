import { PDFDocument, PDFTextField, PDFCheckBox } from "pdf-lib";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const outDir = path.join(root, "tmp-verify");
const EXPECTED_PAGE_COUNT = 12;

pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(
  path.join(root, "node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs")
).href;

const FORM_SAMPLES = [
  [
    "public/documents/janiking-employment-application-spanish.pdf",
    {
      apellido: "Garcia",
      nombre: "Maria",
      numero_telefono: "3135551212",
      direccion: "123 Main St",
      ciudad: "Detroit",
      estado: "MI",
      codigo_postal: "48201",
      firma_solicitante: "Maria Garcia",
      fecha_firma: "06/30/2026",
      empleo_tiempo_completo: true,
      autorizado_trabajar_si: true
    },
    ["Garcia", "Maria", "3135551212"]
  ],
  [
    "public/documents/w-4.pdf",
    {
      "topmostSubform[0].Page1[0].Step1a[0].f1_01[0]": "Maria",
      "topmostSubform[0].Page1[0].Step1a[0].f1_02[0]": "Garcia",
      "topmostSubform[0].Page1[0].Step1a[0].f1_03[0]": "123 Main St",
      "topmostSubform[0].Page1[0].Step1a[0].f1_04[0]": "Detroit, MI 48201",
      "topmostSubform[0].Page1[0].f1_05[0]": "123456789",
      "topmostSubform[0].Page1[0].c1_1[0]": true,
      "topmostSubform[0].Page1[0].f1_13[0]": "Maria Garcia",
      "topmostSubform[0].Page1[0].f1_14[0]": "06/30/2026"
    },
    ["Maria", "Garcia", "123 Main St"]
  ],
  [
    "public/documents/i-9.pdf",
    {
      "Last Name (Family Name)": "Garcia",
      "First Name Given Name": "Maria",
      "Address Street Number and Name": "123 Main St",
      "City or Town": "Detroit",
      State: "MI",
      "ZIP Code": "48201",
      "Date of Birth mmddyyyy": "01/15/1990",
      "US Social Security Number": "123456789",
      "Employees E-mail Address": "maria@example.com",
      "Telephone Number": "3135551212",
      "Signature of Employee": "Maria Garcia",
      "Today's Date mmddyyy": "06/30/2026",
      CB_1: true
    },
    ["Garcia", "Maria", "48201"]
  ],
  [
    "public/documents/wh-151ps-2024.pdf",
    {
      Text440: "Maria Garcia",
      Text441: "06/30/2026"
    },
    ["Maria Garcia", "06/30/2026"]
  ]
];

async function fillPdf(relativePath, samples) {
  const file = path.join(root, relativePath);
  const bytes = fs.readFileSync(file);
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const form = doc.getForm();

  let filled = 0;
  let verified = 0;
  const missing = [];

  for (const [name, value] of Object.entries(samples)) {
    const field = form.getFieldMaybe(name);
    if (!field) {
      missing.push(name);
      continue;
    }

    if (field instanceof PDFTextField) {
      field.setText(String(value));
      filled += 1;
    } else if (field instanceof PDFCheckBox && value === true) {
      field.check();
      filled += 1;
    }
  }

  try {
    form.updateFieldAppearances();
  } catch {
    // Government PDFs may not support custom appearances.
  }

  const saved = await doc.save();
  const checkDoc = await PDFDocument.load(saved, { ignoreEncryption: true });
  const checkForm = checkDoc.getForm();

  for (const [name, value] of Object.entries(samples)) {
    const field = checkForm.getFieldMaybe(name);
    if (!field) continue;
    if (field instanceof PDFTextField) {
      if ((field.getText() ?? "") === String(value)) verified += 1;
    } else if (field instanceof PDFCheckBox && value === true) {
      if (field.isChecked()) verified += 1;
    }
  }

  return { pdfBytes: saved, filled, verified, missing, sampleCount: Object.keys(samples).length };
}

async function extractAllText(pdfBytes) {
  const doc = await pdfjs.getDocument({
    data: pdfBytes,
    standardFontDataUrl: pathToFileURL(
      path.join(root, "node_modules/pdfjs-dist/standard_fonts/")
    ).href
  }).promise;

  const chunks = [];
  for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
    const page = await doc.getPage(pageNum);
    const content = await page.getTextContent();
    chunks.push(content.items.map((item) => item.str).join(" "));
  }
  return chunks.join("\n");
}

const mergedDoc = await PDFDocument.create();
let failed = false;

for (const [relativePath, samples] of FORM_SAMPLES) {
  const result = await fillPdf(relativePath, samples);
  console.log(
    `${relativePath}: filled ${result.filled}/${result.sampleCount}, verified ${result.verified}/${result.sampleCount}`
  );

  if (result.missing.length) {
    console.error("  missing fields:", result.missing);
    failed = true;
  }

  if (result.verified < result.sampleCount - 1) {
    console.error(`  verification too low for ${relativePath}`);
    failed = true;
  }

  const filledDoc = await PDFDocument.load(result.pdfBytes, { ignoreEncryption: true });
  const form = filledDoc.getForm();
  if (form.getFields().length > 0) {
    form.flatten();
  }
  const copiedPages = await mergedDoc.copyPages(filledDoc, filledDoc.getPageIndices());
  for (const page of copiedPages) {
    mergedDoc.addPage(page);
  }
}

const packetBytes = await mergedDoc.save();
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "new-hire-onboarding-packet-test.pdf");
fs.writeFileSync(outFile, packetBytes);

const pageCount = mergedDoc.getPageCount();
console.log(`Merged packet: ${pageCount} pages (expected ${EXPECTED_PAGE_COUNT})`);
console.log(`Wrote ${outFile}`);

if (pageCount !== EXPECTED_PAGE_COUNT) {
  console.error(`Page count mismatch: got ${pageCount}, expected ${EXPECTED_PAGE_COUNT}`);
  failed = true;
}

const mergedText = await extractAllText(packetBytes);
for (const [, , snippets] of FORM_SAMPLES) {
  for (const snippet of snippets) {
    if (!mergedText.includes(snippet)) {
      console.error(`Merged PDF missing expected text: "${snippet}"`);
      failed = true;
    }
  }
}

if (failed) {
  process.exit(1);
}

console.log("Onboarding packet verification passed.");

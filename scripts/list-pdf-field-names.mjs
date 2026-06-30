import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import fs from "node:fs";
import path from "node:path";

pdfjs.GlobalWorkerOptions.workerSrc = path.join(
  process.cwd(),
  "node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs"
);

async function widgetNames(relativePath) {
  const data = new Uint8Array(fs.readFileSync(path.join(process.cwd(), relativePath)));
  const doc = await pdfjs.getDocument({
    data,
    standardFontDataUrl: path.join(process.cwd(), "node_modules/pdfjs-dist/standard_fonts/")
  }).promise;

  const names = [];
  for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
    const page = await doc.getPage(pageNum);
    const annots = await page.getAnnotations();
    for (const annot of annots) {
      if (annot.subtype === "Widget" && annot.fieldName) {
        names.push(annot.fieldName);
      }
    }
  }
  return names;
}

const i9 = await widgetNames("public/documents/i-9.pdf");
const required = [
  "Last Name (Family Name)",
  "First Name Given Name",
  "Address Street Number and Name",
  "City or Town",
  "State",
  "ZIP Code",
  "Date of Birth mmddyyyy",
  "US Social Security Number",
  "Employees E-mail Address",
  "Telephone Number",
  "Signature of Employee",
  "Today's Date mmddyyy",
  "CB_1",
  "CB_2",
  "CB_3",
  "CB_4"
];

console.log("I-9 widget count", i9.length);
for (const name of required) {
  console.log(name, i9.includes(name) ? "OK" : "MISSING");
}

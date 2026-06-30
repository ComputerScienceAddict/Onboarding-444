import type { PdfFieldValue } from "@/lib/fillPdf";

export type PdfFormConfig = {
  id: string;
  title: string;
  templatePath: string;
  downloadFilename: string;
  completionFields: string[];
  pageCount: number;
};

export const i9FormConfig: PdfFormConfig = {
  id: "i9",
  title: "Form I-9",
  templatePath: "/documents/i-9.pdf",
  downloadFilename: "i-9-filled.pdf",
  pageCount: 4,
  completionFields: [
    "Last Name Family Name from Section 1",
    "First Name Given Name",
    "Signature of Employee",
    "Today's Date mmddyyy"
  ]
};

export const wh151FormConfig: PdfFormConfig = {
  id: "wh151",
  title: "WH-151PS Michigan Withholding",
  templatePath: "/documents/wh-151ps-2024.pdf",
  downloadFilename: "wh-151ps-filled.pdf",
  pageCount: 2,
  completionFields: ["Text440", "Text441"]
};

export type ProfilePrefill = {
  legalName: string;
  preferredName: string;
  email: string;
  startDate: string;
};

function splitLegalName(legalName: string) {
  const parts = legalName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", middleInitial: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], middleInitial: "", lastName: "" };
  if (parts.length === 2) return { firstName: parts[0], middleInitial: "", lastName: parts[1] };
  return {
    firstName: parts[0],
    middleInitial: parts[1].length === 1 ? parts[1] : "",
    lastName: parts.length === 3 && parts[1].length === 1 ? parts[2] : parts.slice(1).join(" ")
  };
}

function formatTodayMmDdYyyy() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const year = now.getFullYear();
  return `${month}/${day}/${year}`;
}

export function buildI9Prefill(profile: ProfilePrefill): Record<string, PdfFieldValue> {
  const { firstName, middleInitial, lastName } = splitLegalName(profile.legalName);
  const values: Record<string, PdfFieldValue> = {
    "Last Name Family Name from Section 1": lastName,
    "First Name Given Name": firstName,
    "First Name Given Name from Section 1": firstName,
    "Middle initial if any from Section 1": middleInitial,
    "Employee Middle Initial (if any)": middleInitial,
    "Today's Date mmddyyy": formatTodayMmDdYyyy()
  };

  if (profile.preferredName) {
    values["Employee Other Last Names Used (if any)"] = profile.preferredName;
  }

  return values;
}

export function isPdfFormComplete(
  config: PdfFormConfig,
  fieldValues: Record<string, PdfFieldValue>
): boolean {
  return config.completionFields.every((fieldName) => {
    const value = fieldValues[fieldName];
    if (typeof value === "boolean") return value;
    if (Array.isArray(value)) return value.length > 0;
    return Boolean(value && String(value).trim());
  });
}

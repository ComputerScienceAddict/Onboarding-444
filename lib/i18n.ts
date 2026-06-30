export type Locale = "en" | "es";

export const LOCALE_STORAGE_KEY = "newHireOnboardingLocale";

const en = {
  appTitle: "New Hire Forms",
  appDescription: "Fill employment application, W-4, I-9, and WH-151PS PDF forms in your browser.",
  eyebrowSimple: "Simple flow",
  heroText:
    "Yellow fields must be completed. Other fields are optional. You can switch language anytime.",
  requiredLegend: "Yellow = required",
  missingRequired: "Please complete all yellow required fields before continuing.",
  missingIntro: "Still missing on {form}:",
  scrolledToMissing: "Scrolled to the first missing field — fill the items below.",
  fieldLastName: "Last name",
  fieldFirstName: "First name",
  fieldAddress: "Street address",
  fieldCity: "City",
  fieldCityStateZip: "City, state, and ZIP",
  fieldState: "State",
  fieldZip: "ZIP code",
  fieldDob: "Date of birth",
  fieldSsn: "Social Security number",
  fieldEmail: "Email address",
  fieldPhone: "Phone number",
  fieldEmployeeSignature: "Employee signature",
  fieldEmployeeDate: "Today's date (employee)",
  fieldCitizenship: "Citizenship / immigration status (pick one checkbox)",
  fieldW4FilingStatus: "Filing status (pick one checkbox)",
  fieldWorkerSignature: "Worker signature / name",
  fieldDateReceived: "Date received",
  hardReset: "Hard reset — clear all drafts",
  hardResetShort: "Reset",
  hardResetDone: "Drafts cleared. Start over at step 1.",
  currentStep: "Current step",
  stepOf: "Step {current} of {total}",
  stepNameEmployment: "Employment application",
  stepNameW4: "W-4",
  stepNameI9: "I-9",
  stepNameWh151: "WH-151PS",
  stepNameSubmit: "Submit",
  step1: "Step 1",
  step2: "Step 2",
  step3: "Step 3",
  step4: "Step 4",
  step5: "Step 5",
  formEmployment: "JaniKing Employment Application",
  formW4: "Form W-4",
  formI9: "Form I-9",
  formWh151: "WH-151PS",
  submitTitle: "Submit",
  submitHint: "Download one combined PDF with all four forms after completing the yellow required fields.",
  submitting: "Submitting...",
  submitDownload: "Submit and download combined PDF",
  submitSuccess:
    "Submitted. Confirmation ID: {id}. Combined PDF downloaded ({pageCount} pages; Employment: {employmentSaved} fields; W-4: {w4Saved}; I-9: {i9Saved}; WH-151PS: {whSaved}).",
  embeddedPdfHint:
    "Fill this form directly in the viewer below. Use the download button if you prefer Adobe Reader or another PDF app.",
  employmentFormHint:
    "Complete the fields below — your answers are written onto the PDF when you download or submit.",
  downloadTemplate: "Download {title}",
  back: "Back",
  next: "Next",
  language: "Language",
  english: "English",
  spanish: "Español",
  scrollHint: "Scroll down through all pages to fill out the form.",
  downloadPreparing: "Preparing PDF...",
  downloadFilled: "Download filled {title}",
  downloadSaved: "Saved {count} fields into the PDF ({verified} verified in the file).",
  downloadBlank: "Downloaded {title} — no entries yet, so the blank template was saved.",
  downloadFailed: "Download failed.",
  loadingPdf: "Loading PDF...",
  loadPdfFailed: "Failed to load PDF: {message}",
  scrollNote: "{count} pages total — scroll down to see and fill every page. No page buttons needed.",
  preparingFields: "Preparing form fields...",
  fieldsLoadFailed: "Could not load all form fields: {message}",
  pageOf: "Page {current} of {total}"
} as const;

const es: Record<keyof typeof en, string> = {
  appTitle: "Formularios de Nuevo Empleado",
  appDescription:
    "Complete la solicitud de empleo, W-4, I-9 y WH-151PS en su navegador.",
  eyebrowSimple: "Flujo simple",
  heroText:
    "Los campos en amarillo son obligatorios. Los demás son opcionales. Puede cambiar el idioma en cualquier momento.",
  requiredLegend: "Amarillo = obligatorio",
  missingRequired: "Complete todos los campos obligatorios en amarillo antes de continuar.",
  missingIntro: "Aún falta en {form}:",
  scrolledToMissing: "Fuimos al primer campo faltante — complete los elementos abajo.",
  fieldLastName: "Apellido",
  fieldFirstName: "Nombre",
  fieldAddress: "Dirección",
  fieldCity: "Ciudad",
  fieldCityStateZip: "Ciudad, estado y código postal",
  fieldState: "Estado",
  fieldZip: "Código postal",
  fieldDob: "Fecha de nacimiento",
  fieldSsn: "Número de Seguro Social",
  fieldEmail: "Correo electrónico",
  fieldPhone: "Teléfono",
  fieldEmployeeSignature: "Firma del empleado",
  fieldEmployeeDate: "Fecha de hoy (empleado)",
  fieldCitizenship: "Ciudadanía / estatus migratorio (marque una casilla)",
  fieldW4FilingStatus: "Estado civil para retenciones (marque una casilla)",
  fieldWorkerSignature: "Firma / nombre del trabajador",
  fieldDateReceived: "Fecha recibida",
  hardReset: "Reinicio total — borrar borradores",
  hardResetShort: "Reiniciar",
  hardResetDone: "Borradores eliminados. Comience de nuevo en el paso 1.",
  currentStep: "Paso actual",
  stepOf: "Paso {current} de {total}",
  stepNameEmployment: "Solicitud de empleo",
  stepNameW4: "W-4",
  stepNameI9: "I-9",
  stepNameWh151: "WH-151PS",
  stepNameSubmit: "Enviar",
  step1: "Paso 1",
  step2: "Paso 2",
  step3: "Paso 3",
  step4: "Paso 4",
  step5: "Paso 5",
  formEmployment: "Solicitud de Empleo JaniKing",
  formW4: "Formulario W-4",
  formI9: "Formulario I-9",
  formWh151: "WH-151PS",
  submitTitle: "Enviar",
  submitHint: "Descargue un PDF combinado con los cuatro formularios después de completar los campos obligatorios en amarillo.",
  submitting: "Enviando...",
  submitDownload: "Enviar y descargar PDF combinado",
  submitSuccess:
    "Enviado. ID de confirmación: {id}. PDF combinado descargado ({pageCount} páginas; Solicitud: {employmentSaved} campos; W-4: {w4Saved}; I-9: {i9Saved}; WH-151PS: {whSaved}).",
  embeddedPdfHint:
    "Complete este formulario directamente en el visor abajo. Use el botón de descarga si prefiere Adobe Reader u otra app de PDF.",
  employmentFormHint:
    "Complete los campos abajo — sus respuestas se escriben en el PDF al descargar o enviar.",
  downloadTemplate: "Descargar {title}",
  back: "Atrás",
  next: "Siguiente",
  language: "Idioma",
  english: "English",
  spanish: "Español",
  scrollHint: "Desplácese por todas las páginas para completar el formulario.",
  downloadPreparing: "Preparando PDF...",
  downloadFilled: "Descargar {title} completado",
  downloadSaved: "Se guardaron {count} campos en el PDF ({verified} verificados en el archivo).",
  downloadBlank: "Se descargó {title} — aún no hay datos, se guardó la plantilla en blanco.",
  downloadFailed: "Error al descargar.",
  loadingPdf: "Cargando PDF...",
  loadPdfFailed: "No se pudo cargar el PDF: {message}",
  scrollNote:
    "{count} páginas en total — desplácese hacia abajo para ver y completar cada página. No necesita botones de página.",
  preparingFields: "Preparando campos del formulario...",
  fieldsLoadFailed: "No se pudieron cargar todos los campos: {message}",
  pageOf: "Página {current} de {total}"
};

export const translations = { en, es } as const;

export type MessageKey = keyof typeof en;

export function translate(
  locale: Locale,
  key: MessageKey,
  vars?: Record<string, string | number>
): string {
  let text: string = translations[locale][key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

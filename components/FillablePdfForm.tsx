"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type RefObject
} from "react";
import {
  FormStateProvider,
  PDFPage,
  type FormFieldValue,
  useFormFields,
  useFormStateContext,
  usePDFDocument
} from "react-acroform";
import type { PDFPageProxy } from "pdfjs-dist";
import "react-acroform/styles.css";
import { fillAndDownloadPdf, type PdfFieldValue } from "@/lib/fillPdf";
import { collectDomFieldValues, mergePdfFieldValues, valueFromFieldEvent } from "@/lib/pdfFieldValues";
import type { PdfFormConfig } from "@/lib/pdfForms";

type FillablePdfFormProps = {
  config: PdfFormConfig;
  values: Record<string, PdfFieldValue>;
  defaultValues?: Record<string, PdfFieldValue>;
  onChange: (values: Record<string, PdfFieldValue>) => void;
  showDownload?: boolean;
  onDownloadComplete?: (summary: { filledCount: number; verifiedCount: number }) => void;
};

export type FillablePdfFormHandle = {
  flushValues: () => Record<string, PdfFieldValue>;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function FormValuesBridge({
  valuesRef,
  fieldsRootRef,
  valuesStoreRef
}: {
  valuesRef: MutableRefObject<(() => Record<string, PdfFieldValue>) | null>;
  fieldsRootRef: RefObject<HTMLElement | null>;
  valuesStoreRef: MutableRefObject<Record<string, PdfFieldValue>>;
}) {
  const formState = useFormStateContext();

  useEffect(() => {
    valuesRef.current = () => {
      const root = fieldsRootRef.current;
      const domValues = root ? collectDomFieldValues(root) : {};
      return mergePdfFieldValues(
        mergePdfFieldValues(formState.getAllValues() as Record<string, PdfFieldValue>, valuesStoreRef.current),
        domValues
      );
    };
  }, [fieldsRootRef, formState, valuesRef, valuesStoreRef]);

  return null;
}

function DomSyncBridge({
  fieldsRootRef,
  onChange,
  valuesStoreRef
}: {
  fieldsRootRef: RefObject<HTMLElement | null>;
  onChange: (values: Record<string, PdfFieldValue>) => void;
  valuesStoreRef: MutableRefObject<Record<string, PdfFieldValue>>;
}) {
  useEffect(() => {
    const root = fieldsRootRef.current;
    if (!root) return;

    const sync = (event: Event) => {
      const rootEl = fieldsRootRef.current;
      if (!rootEl) return;

      const domValues = collectDomFieldValues(rootEl);
      const eventValue = valueFromFieldEvent(event);
      if (eventValue) {
        domValues[eventValue.name] = eventValue.value;
      }

      valuesStoreRef.current = mergePdfFieldValues(valuesStoreRef.current, domValues);
      onChange(valuesStoreRef.current);
    };

    root.addEventListener("input", sync, true);
    root.addEventListener("change", sync, true);
    root.addEventListener("blur", sync, true);

    return () => {
      root.removeEventListener("input", sync, true);
      root.removeEventListener("change", sync, true);
      root.removeEventListener("blur", sync, true);
    };
  }, [fieldsRootRef, onChange, valuesStoreRef]);

  return null;
}

function ScrollablePdfPages({
  src,
  workerSrc,
  pageCount,
  fieldsRootRef
}: {
  src: string;
  workerSrc: string;
  pageCount: number;
  fieldsRootRef: RefObject<HTMLDivElement | null>;
}) {
  const [scale, setScale] = useState(1);
  const [pages, setPages] = useState<PDFPageProxy[]>([]);

  const { document, loading, error } = usePDFDocument({ src, workerSrc });
  const { fields, loading: fieldsLoading, error: fieldsError, radioGroups } = useFormFields({ document });

  useEffect(() => {
    if (!document) {
      setPages([]);
      return;
    }

    let cancelled = false;
    Promise.all(Array.from({ length: document.numPages }, (_, index) => document.getPage(index + 1)))
      .then((loadedPages) => {
        if (!cancelled) setPages(loadedPages);
      })
      .catch((loadError) => console.error("Failed to load PDF pages:", loadError));

    return () => {
      cancelled = true;
    };
  }, [document]);

  useEffect(() => {
    const root = fieldsRootRef.current;
    if (!root || pages.length === 0) return;

    const tuneFields = () => {
      root.querySelectorAll<HTMLTextAreaElement | HTMLInputElement>(
        ".react-acroform-field textarea, .react-acroform-field input:not([type='checkbox']):not([type='radio'])"
      ).forEach((el) => {
        el.setAttribute("data-gramm", "false");
        el.setAttribute("data-gramm_editor", "false");
        el.setAttribute("data-enable-grammarly", "false");
        if (el instanceof HTMLTextAreaElement) {
          el.rows = 1;
        }
      });
    };

    tuneFields();
    const observer = new MutationObserver(tuneFields);
    observer.observe(root, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, [fieldsRootRef, pages, fields]);

  useEffect(() => {
    if (!fieldsRootRef.current || pages.length === 0) return;

    const updateScale = () => {
      const container = fieldsRootRef.current;
      if (!container) return;
      const availableWidth = container.clientWidth - 24;
      const pageWidth = pages[0].getViewport({ scale: 1 }).width;
      setScale(clamp(availableWidth / pageWidth, 0.5, 2.5));
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [fieldsRootRef, pages]);

  if (loading) {
    return <p className="pdfFormHint">Loading PDF...</p>;
  }

  if (error) {
    return <p className="pdfFormError">Failed to load PDF: {error.message}</p>;
  }

  return (
    <div ref={fieldsRootRef} className="scrollablePdfViewer react-acroform-viewer">
      <p className="pdfFormHint pdfScrollNote">
        {pageCount} pages total — scroll down to see and fill every page. No page buttons needed.
      </p>
      {fieldsLoading && <p className="pdfFormHint">Preparing form fields...</p>}
      {fieldsError && <p className="pdfFormError">Could not load all form fields: {fieldsError.message}</p>}
      {pages.map((page, index) => (
        <div key={`page-wrap-${index + 1}`} className="pdfPageWrap">
          <p className="pdfPageLabel">Page {index + 1} of {pages.length}</p>
          <PDFPage
            page={page}
            pageNumber={index + 1}
            scale={scale}
            fields={fields}
            radioGroups={radioGroups}
          />
        </div>
      ))}
    </div>
  );
}

const FillablePdfForm = forwardRef<FillablePdfFormHandle, FillablePdfFormProps>(function FillablePdfForm(
  { config, values, defaultValues, onChange, showDownload = true, onDownloadComplete },
  ref
) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [downloadNote, setDownloadNote] = useState("");
  const latestValuesRef = useRef<(() => Record<string, PdfFieldValue>) | null>(null);
  const valuesStoreRef = useRef<Record<string, PdfFieldValue>>({});
  const fieldsRootRef = useRef<HTMLDivElement>(null);
  const mergedDefaults = useMemo(
    () => ({ ...defaultValues, ...values }),
    [defaultValues, values]
  );

  useEffect(() => {
    valuesStoreRef.current = mergePdfFieldValues(valuesStoreRef.current, values);
  }, [values]);

  function readMergedValues(): Record<string, PdfFieldValue> {
    const root = fieldsRootRef.current;
    const domValues = root ? collectDomFieldValues(root) : {};
    const merged = mergePdfFieldValues(
      mergePdfFieldValues(mergePdfFieldValues(valuesStoreRef.current, values), latestValuesRef.current?.() ?? {}),
      domValues
    );
    valuesStoreRef.current = merged;
    return merged;
  }

  function handleChange(_fieldName: string, _value: FormFieldValue, allValues: Record<string, FormFieldValue>) {
    const merged = readMergedValues();
    onChange(mergePdfFieldValues(allValues as Record<string, PdfFieldValue>, merged));
  }

  useImperativeHandle(
    ref,
    () => ({
      flushValues: () => {
        const merged = readMergedValues();
        onChange(merged);
        return merged;
      }
    }),
    [onChange, values]
  );

  async function handleDownload() {
    setDownloading(true);
    setDownloadError("");
    setDownloadNote("");
    try {
      const latestValues = readMergedValues();
      onChange(latestValues);
      const result = await fillAndDownloadPdf(config.templatePath, latestValues, config.downloadFilename);
      const note =
        result.filledCount > 0
          ? `Saved ${result.filledCount} fields into the PDF (${result.verifiedCount} verified in the file).`
          : `Downloaded ${config.title} — no entries yet, so the blank template was saved.`;
      setDownloadNote(note);
      onDownloadComplete?.({ filledCount: result.filledCount, verifiedCount: result.verifiedCount });
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : "Download failed.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="pdfFormSection">
      <div className="pdfFormToolbar">
        <p className="pdfFormHint">Scroll down through all pages to fill out the form.</p>
        {showDownload && (
          <button type="button" className="ghostButton" onClick={handleDownload} disabled={downloading}>
            {downloading ? "Preparing PDF..." : `Download filled ${config.title}`}
          </button>
        )}
      </div>
      {downloadError && <p className="pdfFormError">{downloadError}</p>}
      {downloadNote && <p className="pdfFormSuccess">{downloadNote}</p>}
      <div className="pdfViewerShell">
        <FormStateProvider values={mergedDefaults} onChange={handleChange}>
          <FormValuesBridge
            valuesRef={latestValuesRef}
            fieldsRootRef={fieldsRootRef}
            valuesStoreRef={valuesStoreRef}
          />
          <DomSyncBridge fieldsRootRef={fieldsRootRef} onChange={onChange} valuesStoreRef={valuesStoreRef} />
          <ScrollablePdfPages
            src={config.templatePath}
            workerSrc="/pdf.worker.min.mjs"
            pageCount={config.pageCount}
            fieldsRootRef={fieldsRootRef}
          />
        </FormStateProvider>
      </div>
    </div>
  );
});

export default FillablePdfForm;

export async function downloadPdfForm(config: PdfFormConfig, values: Record<string, PdfFieldValue>) {
  return fillAndDownloadPdf(config.templatePath, values, config.downloadFilename);
}

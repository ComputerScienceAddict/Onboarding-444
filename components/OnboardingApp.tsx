"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FillablePdfForm, { type FillablePdfFormHandle, downloadOnboardingPacket } from "@/components/FillablePdfForm";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import type { PdfFieldValue } from "@/lib/fillPdf";
import type { MissingFieldIssue } from "@/lib/fieldLabels";
import { getHighlightKeysForIssues, getMissingFieldIssues } from "@/lib/fieldLabels";
import type { MessageKey } from "@/lib/i18n";
import {
  ONBOARDING_FORM_CONFIGS,
  SUBMIT_STEP,
  TOTAL_STEPS,
  type OnboardingFormId,
  type PdfFormConfig
} from "@/lib/pdfForms";
import { pdfFieldValuesEqual, mergePdfFieldValues } from "@/lib/pdfFieldValues";

const STORAGE_VERSION = "7";
const DRAFT_KEY = "newHireOnboardingDraft";
const PACKET_KEY = "newHireOnboardingPacket";
const VERSION_KEY = "newHireOnboardingVersion";

const STEP_LABEL_KEYS: MessageKey[] = [
  "stepNameEmployment",
  "stepNameW4",
  "stepNameI9",
  "stepNameWh151",
  "stepNameSubmit"
];

const FORM_TITLE_KEYS: Record<OnboardingFormId, MessageKey> = {
  employment: "formEmployment",
  w4: "formW4",
  i9: "formI9",
  wh151: "formWh151"
};

type FormValuesState = Record<OnboardingFormId, Record<string, PdfFieldValue>>;

const EMPTY_FORM_VALUES: FormValuesState = {
  employment: {},
  w4: {},
  i9: {},
  wh151: {}
};

function clearStoredOnboardingData() {
  window.localStorage.removeItem(DRAFT_KEY);
  window.localStorage.removeItem(PACKET_KEY);
  window.localStorage.setItem(VERSION_KEY, STORAGE_VERSION);
}

function isFillableStep(step: number): step is 0 | 1 | 2 | 3 {
  return step >= 0 && step <= 3;
}

export default function OnboardingApp() {
  return (
    <LanguageProvider>
      <OnboardingAppContent />
    </LanguageProvider>
  );
}

function OnboardingAppContent() {
  const { locale, setLocale, t } = useLanguage();
  const [step, setStep] = useState(0);
  const [formValues, setFormValues] = useState<FormValuesState>(EMPTY_FORM_VALUES);
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [missingIssues, setMissingIssues] = useState<MissingFieldIssue[]>([]);
  const [missingFormStep, setMissingFormStep] = useState<number | null>(null);
  const pendingFocusRef = useRef<{ step: number; highlightKeys: string[]; scrollTarget: string } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [formSession, setFormSession] = useState(0);
  const formContentRef = useRef<HTMLElement>(null);
  const employmentFormRef = useRef<FillablePdfFormHandle>(null);
  const w4FormRef = useRef<FillablePdfFormHandle>(null);
  const i9FormRef = useRef<FillablePdfFormHandle>(null);
  const wh151FormRef = useRef<FillablePdfFormHandle>(null);

  const updateFormValues = useCallback((formId: OnboardingFormId, values: Record<string, PdfFieldValue>) => {
    setFormValues((prev) => {
      if (pdfFieldValuesEqual(prev[formId], values)) return prev;
      return { ...prev, [formId]: values };
    });
  }, []);

  const updateEmploymentValues = useCallback(
    (values: Record<string, PdfFieldValue>) => updateFormValues("employment", values),
    [updateFormValues]
  );

  const updateW4Values = useCallback(
    (values: Record<string, PdfFieldValue>) => updateFormValues("w4", values),
    [updateFormValues]
  );
  const updateI9Values = useCallback(
    (values: Record<string, PdfFieldValue>) => updateFormValues("i9", values),
    [updateFormValues]
  );
  const updateWh151Values = useCallback(
    (values: Record<string, PdfFieldValue>) => updateFormValues("wh151", values),
    [updateFormValues]
  );

  function getFormRef(formId: OnboardingFormId) {
    if (formId === "employment") return employmentFormRef;
    if (formId === "w4") return w4FormRef;
    if (formId === "i9") return i9FormRef;
    if (formId === "wh151") return wh151FormRef;
    return null;
  }

  function getConfigForStep(formStep: number): PdfFormConfig | null {
    return ONBOARDING_FORM_CONFIGS[formStep] ?? null;
  }

  function flushStepValues(formStep: number): Record<string, PdfFieldValue> {
    const config = getConfigForStep(formStep);
    if (!config) return {};
    const ref = getFormRef(config.id);
    const flushed = ref?.current?.flushValues() ?? formValues[config.id];
    return mergePdfFieldValues(formValues[config.id], flushed);
  }

  useEffect(() => {
    const savedVersion = window.localStorage.getItem(VERSION_KEY);
    if (savedVersion !== STORAGE_VERSION) {
      clearStoredOnboardingData();
    }
  }, []);

  useEffect(() => {
    formContentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  function focusStepMissing(formStep: number, scrollTarget: string, highlightKeys: string[]) {
    const config = getConfigForStep(formStep);
    const formRef = config ? getFormRef(config.id) : null;
    formRef?.current?.focusMissingFields(highlightKeys);
  }

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending || step !== pending.step) return;

    const timer = window.setTimeout(() => {
      focusStepMissing(pending.step, pending.scrollTarget, pending.highlightKeys);
      pendingFocusRef.current = null;
    }, 150);

    return () => window.clearTimeout(timer);
  }, [step]);

  useEffect(() => {
    window.localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ formValues, step, savedAt: new Date().toISOString() })
    );
  }, [formValues, step]);

  function clearMissingMarks() {
    employmentFormRef.current?.clearMissingMarks();
    w4FormRef.current?.clearMissingMarks();
    i9FormRef.current?.clearMissingMarks();
    wh151FormRef.current?.clearMissingMarks();
  }

  function hardReset() {
    clearStoredOnboardingData();
    setFormValues(EMPTY_FORM_VALUES);
    setStep(0);
    setSubmitting(false);
    setMessage(t("hardResetDone"));
    setMessageIsError(false);
    setMissingIssues([]);
    setMissingFormStep(null);
    clearMissingMarks();
    setFormSession((current) => current + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showMissingFields(formStep: number, issues: MissingFieldIssue[]) {
    const highlightKeys = getHighlightKeysForIssues(issues);
    const scrollTarget = issues[0]?.scrollTarget ?? highlightKeys[0];

    setMissingFormStep(formStep);
    setMissingIssues(issues);
    setMessage(t("scrolledToMissing"));
    setMessageIsError(true);

    if (step !== formStep) {
      pendingFocusRef.current = { step: formStep, highlightKeys, scrollTarget };
      setStep(formStep);
      return;
    }

    window.setTimeout(() => {
      if (scrollTarget) {
        focusStepMissing(formStep, scrollTarget, highlightKeys);
      }
    }, 50);
  }

  function jumpToMissingField(formStep: number, issue: MissingFieldIssue) {
    const highlightKeys = getHighlightKeysForIssues([issue]);
    if (step !== formStep) {
      pendingFocusRef.current = {
        step: formStep,
        highlightKeys,
        scrollTarget: issue.scrollTarget
      };
      setStep(formStep);
      return;
    }

    focusStepMissing(formStep, issue.scrollTarget, highlightKeys);
  }

  function validateCurrentStep(): boolean {
    if (step >= SUBMIT_STEP) return true;

    const config = ONBOARDING_FORM_CONFIGS[step];
    const values = flushStepValues(step);
    const issues = getMissingFieldIssues(config.requiredRules, values);
    if (issues.length > 0) {
      setFormValues((prev) => ({ ...prev, [config.id]: values }));
      showMissingFields(step, issues);
      return false;
    }

    setFormValues((prev) => ({ ...prev, [config.id]: values }));
    return true;
  }

  function nextStep() {
    if (!validateCurrentStep()) return;

    setMessage("");
    setMessageIsError(false);
    setMissingIssues([]);
    setMissingFormStep(null);
    clearMissingMarks();
    setStep((current) => Math.min(current + 1, SUBMIT_STEP));
  }

  function prevStep() {
    if (isFillableStep(step)) {
      flushStepValues(step);
    } else if (step === SUBMIT_STEP) {
      for (let formStep = 0; formStep <= 3; formStep += 1) {
        flushStepValues(formStep);
      }
    }

    setMessage("");
    setMessageIsError(false);
    setMissingIssues([]);
    setMissingFormStep(null);
    setStep((current) => Math.max(current - 1, 0));
  }

  async function submitAndDownload() {
    const flushedEmployment = flushStepValues(0);
    const flushedW4 = flushStepValues(1);
    const flushedI9 = flushStepValues(2);
    const flushedWh151 = flushStepValues(3);

    const flushedByStep = [
      { formStep: 0, values: flushedEmployment, id: "employment" as const },
      { formStep: 1, values: flushedW4, id: "w4" as const },
      { formStep: 2, values: flushedI9, id: "i9" as const },
      { formStep: 3, values: flushedWh151, id: "wh151" as const }
    ];

    for (const entry of flushedByStep) {
      const config = ONBOARDING_FORM_CONFIGS[entry.formStep];
      const issues = getMissingFieldIssues(config.requiredRules, entry.values);
      if (issues.length > 0) {
        setFormValues((prev) => ({ ...prev, [entry.id]: entry.values }));
        showMissingFields(entry.formStep, issues);
        return;
      }
    }

    setFormValues((prev) => ({
      ...prev,
      employment: flushedEmployment,
      w4: flushedW4,
      i9: flushedI9,
      wh151: flushedWh151
    }));

    setSubmitting(true);
    setMessage("");
    setMessageIsError(false);
    setMissingIssues([]);
    setMissingFormStep(null);

    try {
      const packetId = `NH-${Date.now().toString().slice(-6)}`;
      const packetResult = await downloadOnboardingPacket([
        { config: ONBOARDING_FORM_CONFIGS[0], values: flushedEmployment },
        { config: ONBOARDING_FORM_CONFIGS[1], values: flushedW4 },
        { config: ONBOARDING_FORM_CONFIGS[2], values: flushedI9 },
        { config: ONBOARDING_FORM_CONFIGS[3], values: flushedWh151 }
      ]);
      const [employmentResult, w4Result, i9Result, wh151Result] = packetResult.formResults;

      window.localStorage.setItem(
        PACKET_KEY,
        JSON.stringify(
          {
            packetId,
            submittedAt: new Date().toISOString(),
            employmentValues: flushedEmployment,
            w4Values: flushedW4,
            i9Values: flushedI9,
            wh151Values: flushedWh151
          },
          null,
          2
        )
      );

      setMessage(
        t("submitSuccess", {
          id: packetId,
          pageCount: packetResult.pageCount,
          employmentSaved: employmentResult.filledCount,
          w4Saved: w4Result.filledCount,
          i9Saved: i9Result.filledCount,
          whSaved: wh151Result.filledCount
        })
      );
      setMessageIsError(false);
      setMissingIssues([]);
      setMissingFormStep(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t("downloadFailed"));
      setMessageIsError(true);
    } finally {
      setSubmitting(false);
    }
  }

  const stepLabel = t(STEP_LABEL_KEYS[step] ?? "stepNameSubmit");
  const missingConfig = missingFormStep !== null ? getConfigForStep(missingFormStep) : null;
  const missingFormTitle = missingConfig ? t(FORM_TITLE_KEYS[missingConfig.id]) : "";

  return (
    <div className="siteLayout">
      <header className="siteHeader">
        <p className="siteTitle">Barak Group LLC — New Hire Forms</p>
        <div className="siteHeaderActions">
          <button
            type="button"
            className={`textButton${locale === "en" ? " textButtonActive" : ""}`}
            onClick={() => setLocale("en")}
            aria-pressed={locale === "en"}
          >
            EN
          </button>
          <span className="headerDivider">|</span>
          <button
            type="button"
            className={`textButton${locale === "es" ? " textButtonActive" : ""}`}
            onClick={() => setLocale("es")}
            aria-pressed={locale === "es"}
          >
            ES
          </button>
          <span className="headerDivider">|</span>
          <button type="button" className="textButton" onClick={hardReset}>
            {t("hardResetShort")}
          </button>
        </div>
      </header>

      <main className="siteMain" ref={formContentRef}>
        <p className="stepLine">
          {t("stepOf", { current: step + 1, total: TOTAL_STEPS })} · {stepLabel}
        </p>

        {message && (
          <div className={messageIsError ? "notice noticeError" : "notice noticeOk"} role="status">
            <p>{message}</p>
            {messageIsError && missingIssues.length > 0 && (
              <>
                <p className="noticeSub">{t("missingIntro", { form: missingFormTitle })}</p>
                <ul className="missingFieldsList">
                  {missingIssues.map((issue) => (
                    <li key={issue.fieldKey}>
                      <button
                        type="button"
                        className="missingFieldLink"
                        onClick={() => jumpToMissingField(missingFormStep ?? 0, issue)}
                      >
                        {t(issue.labelKey)}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}

        <section className="formSection" style={{ display: step === 0 ? "block" : "none" }} aria-hidden={step !== 0}>
          <h2 className="formHeading">{t("formEmployment")}</h2>
          <FillablePdfForm
            key={`employment-${formSession}`}
            ref={employmentFormRef}
            config={ONBOARDING_FORM_CONFIGS[0]}
            values={formValues.employment}
            onChange={updateEmploymentValues}
            active={step === 0}
          />
        </section>

        <section className="formSection" style={{ display: step === 1 ? "block" : "none" }} aria-hidden={step !== 1}>
          <h2 className="formHeading">{t("formW4")}</h2>
          <FillablePdfForm
            key={`w4-${formSession}`}
            ref={w4FormRef}
            config={ONBOARDING_FORM_CONFIGS[1]}
            values={formValues.w4}
            onChange={updateW4Values}
            active={step === 1}
          />
        </section>

        <section className="formSection" style={{ display: step === 2 ? "block" : "none" }} aria-hidden={step !== 2}>
          <h2 className="formHeading">{t("formI9")}</h2>
          <FillablePdfForm
            key={`i9-${formSession}`}
            ref={i9FormRef}
            config={ONBOARDING_FORM_CONFIGS[2]}
            values={formValues.i9}
            onChange={updateI9Values}
            active={step === 2}
          />
        </section>

        <section className="formSection" style={{ display: step === 3 ? "block" : "none" }} aria-hidden={step !== 3}>
          <h2 className="formHeading">{t("formWh151")}</h2>
          <FillablePdfForm
            key={`wh151-${formSession}`}
            ref={wh151FormRef}
            config={ONBOARDING_FORM_CONFIGS[3]}
            values={formValues.wh151}
            onChange={updateWh151Values}
            active={step === 3}
          />
        </section>

        {step === SUBMIT_STEP && (
          <section className="formSection">
            <h2 className="formHeading">{t("submitTitle")}</h2>
            <p className="plainText">{t("submitHint")}</p>
            <button type="button" className="primaryButton" onClick={submitAndDownload} disabled={submitting}>
              {submitting ? t("submitting") : t("submitDownload")}
            </button>
          </section>
        )}

        <div className="actionRow">
          {step > 0 && (
            <button type="button" className="secondaryButton" onClick={prevStep}>
              {t("back")}
            </button>
          )}
          {step < SUBMIT_STEP && (
            <button type="button" className="primaryButton" onClick={nextStep}>
              {t("next")}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

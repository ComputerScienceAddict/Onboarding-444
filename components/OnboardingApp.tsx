"use client";

import { useEffect, useRef, useState } from "react";
import FillablePdfForm, { type FillablePdfFormHandle, downloadPdfForm } from "@/components/FillablePdfForm";
import type { PdfFieldValue } from "@/lib/fillPdf";
import { i9FormConfig, wh151FormConfig } from "@/lib/pdfForms";

const STORAGE_VERSION = "3";
const DRAFT_KEY = "newHireOnboardingDraft";
const PACKET_KEY = "newHireOnboardingPacket";
const VERSION_KEY = "newHireOnboardingVersion";

function clearStoredOnboardingData() {
  window.localStorage.removeItem(DRAFT_KEY);
  window.localStorage.removeItem(PACKET_KEY);
  window.localStorage.setItem(VERSION_KEY, STORAGE_VERSION);
}

export default function OnboardingApp() {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [i9Values, setI9Values] = useState<Record<string, PdfFieldValue>>({});
  const [wh151Values, setWh151Values] = useState<Record<string, PdfFieldValue>>({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formSession, setFormSession] = useState(0);
  const formContentRef = useRef<HTMLElement>(null);
  const i9FormRef = useRef<FillablePdfFormHandle>(null);
  const wh151FormRef = useRef<FillablePdfFormHandle>(null);

  useEffect(() => {
    const savedVersion = window.localStorage.getItem(VERSION_KEY);
    if (savedVersion !== STORAGE_VERSION) {
      clearStoredOnboardingData();
    }
  }, []);

  useEffect(() => {
    formContentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  useEffect(() => {
    window.localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ i9Values, wh151Values, step, savedAt: new Date().toISOString() })
    );
  }, [i9Values, wh151Values, step]);

  function hardReset() {
    clearStoredOnboardingData();
    setI9Values({});
    setWh151Values({});
    setStep(0);
    setSubmitting(false);
    setMessage("Hard reset complete. All saved drafts cleared — start fresh on Step 1.");
    setFormSession((current) => current + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateI9Values(values: Record<string, PdfFieldValue>) {
    setI9Values(values);
  }

  function updateWh151Values(values: Record<string, PdfFieldValue>) {
    setWh151Values(values);
  }

  function nextStep() {
    if (step === 0) {
      i9FormRef.current?.flushValues();
    } else if (step === 1) {
      wh151FormRef.current?.flushValues();
    }
    setMessage("");
    setStep((current) => (current < 2 ? ((current + 1) as 0 | 1 | 2) : current));
  }

  function prevStep() {
    if (step === 1) {
      wh151FormRef.current?.flushValues();
    } else if (step === 2) {
      i9FormRef.current?.flushValues();
      wh151FormRef.current?.flushValues();
    }
    setMessage("");
    setStep((current) => (current > 0 ? ((current - 1) as 0 | 1 | 2) : current));
  }

  async function submitAndDownload() {
    const flushedI9 = i9FormRef.current?.flushValues() ?? i9Values;
    const flushedWh151 = wh151FormRef.current?.flushValues() ?? wh151Values;

    setSubmitting(true);
    setMessage("");
    try {
      const packetId = `NH-${Date.now().toString().slice(-6)}`;
      window.localStorage.setItem(
        PACKET_KEY,
        JSON.stringify(
          {
            packetId,
            submittedAt: new Date().toISOString(),
            i9Values: flushedI9,
            wh151Values: flushedWh151
          },
          null,
          2
        )
      );

      const i9Result = await downloadPdfForm(i9FormConfig, flushedI9);
      const wh151Result = await downloadPdfForm(wh151FormConfig, flushedWh151);

      setMessage(
        `Submitted. Confirmation ID: ${packetId}. Both PDFs downloaded (I-9: ${i9Result.filledCount} fields saved, ${i9Result.verifiedCount} verified; WH-151PS: ${wh151Result.filledCount} fields saved, ${wh151Result.verifiedCount} verified).`
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="pageShell">
      <section className="heroCard">
        <div>
          <p className="eyebrow">Simple flow</p>
          <h1>New Hire Forms</h1>
          <p className="heroText">
            Fill in whatever you need on each form — you can go to the next step anytime. Nothing is required to move forward.
          </p>
          <button type="button" className="ghostButton" onClick={hardReset} style={{ marginTop: 12 }}>
            Hard reset — clear all drafts
          </button>
        </div>
        <div className="progressCard" aria-label="Current step">
          <span>Step {step + 1} of 3</span>
          <div className="progressTrack">
            <div className="progressFill" style={{ width: `${((step + 1) / 3) * 100}%` }} />
          </div>
          <p>{step === 0 ? "I-9" : step === 1 ? "WH-151PS" : "Submit"}</p>
        </div>
      </section>

      {message && (
        <section className="successBanner" role="status">
          {message}
        </section>
      )}

      <section className="formCard" ref={formContentRef} style={{ marginTop: 24 }}>
        <section className="formSection" style={{ display: step === 0 ? "block" : "none" }} aria-hidden={step !== 0}>
          <div className="sectionHeader">
            <p className="eyebrow">Step 1</p>
            <h2>Form I-9</h2>
          </div>
          <FillablePdfForm
            key={`i9-${formSession}`}
            ref={i9FormRef}
            config={i9FormConfig}
            values={i9Values}
            onChange={updateI9Values}
          />
        </section>

        <section className="formSection" style={{ display: step === 1 ? "block" : "none" }} aria-hidden={step !== 1}>
          <div className="sectionHeader">
            <p className="eyebrow">Step 2</p>
            <h2>WH-151PS</h2>
          </div>
          <FillablePdfForm
            key={`wh151-${formSession}`}
            ref={wh151FormRef}
            config={wh151FormConfig}
            values={wh151Values}
            onChange={updateWh151Values}
          />
        </section>

        {step === 2 && (
          <section className="formSection">
            <div className="sectionHeader">
              <p className="eyebrow">Step 3</p>
              <h2>Submit</h2>
            </div>
            <p className="heroText" style={{ marginBottom: 16 }}>
              Download both PDFs with whatever you&apos;ve entered so far. Empty fields are fine.
            </p>
            <button type="button" className="primaryButton" onClick={submitAndDownload} disabled={submitting}>
              {submitting ? "Submitting..." : "Submit and download PDFs"}
            </button>
          </section>
        )}

        <div className="actionRow">
          {step > 0 && (
            <button type="button" className="ghostButton" onClick={prevStep}>
              Back
            </button>
          )}
          {step < 2 && (
            <button type="button" className="primaryButton" onClick={nextStep}>
              Next
            </button>
          )}
        </div>
      </section>
    </main>
  );
}

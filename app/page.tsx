"use client"

import { useEffect, useMemo, useState } from "react"

type Decision =
  | {
      decision: "APPROVE" | "PEND" | "DECLINE"
      risk_score: number
      explanation: string
      followups: string[]
    }
  | null

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div
    style={{
      border: "1px solid rgba(148,163,184,0.45)",
      borderRadius: 12,
      padding: 16,
      background:
        "radial-gradient(circle at top left, rgba(30,64,175,0.24), transparent 55%), rgba(15,23,42,0.96)",
      boxShadow: "0 18px 45px rgba(0,0,0,0.65)"
    }}
  >
    <div style={{ fontSize: 11, letterSpacing: 0.14, opacity: 0.76, textTransform: "uppercase" }}>
      {title}
    </div>
    <div style={{ marginTop: 10 }}>{children}</div>
  </div>
)

const Pill = ({ children }: { children: React.ReactNode }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "6px 10px",
      borderRadius: 999,
      fontSize: 12,
      border: "1px solid rgba(148,163,184,0.55)",
      background: "linear-gradient(135deg, rgba(15,23,42,0.9), rgba(30,64,175,0.45))"
    }}
  >
    {children}
  </span>
)

export default function Home() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<Decision>(null)
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState<0 | 1 | 2>(0)
  const [streamMessages, setStreamMessages] = useState<string[]>([])

  const [applicant, setApplicant] = useState({
    age: 55,
    state: "NY",
    tobacco: true,
    bmi: 38,
    conditions: ["hypertension", "diabetes"],
    medications: ["insulin"]
  })

  const applicantJson = useMemo(() => JSON.stringify(applicant, null, 2), [applicant])

  const decisionColor = (d: "APPROVE" | "PEND" | "DECLINE" | undefined) => {
    if (d === "APPROVE") return "rgba(74,222,128,0.96)" // emerald
    if (d === "PEND") return "rgba(250,204,21,0.96)" // amber
    if (d === "DECLINE") return "rgba(248,113,113,0.96)" // red
    return "rgba(226,232,240,0.96)"
  }

  const streamPhases = useMemo(
    () => [
      "Initializing Mercury session…",
      "Sending application payload…",
      "Running eligibility_check tool…",
      "Running risk_scoring tool…",
      "Running medication_check tool…",
      "Synthesizing structured decision JSON…"
    ],
    []
  )

  useEffect(() => {
    if (!loading || step !== 1) {
      setStreamMessages([])
      return
    }

    setStreamMessages([])
    let index = 0

    const id = setInterval(() => {
      setStreamMessages((prev) => {
        if (index >= streamPhases.length) return prev
        const next = [...prev, streamPhases[index]]
        index += 1
        return next
      })

      if (index >= streamPhases.length) {
        clearInterval(id)
      }
    }, 600)

    return () => clearInterval(id)
  }, [loading, step, streamPhases])

  const run = async () => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch("/api/underwrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(applicant)
      })

      if (!res.ok) {
        const txt = await res.text()
        throw new Error(txt)
      }

      const data = await res.json()
      setResult(data)
      setStep(2)
    } catch (e) {
      const err = e as Error
      setError(err.message ?? "Unknown error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        color: "rgba(241,245,249,0.94)",
        background:
          "radial-gradient(1200px 700px at 15% 0%, rgba(37,99,235,0.28), transparent 60%), radial-gradient(900px 600px at 85% 0%, rgba(236,72,153,0.24), transparent 55%), #020617",
        fontFamily:
          'Menlo, SFMono-Regular, ui-monospace, SF Pro Text, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
      }}
    >
      {/* Top bar */}
      <div
        style={{
          position: "sticky",
          top: 0,
          background: "linear-gradient(to bottom, rgba(2,6,23,0.97), rgba(2,6,23,0.9))",
          borderBottom: "1px solid rgba(30,64,175,0.6)",
          backdropFilter: "blur(18px)",
          zIndex: 20
        }}
      >
        <div
          style={{
            maxWidth: 1120,
            margin: "0 auto",
            padding: "18px 18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontSize: 13, opacity: 0.9, letterSpacing: 0.4 }}>
              Underwriting AI Agent
            </div>
            <div style={{ fontSize: 11, opacity: 0.6 }}>
              Mercury dLLM · Tool-using · Structured decision output
            </div>
          </div>

          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <Pill>
              <span style={{ opacity: 0.75 }}>Model</span>
              <span style={{ opacity: 0.98, fontWeight: 600 }}>mercury-2</span>
            </Pill>
          </div>
        </div>

        {/* Stepper */}
        <div
          style={{
            maxWidth: 1120,
            margin: "0 auto",
            padding: "0 18px 12px 18px",
            display: "flex",
            gap: 16,
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: 0.16
          }}
        >
          {[
            { id: 0, label: "Application" },
            { id: 1, label: "Underwriting AI" },
            { id: 2, label: "Decision" }
          ].map((s) => (
            <div
              key={s.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                opacity: step === s.id ? 0.95 : 0.55
              }}
            >
              <span
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,0.28)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 10,
                  background:
                    step === s.id ? "linear-gradient(135deg, #4f46e5, #ec4899)" : "rgba(15,23,42,0.9)",
                  color: step === s.id ? "rgba(248,250,252,0.98)" : "rgba(148,163,184,0.9)",
                  boxShadow: step === s.id ? "0 0 0 1px rgba(15,23,42,0.9)" : "none"
                }}
              >
                {s.id + 1}
              </span>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main */}
      <div style={{ maxWidth: 1120, margin: "0 auto", padding: 18 }}>
        {/* Step 0: Application */}
        {step === 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card title="Application">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
                <Field
                  label="Age"
                  value={String(applicant.age)}
                  onChange={(v) => setApplicant((a) => ({ ...a, age: Number(v || 0) }))}
                />
                <Field
                  label="State"
                  value={applicant.state}
                  onChange={(v) => setApplicant((a) => ({ ...a, state: v.toUpperCase().slice(0, 2) }))}
                />
                <Field
                  label="BMI"
                  value={String(applicant.bmi)}
                  onChange={(v) => setApplicant((a) => ({ ...a, bmi: Number(v || 0) }))}
                />
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                <Toggle
                  label="Tobacco"
                  on={applicant.tobacco}
                  setOn={(on) => setApplicant((a) => ({ ...a, tobacco: on }))}
                />
              </div>

              <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <ListEditor
                  label="Conditions"
                  items={applicant.conditions}
                  setItems={(items) => setApplicant((a) => ({ ...a, conditions: items }))}
                  placeholder="e.g., hypertension"
                />
                <ListEditor
                  label="Medications"
                  items={applicant.medications}
                  setItems={(items) => setApplicant((a) => ({ ...a, medications: items }))}
                  placeholder="e.g., insulin"
                />
              </div>
            </Card>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 4
              }}
            >
              <div style={{ fontSize: 11, opacity: 0.6 }}>
                Step 1 of 3 · Capture applicant information.
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.18)",
                  background: "#000000",
                  color: "rgba(255,255,255,0.92)",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: 0.4
                }}
              >
                Continue to Underwriting AI
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Underwriting AI */}
        {step === 1 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 0.9fr)",
              gap: 16
            }}
          >
            <Card title="Application Summary">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, fontSize: 12 }}>
                <div>
                  <div style={{ opacity: 0.6 }}>Age</div>
                  <div>{applicant.age}</div>
                </div>
                <div>
                  <div style={{ opacity: 0.6 }}>State</div>
                  <div>{applicant.state}</div>
                </div>
                <div>
                  <div style={{ opacity: 0.6 }}>BMI</div>
                  <div>{applicant.bmi}</div>
                </div>
                <div>
                  <div style={{ opacity: 0.6 }}>Tobacco</div>
                  <div>{applicant.tobacco ? "Yes" : "No"}</div>
                </div>
              </div>

              <div style={{ marginTop: 14, fontSize: 12 }}>
                <div style={{ opacity: 0.6, marginBottom: 4 }}>Conditions</div>
                <div>
                  {applicant.conditions.length ? applicant.conditions.join(", ") : <span style={{ opacity: 0.5 }}>None</span>}
                </div>
              </div>

              <div style={{ marginTop: 10, fontSize: 12 }}>
                <div style={{ opacity: 0.6, marginBottom: 4 }}>Medications</div>
                <div>
                  {applicant.medications.length ? applicant.medications.join(", ") : <span style={{ opacity: 0.5 }}>None</span>}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(0)}
                style={{
                  marginTop: 18,
                  padding: "6px 10px",
                  borderRadius: 6,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "#000000",
                  color: "rgba(255,255,255,0.9)",
                  cursor: "pointer",
                  fontSize: 11
                }}
              >
                Edit application
              </button>
            </Card>

            <Card title="Underwriting AI">
              <div style={{ fontSize: 12, opacity: 0.8, lineHeight: 1.5 }}>
                The AI will call internal tools for eligibility, risk scoring, and medication review, then emit a single
                structured decision object.
              </div>

              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4 }}>Request payload</div>
                <pre
                  style={{
                    margin: 0,
                    padding: 12,
                    borderRadius: 8,
                    border: "1px solid rgba(255,255,255,0.1)",
                    background: "#000000",
                    overflowX: "auto",
                    fontSize: 11,
                    maxHeight: 220,
                    overflowY: "auto",
                    color: "rgba(255,255,255,0.85)"
                  }}
                >
                  {applicantJson}
                </pre>
              </div>

              {streamMessages.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4 }}>Underwriting trace</div>
                  <div
                    style={{
                      borderRadius: 8,
                      border: "1px solid rgba(56,189,248,0.55)",
                      background:
                        "radial-gradient(circle at top left, rgba(56,189,248,0.15), transparent 55%), rgba(15,23,42,0.95)",
                      padding: 10,
                      fontSize: 11,
                      lineHeight: 1.5,
                      maxHeight: 200,
                      overflowY: "auto"
                    }}
                  >
                    {streamMessages.map((m, i) => (
                      <div
                        key={`${m}-${i}`}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          opacity: i === streamMessages.length - 1 && loading ? 1 : 0.8
                        }}
                      >
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: 999,
                            background:
                              i === streamMessages.length - 1 && loading
                                ? "rgba(56,189,248,0.95)"
                                : "rgba(148,163,184,0.8)",
                            boxShadow:
                              i === streamMessages.length - 1 && loading
                                ? "0 0 0 4px rgba(56,189,248,0.22)"
                                : "none",
                            flexShrink: 0
                          }}
                        />
                        <span>{m}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div
                  style={{
                    marginTop: 12,
                    border: "1px solid rgba(255,255,255,0.18)",
                    background: "#050505",
                    borderRadius: 8,
                    padding: 12,
                    color: "rgba(255,255,255,0.9)",
                    fontSize: 11,
                    whiteSpace: "pre-wrap"
                  }}
                >
                  {error}
                </div>
              )}

              <div
                style={{
                  marginTop: 16,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12
                }}
              >
                <div style={{ fontSize: 11, opacity: 0.65 }}>
                  Step 2 of 3 · Invoke Mercury to underwrite this application.
                </div>
                <button
                  type="button"
                  onClick={run}
                  disabled={loading}
                  style={{
                    padding: "8px 14px",
                    borderRadius: 8,
                    border: "1px solid rgba(255,255,255,0.18)",
                    background: loading ? "#050505" : "#000000",
                    color: "rgba(255,255,255,0.92)",
                    cursor: loading ? "not-allowed" : "pointer",
                    fontWeight: 600,
                    letterSpacing: 0.4,
                    fontSize: 12
                  }}
                >
                  {loading ? "Running underwriting…" : "Run underwriting"}
                </button>
              </div>
            </Card>
          </div>
        )}

        {/* Step 2: Decision */}
        {step === 2 && result && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card title="Underwriting Decision">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginBottom: 12
                }}
              >
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    letterSpacing: 0.3,
                    color: decisionColor(result.decision)
                  }}
                >
                  {result.decision}
                </div>
                <Pill>
                  <span style={{ opacity: 0.7 }}>Risk</span>
                  <span style={{ fontWeight: 700 }}>{result.risk_score}</span>
                </Pill>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 1fr)",
                  gap: 14,
                  alignItems: "flex-start"
                }}
              >
                <div
                  style={{
                    border: "1px solid rgba(255,255,255,0.12)",
                    background: "#050505",
                    borderRadius: 8,
                    padding: 14,
                    fontSize: 13,
                    lineHeight: 1.55,
                    opacity: 0.9
                  }}
                >
                  {result.explanation}
                </div>

                <div>
                  <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>Follow-ups</div>
                  {result.followups?.length ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {result.followups.map((f, i) => (
                        <div
                          key={i}
                          style={{
                            padding: "10px 12px",
                            borderRadius: 8,
                            border: "1px solid rgba(255,255,255,0.1)",
                            background: "#050505",
                            fontSize: 12,
                            opacity: 0.92
                          }}
                        >
                          {f}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ opacity: 0.6, fontSize: 12 }}>None</div>
                  )}
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>Raw JSON</div>
                <pre
                  style={{
                    margin: 0,
                    padding: 14,
                    borderRadius: 8,
                    border: "1px solid rgba(255,255,255,0.1)",
                    background: "#000000",
                    overflowX: "auto",
                    maxHeight: 260,
                    overflowY: "auto",
                    fontSize: 11,
                    lineHeight: 1.45,
                    color: "rgba(255,255,255,0.85)"
                  }}
                >
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>

              <div
                style={{
                  marginTop: 18,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  fontSize: 11
                }}
              >
                <div style={{ opacity: 0.65 }}>Step 3 of 3 · Review outcome and next actions.</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 6,
                      border: "1px solid rgba(255,255,255,0.16)",
                      background: "#000000",
                      color: "rgba(255,255,255,0.9)",
                      cursor: "pointer"
                    }}
                  >
                    Back to AI step
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResult(null)
                      setError(null)
                      setStep(0)
                    }}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 6,
                      border: "1px solid rgba(255,255,255,0.18)",
                      background: "#000000",
                      color: "rgba(255,255,255,0.95)",
                      cursor: "pointer",
                      fontWeight: 600
                    }}
                  >
                    Start new application
                  </button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}

/** UI primitives (no libraries) */
function Field({
  label,
  value,
  onChange
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ fontSize: 11, opacity: 0.7 }}>{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          height: 38,
          borderRadius: 12,
          border: "1px solid rgba(255,255,255,0.18)",
          background: "#000000",
          color: "rgba(255,255,255,0.92)",
          padding: "0 12px",
          outline: "none"
        }}
      />
    </label>
  )
}

function Toggle({
  label,
  on,
  setOn
}: {
  label: string
  on: boolean
  setOn: (v: boolean) => void
}) {
  return (
    <button
      type="button"
      onClick={() => setOn(!on)}
      style={{
        padding: "8px 10px",
        borderRadius: 999,
        border: "1px solid rgba(255,255,255,0.18)",
        background: "#000000",
        color: "rgba(255,255,255,0.92)",
        cursor: "pointer",
        fontSize: 12,
        display: "inline-flex",
        alignItems: "center",
        gap: 10
      }}
    >
      <span style={{ opacity: 0.85 }}>{label}</span>
      <span
        style={{
          width: 34,
          height: 18,
          borderRadius: 999,
          border: "1px solid rgba(255,255,255,0.18)",
          background: "#050505",
          position: "relative",
          display: "inline-block"
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 2,
            left: on ? 18 : 2,
            width: 14,
            height: 14,
            borderRadius: 999,
            background: on ? "rgba(120,255,170,0.95)" : "rgba(255,255,255,0.60)",
            transition: "left 120ms ease"
          }}
        />
      </span>
    </button>
  )
}

function ListEditor({
  label,
  items,
  setItems,
  placeholder
}: {
  label: string
  items: string[]
  setItems: (items: string[]) => void
  placeholder: string
}) {
  const [draft, setDraft] = useState("")

  const add = () => {
    const v = draft.trim()
    if (!v) return
    setItems([...items, v])
    setDraft("")
  }

  const remove = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx))
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ fontSize: 12, opacity: 0.7 }}>{label}</div>

      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          style={{
            flex: 1,
            height: 38,
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.18)",
            background: "#000000",
            color: "rgba(255,255,255,0.92)",
            padding: "0 12px",
            outline: "none"
          }}
        />
        <button
          type="button"
          onClick={add}
          style={{
            height: 38,
            padding: "0 12px",
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.18)",
            background: "#000000",
            color: "rgba(255,255,255,0.92)",
            cursor: "pointer",
            fontWeight: 650
          }}
        >
          Add
        </button>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {items.length === 0 && <div style={{ opacity: 0.5, fontSize: 12 }}>None</div>}
        {items.map((it, idx) => (
          <span
            key={`${it}-${idx}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 10px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.18)",
              background: "#050505",
              fontSize: 12,
              opacity: 0.95
            }}
          >
            {it}
            <button
              type="button"
              onClick={() => remove(idx)}
              style={{
                border: "none",
                background: "transparent",
                color: "rgba(255,255,255,0.6)",
                cursor: "pointer",
                fontSize: 14,
                lineHeight: 1
              }}
              aria-label="Remove"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  )
}
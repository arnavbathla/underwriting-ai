export const decisionSchema = {
    name: "GuardianUnderwritingDecision",
    strict: true,
    schema: {
      type: "object",
      properties: {
        decision: { type: "string", enum: ["APPROVE", "PEND", "DECLINE"] },
        risk_score: { type: "number", minimum: 0, maximum: 100 },
        explanation: { type: "string" },
        followups: { type: "array", items: { type: "string" } }
      },
      required: ["decision", "risk_score", "explanation", "followups"]
    }
  } as const
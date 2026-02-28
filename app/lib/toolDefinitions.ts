export const toolDefinitions = [
    {
      type: "function",
      function: {
        name: "eligibility_check",
        description: "Check applicant eligibility for Guardian-style individual health plan.",
        parameters: {
          type: "object",
          properties: {
            applicant: { type: "object" }
          },
          required: ["applicant"]
        }
      }
    },
    {
      type: "function",
      function: {
        name: "risk_scoring",
        description: "Calculate an underwriting risk score (0-100).",
        parameters: {
          type: "object",
          properties: {
            applicant: { type: "object" }
          },
          required: ["applicant"]
        }
      }
    },
    {
      type: "function",
      function: {
        name: "medication_check",
        description: "Check applicant medications for high-risk items that require manual review.",
        parameters: {
          type: "object",
          properties: {
            applicant: { type: "object" }
          },
          required: ["applicant"]
        }
      }
    }
  ] as const
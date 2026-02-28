export type Applicant = {
    age: number
    state: string
    tobacco: boolean
    bmi: number
    conditions: string[]
    medications: string[]
    effective_date?: string
    plan_id?: string
  }
  
  // Tool 1: Eligibility check (simple demo logic)
  export async function eligibility_check(applicant: Applicant) {
    if (applicant.age < 18 || applicant.age > 64) {
      return { eligible: false, reason: "Age outside Guardian individual market range (18-64)" }
    }
  
    // demo: supported states
    if (["NY", "CA", "TX", "FL"].includes(applicant.state)) {
      return { eligible: true, reason: "Meets eligibility constraints" }
    }
  
    return { eligible: false, reason: "State not supported for this plan in MVP rules" }
  }
  
  // Tool 2: Risk scoring (simple heuristic)
  export async function risk_scoring(applicant: Applicant) {
    let score = 0
    if (applicant.age > 50) score += 20
    if (applicant.tobacco) score += 25
    if (applicant.bmi > 35) score += 20
    if (applicant.conditions.length >= 2) score += 15
    return { risk_score: Math.min(score, 100) }
  }
  
  // Tool 3: Medication check
  export async function medication_check(applicant: Applicant) {
    const highRiskMeds = ["insulin", "chemotherapy", "dialysis"]
    const flagged = applicant.medications
      .map(m => m.toLowerCase().trim())
      .filter(m => highRiskMeds.includes(m))
    return { flagged_medications: flagged }
  }
  
  // Tool dispatcher
  export async function runTool(name: string, args: any) {
    switch (name) {
      case "eligibility_check":
        return eligibility_check(args.applicant)
      case "risk_scoring":
        return risk_scoring(args.applicant)
      case "medication_check":
        return medication_check(args.applicant)
      default:
        throw new Error(`Unknown tool: ${name}`)
    }
  }
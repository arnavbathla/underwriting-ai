import { NextRequest } from "next/server"
import { toolDefinitions } from "@/lib/toolDefinitions"
import { runTool } from "@/lib/tools"
import { decisionSchema } from "@/lib/schema"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function mustEnv(name: string) {
  const v = process.env[name]
  if (!v) throw new Error(`Missing env var: ${name}`)
  return v
}

async function inceptionChat(body: any) {
  const baseUrl = process.env.INCEPTION_BASE_URL ?? "https://api.inceptionlabs.ai/v1"

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${mustEnv("INCEPTION_API_KEY")}`
    },
    body: JSON.stringify(body)
  })

  if (!res.ok) {
    const txt = await res.text()
    throw new Error(`Inception API error (${res.status}): ${txt}`)
  }

  return res.json()
}

export async function POST(req: NextRequest) {
  const applicant = await req.json()

  const systemPrompt = `
You are a Guardian-style health underwriting AI agent.
You MUST use tools for eligibility_check, risk_scoring, medication_check.
Do not guess those results.
After tool use, output ONLY valid JSON matching the provided JSON schema.
`

  // Start conversation
  let messages: any[] = [
    { role: "system", content: systemPrompt.trim() },
    { role: "user", content: JSON.stringify({ applicant }) }
  ]

  // Tool loop: let the model request tools, we execute them, feed results back
  for (let i = 0; i < 6; i++) {
    const resp = await inceptionChat({
      model: process.env.INCEPTION_MODEL ?? "mercury-2",
      messages,
      tools: toolDefinitions
    })

    const msg = resp?.choices?.[0]?.message
    if (!msg) throw new Error("No message returned from model")

    const toolCalls = msg.tool_calls ?? []

    // No tool calls => break
    if (toolCalls.length === 0) {
      messages.push({ role: "assistant", content: msg.content ?? "" })
      break
    }

    // Record the assistant message that contains tool calls
    messages.push(msg)

    // Execute tool calls
    for (const call of toolCalls) {
      const name = call.function?.name
      const argsStr = call.function?.arguments ?? "{}"
      const args = JSON.parse(argsStr)

      const result = await runTool(name, args)

      messages.push({
        role: "tool",
        name,
        content: JSON.stringify(result)
      })
    }
  }

  // Force structured output at the end
  const finalResp = await inceptionChat({
    model: process.env.INCEPTION_MODEL ?? "mercury-2",
    messages,
    response_format: {
      type: "json_schema",
      json_schema: decisionSchema
    }
  })

  const content = finalResp?.choices?.[0]?.message?.content ?? "{}"

  return new Response(content, {
    status: 200,
    headers: { "Content-Type": "application/json" }
  })
}
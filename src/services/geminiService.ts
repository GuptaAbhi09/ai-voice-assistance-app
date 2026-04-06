import axios, { isAxiosError } from 'axios'

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY
const MODEL = process.env.EXPO_PUBLIC_GEMINI_MODEL || 'gemini-2.5-flash-lite'
const BASE_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`

type ConversationTurn = {
  role: 'user' | 'model'
  parts: [{ text: string }]
}

type GenerateContentResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> }
    finishReason?: string
  }>
  promptFeedback?: { blockReason?: string }
}

function extractReplyText(data: unknown): string {
  const d = data as GenerateContentResponse
  const block = d.promptFeedback?.blockReason
  if (block) {
    throw new Error(`Gemini blocked the request (${block}). Try rephrasing.`)
  }
  const candidates = d.candidates
  if (!candidates?.length) {
    throw new Error('No reply from Gemini (empty candidates).')
  }
  const first = candidates[0]
  const parts = first.content?.parts
  if (!parts?.length) {
    const fr = first.finishReason ?? 'unknown'
    throw new Error(`No text in reply (finishReason: ${fr}).`)
  }
  const text = parts
    .map((p) => (typeof p.text === 'string' ? p.text : ''))
    .join('')
    .trim()
  if (!text) {
    throw new Error('Empty text in Gemini reply.')
  }
  return text
}

function formatAxiosError(error: unknown): string {
  if (!isAxiosError(error)) {
    return error instanceof Error ? error.message : String(error)
  }
  const data = error.response?.data as
    | { error?: { message?: string; status?: string; code?: number } }
    | undefined
  const apiMsg = data?.error?.message
  const status = error.response?.status
  if (apiMsg) {
    return status ? `${apiMsg} (HTTP ${status})` : apiMsg
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Check your network.'
  }
  return error.message || 'Network request failed'
}

class GeminiService {
  private history: ConversationTurn[] = []
  private readonly maxHistory = 10

  async sendMessage(userText: string): Promise<string> {
    this.history.push({
      role: 'user',
      parts: [{ text: userText }],
    })

    if (this.history.length > this.maxHistory * 2) {
      this.history = this.history.slice(-this.maxHistory * 2)
    }

    const requestBody = {
      contents: this.history,
      generationConfig: {
        temperature: 0.9,
        maxOutputTokens: 300,
        topP: 0.95,
      },
      systemInstruction: {
        parts: [
          {
            text: `You are a helpful voice assistant. Keep all responses 
                 concise and conversational ? maximum 2-3 sentences unless 
                 the user specifically asks for detail. Never use markdown, 
                 bullet points, numbered lists, or any formatting symbols. 
                 Speak in plain natural language only.`,
          },
        ],
      },
    }

    if (!API_KEY || String(API_KEY).trim() === '') {
      this.history.pop()
      throw new Error(
        'Missing EXPO_PUBLIC_GEMINI_API_KEY. Add it to .env, then run: npx expo start -c'
      )
    }

    try {
      const response = await axios.post(
        `${BASE_URL}?key=${encodeURIComponent(String(API_KEY).trim())}`,
        requestBody,
        { headers: { 'Content-Type': 'application/json' }, timeout: 15000 }
      )
      const replyText = extractReplyText(response.data)

      this.history.push({
        role: 'model',
        parts: [{ text: replyText }],
      })

      return replyText.trim()
    } catch (error: unknown) {
      this.history.pop()
      if (error instanceof Error && !isAxiosError(error)) {
        throw error
      }
      const msg = formatAxiosError(error)
      throw new Error(`Gemini: ${msg}`)
    }
  }

  clearHistory(): void {
    this.history = []
  }
}

export const geminiService = new GeminiService()


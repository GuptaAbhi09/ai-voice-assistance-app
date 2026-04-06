import { useCallback, useState } from 'react'

import { geminiService } from '../services/geminiService'
import { speechService } from '../services/speechService'
import {
  getCityTemperatureDescription,
  getIndiaDateString,
  getIndiaDayOfWeek,
  getIndiaTimeString,
} from '../services/toolsService'
import type { AppState, Message } from '../types'

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [appState, setAppState] = useState<AppState>('idle')

  const addMessage = useCallback(
    (role: Message['role'], text: string, isStreaming = false): string => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
      const msg: Message = {
        id,
        role,
        text,
        timestamp: new Date(),
        isStreaming,
      }
      setMessages((prev) => [...prev, msg])
      return id
    },
    []
  )

  const updateMessage = useCallback(
    (id: string, text: string, isStreaming = false) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, text, isStreaming } : m))
      )
    },
    []
  )

  const handleUserSpeech = useCallback(
    async (userText: string) => {
      if (!userText.trim()) return
      if (appState !== 'idle') return

      addMessage('user', userText)
      const assistantId = addMessage('assistant', '...', true)
      setAppState('processing')

      try {
        const normalized = userText.toLowerCase()

        // 1) India time from device (Asia/Kolkata)
        if (
          (normalized.includes('time') && normalized.includes('india')) ||
          normalized.includes('india time') ||
          normalized.includes('time in india')
        ) {
          const timeText = getIndiaTimeString()
          const reply = `The current time in India is ${timeText}.`
          updateMessage(assistantId, reply, false)
          setAppState('speaking')
          speechService.speak(reply, () => setAppState('idle'))
          return
        }

        // 2) Today's date in India
        if (
          (normalized.includes('date') && normalized.includes('today')) ||
          normalized.includes("today's date") ||
          normalized.includes('date today') ||
          (normalized.includes('aaj') && normalized.includes('date'))
        ) {
          const dateText = getIndiaDateString()
          const reply = `Today's date in India is ${dateText}.`
          updateMessage(assistantId, reply, false)
          setAppState('speaking')
          speechService.speak(reply, () => setAppState('idle'))
          return
        }

        // 3) Day of week in India
        if (
          normalized.includes('which day is today') ||
          normalized.includes('what day is today') ||
          (normalized.includes('aaj') && normalized.includes('din'))
        ) {
          const day = getIndiaDayOfWeek()
          const reply = `Today in India it is ${day}.`
          updateMessage(assistantId, reply, false)
          setAppState('speaking')
          speechService.speak(reply, () => setAppState('idle'))
          return
        }

        // 4) Temperature for a few known Indian cities (Kanpur / Kolkata)
        const cityMatch = normalized.match(/kanpur|kolkata/)
        if (
          cityMatch &&
          (normalized.includes('temperature') || normalized.includes('weather'))
        ) {
          const city = (cityMatch[0] === 'kanpur' ? 'Kanpur' : 'Kolkata') as
            | 'Kanpur'
            | 'Kolkata'
          const weatherText = await getCityTemperatureDescription(city)
          updateMessage(assistantId, weatherText, false)
          setAppState('speaking')
          speechService.speak(weatherText, () => setAppState('idle'))
          return
        }

        // 5) Fallback to Gemini for everything else
        const response = await geminiService.sendMessage(userText)
        updateMessage(assistantId, response, false)
        setAppState('speaking')
        speechService.speak(response, () => setAppState('idle'))
      } catch (error: unknown) {
        const raw =
          error instanceof Error ? error.message : 'Something went wrong.'
        const short =
          raw.length > 220 ? `${raw.slice(0, 217)}…` : raw
        updateMessage(assistantId, short, false)
        setAppState('idle')
      }
    },
    [appState, addMessage, updateMessage]
  )

  const stopSpeaking = useCallback(() => {
    speechService.stopSpeaking()
    setAppState('idle')
  }, [])

  const clearChat = useCallback(() => {
    speechService.stopSpeaking()
    void speechService.cancelListening()
    setMessages([])
    geminiService.clearHistory()
    setAppState('idle')
  }, [])

  return { messages, appState, handleUserSpeech, stopSpeaking, clearChat }
}

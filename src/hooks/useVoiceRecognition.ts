import { useCallback, useEffect, useRef, useState } from 'react'

import { speechService } from '../services/speechService'

export function useVoiceRecognition(onFinalResult: (text: string) => void) {
  const [isListening, setIsListening] = useState(false)
  const [partialText, setPartialText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const onFinalResultRef = useRef(onFinalResult)
  onFinalResultRef.current = onFinalResult

  useEffect(() => {
    speechService.initialize({
      onSpeechStart: () => setIsListening(true),
      onSpeechEnd: () => setIsListening(false),
      onSpeechResult: (text) => {
        setPartialText('')
        setIsListening(false)
        onFinalResultRef.current(text)
      },
      onSpeechPartialResult: (text) => setPartialText(text),
      onSpeechError: (err) => {
        setError(err)
        setIsListening(false)
        setPartialText('')
      },
    })
    return () => {
      void speechService.destroy()
    }
  }, [])

  const startListening = useCallback(async () => {
    setError(null)
    setPartialText('')
    await speechService.startListening()
  }, [])

  const stopListening = useCallback(async () => {
    await speechService.stopListening()
  }, [])

  return { isListening, partialText, error, startListening, stopListening }
}

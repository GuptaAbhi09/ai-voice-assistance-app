import * as Speech from 'expo-speech'
import { Alert } from 'react-native'
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition'

type VoiceCallbacks = {
  onSpeechStart?: () => void
  onSpeechEnd?: () => void
  onSpeechResult?: (text: string) => void
  onSpeechPartialResult?: (text: string) => void
  onSpeechError?: (error: string) => void
}

class SpeechService {
  private isListening = false
  private listeners: { remove: () => void }[] = []

  initialize(callbacks: VoiceCallbacks): void {
    // Clean up existing listeners to avoid duplicates
    this.destroy()

    this.listeners.push(
      ExpoSpeechRecognitionModule.addListener('start', () => {
        this.isListening = true
        callbacks.onSpeechStart?.()
      })
    )

    this.listeners.push(
      ExpoSpeechRecognitionModule.addListener('end', () => {
        this.isListening = false
        callbacks.onSpeechEnd?.()
      })
    )

    this.listeners.push(
      ExpoSpeechRecognitionModule.addListener('result', (event) => {
        const text = event.results[0]?.transcript || ''
        if (event.isFinal) {
          this.isListening = false
          if (text.trim()) {
            callbacks.onSpeechResult?.(text.trim())
          }
        } else {
          callbacks.onSpeechPartialResult?.(text)
        }
      })
    )

    this.listeners.push(
      ExpoSpeechRecognitionModule.addListener('error', (event) => {
        this.isListening = false
        callbacks.onSpeechError?.(event.error || 'Speech recognition error')
      })
    )
  }

  async startListening(): Promise<void> {
    if (this.isListening) return

    try {
      const { status } = await ExpoSpeechRecognitionModule.requestPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Microphone permission is needed for voice input.'
        )
        return
      }

      await ExpoSpeechRecognitionModule.start({
        lang: 'en-US',
        interimResults: true,
        continuous: false,
      })
    } catch (error) {
      console.error('Failed to start listening:', error)
      Alert.alert('Error', 'Could not start voice recognition.')
    }
  }

  async stopListening(): Promise<void> {
    try {
      await ExpoSpeechRecognitionModule.stop()
    } catch (error) {
      console.warn('Stop failed:', error)
    } finally {
      this.isListening = false
    }
  }

  async cancelListening(): Promise<void> {
    try {
      await ExpoSpeechRecognitionModule.stop()
    } catch {
      // ignore
    }
    this.isListening = false
  }

  speak(text: string, onDone?: () => void): void {
    Speech.speak(text, {
      language: 'en-US',
      pitch: 1.0,
      rate: 0.95,
      onDone: () => onDone?.(),
      onError: () => onDone?.(),
      onStopped: () => onDone?.(),
    })
  }

  stopSpeaking(): void {
    Speech.stop()
  }

  destroy(): void {
    this.listeners.forEach((l) => l.remove())
    this.listeners = []
    this.isListening = false
  }
}

export const speechService = new SpeechService()

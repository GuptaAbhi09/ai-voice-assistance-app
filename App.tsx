import { Audio } from 'expo-av'
import React, { useEffect, useState } from 'react'
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'

import { ChatPanel } from './src/components/ChatPanel'
import { MicButton } from './src/components/MicButton'
import { COLORS, FONTS } from './src/constants'
import { useChat } from './src/hooks/useChat'
import { useVoiceRecognition } from './src/hooks/useVoiceRecognition'
import type { AppState } from './src/types'

function getDotColor(state: AppState): string {
  switch (state) {
    case 'idle':
      return '#4ADE80'
    case 'listening':
      return '#FF5C5C'
    case 'processing':
      return '#FFC85C'
    case 'speaking':
      return '#7C6FFF'
  }
}

function getStateLabel(state: AppState): string {
  switch (state) {
    case 'idle':
      return 'Ready'
    case 'listening':
      return 'Listening'
    case 'processing':
      return 'Thinking'
    case 'speaking':
      return 'Speaking'
  }
}

export default function App() {
  const [inputText, setInputText] = useState('')
  const { messages, appState, handleUserSpeech, stopSpeaking, clearChat } =
    useChat()
  const {
    isListening,
    partialText,
    startListening,
    stopListening,
  } = useVoiceRecognition(handleUserSpeech)

  const displayState: AppState = isListening ? 'listening' : appState
  const canTypeOrSend = displayState === 'idle'

  useEffect(() => {
    void (async () => {
      const { status } = await Audio.requestPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Microphone permission is needed for voice input.',
          [{ text: 'OK' }]
        )
      }
    })()
  }, [])

  const handleMicPress = async () => {
    if (displayState === 'idle') {
      await startListening()
    } else if (displayState === 'listening') {
      await stopListening()
    }
  }

  const handleStop = () => stopSpeaking()

  const handleClear = () => {
    setInputText('')
    clearChat()
  }

  const handleSendText = () => {
    const text = inputText.trim()
    if (!text || !canTypeOrSend) return
    setInputText('')
    Keyboard.dismiss()
    void handleUserSpeech(text)
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

      <View style={styles.header}>
        <View style={styles.headerLeft} />
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>AI Voice Assistant</Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: getDotColor(displayState) },
              ]}
            />
            <Text style={styles.statusLabel}>{getStateLabel(displayState)}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.headerRight} onPress={handleClear}>
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ChatPanel messages={messages} partialText={partialText} />

        <View style={styles.bottomBar}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type here if voice doesn’t work…"
              placeholderTextColor={COLORS.textMuted}
              editable={canTypeOrSend}
              returnKeyType="send"
              blurOnSubmit={false}
              onSubmitEditing={handleSendText}
            />
            <TouchableOpacity
              style={[
                styles.sendBtn,
                (!canTypeOrSend || !inputText.trim()) && styles.sendBtnDisabled,
              ]}
              onPress={handleSendText}
              disabled={!canTypeOrSend || !inputText.trim()}
              activeOpacity={0.85}
            >
              <Text style={styles.sendBtnText}>Send</Text>
            </TouchableOpacity>
          </View>

          <MicButton
            state={displayState}
            onPress={handleMicPress}
            onStop={handleStop}
          />
          <Text style={styles.footer}>Powered by Gemini</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0,
    height: 64 + (Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 16,
  },
  headerLeft: {
    width: 60,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerRight: {
    width: 60,
    alignItems: 'flex-end',
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: FONTS.medium,
    fontWeight: '600',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginRight: 5,
  },
  statusLabel: {
    color: COLORS.textMuted,
    fontSize: FONTS.small,
  },
  clearText: {
    color: COLORS.textMuted,
    fontSize: FONTS.small,
  },
  keyboardAvoid: {
    flex: 1,
  },
  bottomBar: {
    minHeight: 160,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 8,
    paddingTop: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  textInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceHigh,
    color: COLORS.text,
    fontSize: FONTS.regular,
  },
  sendBtn: {
    marginLeft: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  sendBtnDisabled: {
    opacity: 0.45,
  },
  sendBtnText: {
    color: COLORS.text,
    fontSize: FONTS.small,
    fontWeight: '600',
  },
  footer: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 8,
  },
})

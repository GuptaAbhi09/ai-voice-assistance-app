import React, { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { COLORS, FONTS } from '../constants'
import type { Message } from '../types'

type Props = {
  message: Message
}

function formatTime(d: Date): string {
  const h = d.getHours().toString().padStart(2, '0')
  const m = d.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}

export function MessageBubble({ message }: Props) {
  const [cursorVisible, setCursorVisible] = useState(true)

  useEffect(() => {
    if (!message.isStreaming) return
    const id = setInterval(() => {
      setCursorVisible((v) => !v)
    }, 500)
    return () => clearInterval(id)
  }, [message.isStreaming])

  const isUser = message.role === 'user'

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant]}>
      <View
        style={[
          styles.bubble,
          isUser ? styles.bubbleUser : styles.bubbleAssistant,
        ]}
      >
        <Text style={styles.bubbleText}>
          {message.text}
          {message.isStreaming && cursorVisible ? '▌' : ''}
        </Text>
      </View>
      <Text style={[styles.time, isUser ? styles.timeUser : styles.timeAssistant]}>
        {formatTime(message.timestamp)}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    marginBottom: 12,
    maxWidth: '80%',
  },
  rowUser: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  rowAssistant: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  bubbleUser: {
    backgroundColor: COLORS.userBubble,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  bubbleAssistant: {
    backgroundColor: COLORS.assistantBubble,
  },
  bubbleText: {
    color: COLORS.text,
    fontSize: FONTS.regular,
    lineHeight: 22,
  },
  time: {
    color: COLORS.textMuted,
    fontSize: FONTS.small,
    marginTop: 4,
  },
  timeUser: {
    textAlign: 'right',
  },
  timeAssistant: {
    textAlign: 'left',
  },
})

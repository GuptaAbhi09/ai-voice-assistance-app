import React, { useEffect, useRef } from 'react'
import { FlatList, StyleSheet, Text, View } from 'react-native'

import { COLORS, FONTS } from '../constants'
import type { Message } from '../types'
import { MessageBubble } from './MessageBubble'

type Props = {
  messages: Message[]
  partialText?: string
}

export function ChatPanel({ messages, partialText = '' }: Props) {
  const flatListRef = useRef<FlatList<Message>>(null)

  useEffect(() => {
    flatListRef.current?.scrollToEnd({ animated: true })
  }, [messages.length])

  const showEmpty = messages.length === 0 && !partialText

  const listFooter =
    partialText.length > 0 ? (
      <View style={styles.partialWrap}>
        <Text style={styles.partialText}>
          Hearing: {partialText}
        </Text>
      </View>
    ) : null

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MessageBubble message={item} />}
        ListEmptyComponent={
          showEmpty ? (
            <View style={styles.emptyInner}>
              <Text style={styles.emptyEmoji}>💬</Text>
              <Text style={styles.emptyTitle}>Start a conversation</Text>
              <Text style={styles.emptySubtitle}>Tap the mic and speak</Text>
            </View>
          ) : null
        }
        ListFooterComponent={listFooter}
        contentContainerStyle={styles.listContent}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexGrow: 1,
  },
  emptyInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyTitle: {
    color: COLORS.textSecondary,
    fontSize: FONTS.medium,
    marginTop: 12,
  },
  emptySubtitle: {
    color: COLORS.textMuted,
    fontSize: FONTS.small,
    marginTop: 6,
  },
  partialWrap: {
    padding: 8,
    marginHorizontal: 16,
  },
  partialText: {
    color: COLORS.warning,
    fontSize: FONTS.small,
    fontStyle: 'italic',
  },
})

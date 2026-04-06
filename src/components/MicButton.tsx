import React, { useEffect, useRef } from 'react'
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'

import { COLORS, FONTS } from '../constants'
import type { AppState } from '../types'

type Props = {
  state: AppState
  onPress: () => void
  onStop: () => void
}

export function MicButton({ state, onPress, onStop }: Props) {
  const scaleAnim = useRef(new Animated.Value(1)).current
  const rotateAnim = useRef(new Animated.Value(0)).current
  const pulseLoopRef = useRef<Animated.CompositeAnimation | null>(null)
  const rotateLoopRef = useRef<Animated.CompositeAnimation | null>(null)

  useEffect(() => {
    if (state === 'listening') {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.12,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      )
      pulseLoopRef.current = loop
      loop.start()
      return () => {
        loop.stop()
        pulseLoopRef.current = null
        scaleAnim.setValue(1)
      }
    }
    pulseLoopRef.current?.stop()
    scaleAnim.setValue(1)
    return undefined
  }, [state, scaleAnim])

  useEffect(() => {
    if (state === 'processing') {
      rotateAnim.setValue(0)
      const loop = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      )
      rotateLoopRef.current = loop
      loop.start()
      return () => {
        loop.stop()
        rotateLoopRef.current = null
        rotateAnim.setValue(0)
      }
    }
    rotateLoopRef.current?.stop()
    rotateAnim.setValue(0)
    return undefined
  }, [state, rotateAnim])

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

  const micDisabled = state === 'processing' || state === 'speaking'
  const micOpacity = micDisabled ? 0.6 : 1

  const labelColor =
    state === 'listening' ? COLORS.warning : COLORS.textSecondary

  const bubbleStyle = [
    styles.micCircle,
    state === 'idle' && { backgroundColor: COLORS.primaryDim },
    state === 'listening' && { backgroundColor: COLORS.danger },
    state === 'processing' && { backgroundColor: COLORS.surfaceHigh },
    state === 'speaking' && { backgroundColor: COLORS.primaryDim },
  ]

  const icon =
    state === 'idle'
      ? '🎤'
      : state === 'listening'
        ? '⏹'
        : state === 'processing'
          ? '⏳'
          : '🔊'

  const label =
    state === 'idle'
      ? 'Tap to speak'
      : state === 'listening'
        ? 'Listening...'
        : state === 'processing'
          ? 'Thinking...'
          : 'Speaking...'

  return (
    <View style={styles.column}>
      <View style={styles.micOuter}>
        {state === 'processing' && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.rotatingRing,
              {
                transform: [{ rotate: spin }],
                borderColor: COLORS.primary,
              },
            ]}
          />
        )}
        <Animated.View
          style={[
            state === 'listening' ? { transform: [{ scale: scaleAnim }] } : {},
            { opacity: micOpacity },
          ]}
        >
          <TouchableOpacity
            style={bubbleStyle}
            onPress={micDisabled ? undefined : onPress}
            activeOpacity={0.85}
            disabled={micDisabled}
          >
            <Text style={styles.icon}>{icon}</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      <Text style={[styles.label, { color: labelColor }]}>{label}</Text>

      {state === 'speaking' && (
        <TouchableOpacity
          style={styles.stopBtn}
          onPress={onStop}
          activeOpacity={0.8}
        >
          <Text style={styles.stopText}>■ Stop</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  column: {
    alignItems: 'center',
  },
  micOuter: {
    width: 88,
    height: 88,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rotatingRing: {
    position: 'absolute',
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 2,
    borderStyle: 'solid',
  },
  micCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 28,
  },
  label: {
    fontSize: FONTS.small,
    marginTop: 8,
    textAlign: 'center',
  },
  stopBtn: {
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: 12,
  },
  stopText: {
    color: COLORS.danger,
    fontSize: FONTS.small,
  },
})

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

export default function UndoCircle({
  visible,
  countdown,
  onUndo,
  color,
  backgroundColor,
  left = 16,
  bottom = 100,
}: {
  visible: boolean;
  countdown: number;
  onUndo: () => void;
  color: string;
  backgroundColor: string;
  left?: number;
  bottom?: number;
}) {
  if (!visible) return null;
  return (
    <TouchableOpacity
      style={[
        styles.undoCircle,
        { backgroundColor, borderColor: color, left, bottom },
      ]}
      onPress={onUndo}
      activeOpacity={0.85}
    >
      <Ionicons name="arrow-undo" size={28} color={color} />
      <Text style={[styles.undoText, { color }]}>{countdown}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  undoCircle: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    flexDirection: 'row',
    gap: 4,
  },
  undoText: {
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 4,
  },
});

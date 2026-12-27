import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { AttendanceStatus, STATUS_OPTIONS, Student } from '../types';

interface Props {
  index: number;
  student: Student;
  onSelect: (id: string, status: AttendanceStatus) => void;
}

export function StudentRow({ index, student, onSelect }: Props) {
  const handlePress = (status: AttendanceStatus) => {
    Haptics.selectionAsync().catch(() => {});
    onSelect(student.id, status);
  };

  return (
    <View style={styles.row}>
      <Text style={styles.name}>
        <Text style={styles.idx}>{index + 1}. </Text>
        {student.name}
      </Text>
      <View style={styles.group}>
        {STATUS_OPTIONS.map(opt => {
          const active = student.status === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => handlePress(opt.key)}
              style={[styles.btn, active && { backgroundColor: opt.activeBg, borderColor: opt.activeBg }]}
            >
              <Text style={[styles.btnText, active && styles.btnTextActive]}>{opt.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 12,
    marginBottom: 10,
  },
  name: { fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 10 },
  idx: { fontSize: 12, color: '#94a3b8' },
  group: { flexDirection: 'row', gap: 6 },
  btn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
  },
  btnText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  btnTextActive: { color: '#ffffff' },
});

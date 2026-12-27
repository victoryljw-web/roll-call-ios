import React from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Student } from '../types';
import { formatSummaryText, getStats } from '../utils/rollCall';

interface Props {
  visible: boolean;
  students: Student[];
  onClose: () => void;
}

export function SummaryModal({ visible, students, onClose }: Props) {
  const st = getStats(students);
  const join = (arr: Student[]) => (arr.length ? arr.map(s => s.name).join('、') : '无');
  const cards = [
    { label: '总人数', value: st.total, bg: '#eff6ff', color: '#1d4ed8' },
    { label: '已到', value: st.present.length, bg: '#f0fdf4', color: '#15803d' },
    { label: '事假', value: st.personalLeave.length, bg: '#fffbeb', color: '#b45309' },
    { label: '病假', value: st.sickLeave.length, bg: '#f0f9ff', color: '#0369a1' },
    { label: '未到', value: st.absent.length, bg: '#fef2f2', color: '#b91c1c' },
    { label: '旷课', value: st.truant.length, bg: '#f5f3ff', color: '#6d28d9' },
  ];

  const handleCopy = async () => {
    await Clipboard.setStringAsync(formatSummaryText(students));
    Alert.alert('已复制', '点名统计结果已复制到剪贴板，可直接粘贴到班级群！');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>点名统计结果</Text>
          <ScrollView style={styles.body}>
            <View style={styles.grid}>
              {cards.map(c => (
                <View key={c.label} style={[styles.statCard, { backgroundColor: c.bg }]}>
                  <Text style={[styles.statNum, { color: c.color }]}>{c.value}</Text>
                  <Text style={[styles.statLabel, { color: c.color }]}>{c.label}</Text>
                </View>
              ))}
            </View>
            <View style={styles.detailBox}>
              <Text style={styles.detailLine}><Text style={styles.detailKey}>事假：</Text>{join(st.personalLeave)}</Text>
              <Text style={styles.detailLine}><Text style={styles.detailKey}>病假：</Text>{join(st.sickLeave)}</Text>
              <Text style={styles.detailLine}><Text style={styles.detailKey}>未到：</Text>{join(st.absent)}</Text>
              <Text style={styles.detailLine}><Text style={styles.detailKey}>旷课：</Text>{join(st.truant)}</Text>
            </View>
          </ScrollView>
          <View style={styles.actions}>
            <Pressable style={[styles.btn, styles.btnSec]} onPress={onClose}>
              <Text style={styles.btnSecText}>返回修改</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.btnPri]} onPress={handleCopy}>
              <Text style={styles.btnPriText}>复制结果</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.48)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    paddingBottom: 32,
    maxHeight: '85%',
  },
  title: { fontSize: 18, fontWeight: '700', color: '#0f172a', textAlign: 'center', marginBottom: 14 },
  body: { marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  statCard: { width: '31.5%', borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  detailBox: { backgroundColor: '#f8fafc', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', padding: 12, gap: 6 },
  detailLine: { fontSize: 14, color: '#334155', lineHeight: 22 },
  detailKey: { fontWeight: '700', color: '#0f172a' },
  actions: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  btnSec: { backgroundColor: '#f1f5f9' },
  btnSecText: { color: '#475569', fontSize: 15, fontWeight: '600' },
  btnPri: { backgroundColor: '#2563eb' },
  btnPriText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
});

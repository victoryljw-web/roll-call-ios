import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ImportCard } from '../components/ImportCard';
import { StudentRow } from '../components/StudentRow';
import { SummaryModal } from '../components/SummaryModal';
import { AttendanceStatus, Student } from '../types';
import { getStats, loadStudents, saveStudents } from '../utils/rollCall';

export default function RollCallScreen() {
  const [students, setStudents] = useState<Student[]>([]);
  const [showImport, setShowImport] = useState(true);
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    loadStudents().then(list => {
      if (list.length) {
        setStudents(list);
        setShowImport(false);
      }
    });
  }, []);

  const persist = (next: Student[]) => {
    setStudents(next);
    saveStudents(next);
  };

  const handleImport = (names: string[]) => {
    const next = names.map((name, idx) => ({ id: `${Date.now()}_${idx}`, name, status: null }));
    persist(next);
    setShowImport(false);
  };

  const handleSelect = (id: string, status: AttendanceStatus) => {
    persist(students.map(s => (s.id === id ? { ...s, status: s.status === status ? null : status } : s)));
  };

  const handleReset = () => {
    Alert.alert('重置点名', '清空本次点名状态（保留学生名单）？', [
      { text: '取消', style: 'cancel' },
      { text: '确定', style: 'destructive', onPress: () => persist(students.map(s => ({ ...s, status: null }))) },
    ]);
  };

  const stats = getStats(students);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>班长点名助手</Text>
        <Pressable style={styles.outlineBtn} onPress={() => setShowImport(v => !v)}>
          <Text style={styles.outlineBtnText}>{showImport ? '收起导入' : '导入名单'}</Text>
        </Pressable>
      </View>
      <FlatList
        data={students}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={showImport ? <ImportCard onImport={handleImport} /> : null}
        renderItem={({ item, index }) => <StudentRow index={index} student={item} onSelect={handleSelect} />}
        ListEmptyComponent={!showImport ? <Text style={styles.empty}>请先导入学生名单</Text> : null}
      />
      {students.length > 0 && (
        <View style={styles.footer}>
          <Text style={styles.progress}>已点 {stats.marked} / {stats.total} 人</Text>
          <View style={styles.footerActions}>
            <Pressable style={styles.secBtn} onPress={handleReset}>
              <Text style={styles.secBtnText}>重置点名</Text>
            </Pressable>
            <Pressable style={styles.priBtn} onPress={() => setShowSummary(true)}>
              <Text style={styles.priBtnText}>查看统计</Text>
            </Pressable>
          </View>
        </View>
      )}
      <SummaryModal visible={showSummary} students={students} onClose={() => setShowSummary(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  outlineBtn: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  outlineBtnText: { color: '#1d4ed8', fontSize: 14, fontWeight: '600' },
  listContent: { padding: 14, paddingBottom: 24 },
  empty: { textAlign: 'center', color: '#64748b', marginTop: 40, fontSize: 14 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  progress: { fontSize: 13, fontWeight: '600', color: '#475569' },
  footerActions: { flexDirection: 'row', gap: 8 },
  secBtn: { backgroundColor: '#f1f5f9', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10 },
  secBtnText: { color: '#475569', fontSize: 14, fontWeight: '600' },
  priBtn: { backgroundColor: '#2563eb', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10 },
  priBtnText: { color: '#ffffff', fontSize: 14, fontWeight: '600' },
});

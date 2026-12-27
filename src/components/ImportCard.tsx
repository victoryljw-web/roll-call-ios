import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { parseNames } from '../utils/rollCall';

interface Props {
  onImport: (names: string[]) => void;
}

export function ImportCard({ onImport }: Props) {
  const [text, setText] = useState('');

  const handlePickFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['text/*', 'public.plain-text', 'public.comma-separated-values-text'],
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets?.length) return;
      const content = await FileSystem.readAsStringAsync(res.assets[0].uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      setText(content);
    } catch {
      Alert.alert('读取失败', '无法读取所选文件，请尝试直接粘贴名单。');
    }
  };

  const handleStart = () => {
    const names = parseNames(text);
    if (!names.length) {
      Alert.alert('提示', '请先输入或导入至少一个学生姓名');
      return;
    }
    onImport(names);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>导入学生名单</Text>
      <Text style={styles.hint}>每行一个姓名，或用逗号/空格分隔，也可选择文本文件</Text>
      <TextInput
        style={styles.input}
        multiline
        textAlignVertical="top"
        placeholder={'例如：\n张三\n李四\n王五'}
        placeholderTextColor="#94a3b8"
        value={text}
        onChangeText={setText}
      />
      <View style={styles.actions}>
        <Pressable style={[styles.btn, styles.btnSecondary]} onPress={handlePickFile}>
          <Text style={styles.btnSecondaryText}>选择文件</Text>
        </Pressable>
        <Pressable style={[styles.btn, styles.btnPrimary]} onPress={handleStart}>
          <Text style={styles.btnPrimaryText}>开始点名</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    marginBottom: 12,
  },
  title: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  hint: { fontSize: 12, color: '#64748b', marginBottom: 10 },
  input: {
    minHeight: 112,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
    padding: 10,
    fontSize: 15,
    color: '#0f172a',
  },
  actions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  btn: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  btnSecondary: { backgroundColor: '#f1f5f9' },
  btnSecondaryText: { color: '#475569', fontSize: 14, fontWeight: '600' },
  btnPrimary: { backgroundColor: '#2563eb' },
  btnPrimaryText: { color: '#ffffff', fontSize: 14, fontWeight: '600' },
});

import React, {useState} from 'react';
import {Alert, SafeAreaView,KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import { useSafeAreaInsets} from 'react-native-safe-area-context';
import {COLORS, OUTCOMES} from '../constants';
import {useVisits} from '../context/VisitsContext';

export default function AddVisitScreen({navigation}) {
  const {addVisit, isOnline} = useVisits();
  const [shopName, setShopName] = useState('');
  const [outcome, setOutcome] = useState('');
  const [notes, setNotes] = useState('');
  const [showOutcomes, setShowOutcomes] = useState(false);
  const [saving, setSaving] = useState(false);
  const insets = useSafeAreaInsets();
  const onSave = async () => {
    if (!shopName.trim()) {
      Alert.alert('Shop name needed', 'Enter the name of the shop to save this visit.');
      return;
    }
    if (!outcome) {
      Alert.alert('Choose an outcome', 'Select an outcome for this visit.');
      return;
    }
    setSaving(true);
    try {
      await addVisit({shopName, outcome, notes});
      navigation.goBack();
    } catch {
      Alert.alert('Could not save visit', 'Please try saving this visit again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea,{
      paddingTop: insets.top,
      paddingBottom: insets.bottom,
    }]} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Pressable style={styles.backButton} onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Go back">
              <Text style={styles.backArrow}>‹</Text>
            </Pressable>
            <View style={styles.headerCopy}>
              <Text style={styles.eyebrow}>VISIT NOTE</Text>
              <Text style={styles.title}>New visit</Text>
            </View>
          </View>

          <View style={styles.saveInfo}>
            <View style={styles.saveIcon}><Text style={styles.saveIconText}>✓</Text></View>
            <Text style={styles.saveInfoText}>Saved to your device first{isOnline ? ' · then synced' : ' · syncs when online'}</Text>
          </View>

          <Text style={styles.sectionLabel}>VISIT DETAILS</Text>
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Shop name <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={styles.input}
              value={shopName}
              onChangeText={setShopName}
              placeholder="e.g. Green Valley Grocers"
              placeholderTextColor="#A3ADA6"
              autoCapitalize="words"
              returnKeyType="next"
              accessibilityLabel="Shop name"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Outcome <Text style={styles.required}>*</Text></Text>
            <Pressable style={[styles.input, styles.select]} onPress={() => setShowOutcomes(true)} accessibilityRole="button" accessibilityLabel="Choose outcome">
              <Text style={[styles.selectText, !outcome && styles.placeholder]}>{outcome || 'Select an outcome'}</Text>
              <Text style={styles.chevron}>⌄</Text>
            </Pressable>
          </View>

          <View style={styles.fieldGroup}>
            <View style={styles.notesHeader}>
              <Text style={styles.label}>Notes</Text>
              <Text style={styles.optional}>OPTIONAL</Text>
            </View>
            <TextInput
              style={[styles.input, styles.notesInput]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add a detail to remember…"
              placeholderTextColor="#A3ADA6"
              multiline
              textAlignVertical="top"
              maxLength={500}
              accessibilityLabel="Visit notes"
            />
            <Text style={styles.characterCount}>{notes.length}/500</Text>
          </View>

          <View style={styles.dateRow}>
            <Text style={styles.dateIcon}>◷</Text>
            <Text style={styles.dateText}>Today, {new Date().toLocaleDateString([], {month: 'long', day: 'numeric'})}</Text>
            <Text style={styles.autoLabel}>ADDED AUTOMATICALLY</Text>
          </View>
        </ScrollView>

        <View style={styles.bottomBar}>
          <Pressable style={[styles.saveButton, saving && styles.savingButton]} onPress={onSave} disabled={saving} accessibilityRole="button">
            <Text style={styles.saveButtonText}>{saving ? 'Saving visit…' : 'Save visit'}</Text>
            {!saving ? <Text style={styles.saveArrow}>→</Text> : null}
          </Pressable>
          <Text style={styles.bottomHint}>Your note is safe here, with or without signal.</Text>
        </View>
      </KeyboardAvoidingView>

      <Modal transparent visible={showOutcomes} animationType="fade" onRequestClose={() => setShowOutcomes(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowOutcomes(false)}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Choose an outcome</Text>
            {OUTCOMES.map(item => (
              <Pressable key={item} style={styles.outcomeOption} onPress={() => {setOutcome(item); setShowOutcomes(false);}} accessibilityRole="button">
                <Text style={[styles.outcomeOptionText, outcome === item && styles.selectedOption]}>{item}</Text>
                {outcome === item ? <Text style={styles.checkmark}>✓</Text> : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: COLORS.canvas},
  flex: {flex: 1},
  content: {paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20},
  header: {flexDirection: 'row', alignItems: 'center', marginBottom: 19},
  backButton: {width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginLeft: -8, borderRadius: 13, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border},
  backArrow: {fontSize: 31, lineHeight: 34, color: COLORS.ink, marginTop: -3},
  headerCopy: {marginLeft: 12},
  eyebrow: {fontSize: 9, letterSpacing: 1.3, fontWeight: '700', color: COLORS.muted},
  title: {fontSize: 25, letterSpacing: -0.5, fontWeight: '800', color: COLORS.ink, marginTop: 2},
  saveInfo: {flexDirection: 'row', alignItems: 'center', padding: 13, marginBottom: 25, borderRadius: 14, backgroundColor: COLORS.greenLight},
  saveIcon: {width: 25, height: 25, borderRadius: 8, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center'},
  saveIconText: {fontSize: 13, fontWeight: '800', color: COLORS.white},
  saveInfoText: {marginLeft: 10, fontSize: 12, color: COLORS.greenDark, fontWeight: '600'},
  sectionLabel: {fontSize: 10, letterSpacing: 1.1, fontWeight: '800', color: COLORS.muted, marginBottom: 15},
  fieldGroup: {marginBottom: 19},
  label: {marginBottom: 8, fontSize: 13, fontWeight: '700', color: COLORS.ink},
  required: {color: COLORS.red},
  input: {minHeight: 51, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white, color: COLORS.ink, fontSize: 14},
  select: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  selectText: {fontSize: 14, color: COLORS.ink},
  placeholder: {color: '#A3ADA6'},
  chevron: {fontSize: 20, lineHeight: 22, color: COLORS.muted, marginTop: -6},
  notesHeader: {flexDirection: 'row', alignItems: 'center'},
  optional: {marginLeft: 'auto', marginBottom: 8, color: '#97A39B', fontSize: 9, letterSpacing: 0.9, fontWeight: '700'},
  notesInput: {minHeight: 116, paddingTop: 13, paddingBottom: 13},
  characterCount: {marginTop: 5, textAlign: 'right', color: '#97A39B', fontSize: 10},
  dateRow: {flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 17, marginTop: 2},
  dateIcon: {fontSize: 19, color: COLORS.green, marginRight: 8},
  dateText: {fontSize: 12, fontWeight: '600', color: COLORS.ink},
  autoLabel: {marginLeft: 'auto', fontSize: 8, letterSpacing: 0.8, color: '#97A39B', fontWeight: '700'},
  bottomBar: {paddingHorizontal: 20, paddingTop: 12, paddingBottom: 9, borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.canvas},
  saveButton: {height: 53, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: COLORS.greenDark},
  savingButton: {opacity: 0.7},
  saveButtonText: {fontSize: 15, fontWeight: '800', color: COLORS.white},
  saveArrow: {position: 'absolute', right: 18, fontSize: 21, color: COLORS.white},
  bottomHint: {marginTop: 8, textAlign: 'center', fontSize: 10, color: COLORS.muted},
  modalOverlay: {flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(15,28,21,0.42)'},
  modalCard: {padding: 19, backgroundColor: COLORS.white, borderRadius: 18},
  modalTitle: {fontSize: 17, fontWeight: '800', color: COLORS.ink, marginBottom: 7},
  outcomeOption: {minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#EEF1EC'},
  outcomeOptionText: {fontSize: 14, color: COLORS.ink},
  selectedOption: {fontWeight: '700', color: COLORS.green},
  checkmark: {fontSize: 17, color: COLORS.green, fontWeight: '800'},
});

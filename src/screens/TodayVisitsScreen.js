import React, {useMemo} from 'react';
import {ActivityIndicator, SafeAreaView, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import { useSafeAreaInsets} from 'react-native-safe-area-context';
import {COLORS, getLocalDateKey} from '../constants';
import {useVisits} from '../context/VisitsContext';
import VisitCard from '../components/VisitCard';

export default function TodayVisitsScreen({navigation}) {
  const {visits, isReady, isOnline, retryAll, retryVisit} = useVisits();
  const todayVisits = useMemo(
    () => visits
      .filter(visit => visit.visitDate === getLocalDateKey())
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [visits],
  );
  const insets = useSafeAreaInsets();
  const waitingCount = todayVisits.filter(visit => visit.status !== 'synced').length;

  return (
    <SafeAreaView style={[styles.safeArea,{
      paddingTop: insets.top,
      paddingBottom: insets.bottom,
    }]} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.masthead}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>W</Text></View>
          <Text style={styles.brand}>FIELD NOTES</Text>
          <View style={[styles.connectionPill, isOnline ? styles.onlinePill : styles.offlinePill]}>
            <View style={[styles.connectionDot, isOnline ? styles.onlineDot : styles.offlineDot]} />
            <Text style={[styles.connectionText, {color: isOnline ? COLORS.greenDark : COLORS.amber}]}>
              {isOnline ? 'Online' : 'Offline'}
            </Text>
          </View>
        </View>

        <Text style={styles.eyebrow}>YOUR ROUTE · {new Date().toLocaleDateString([], {weekday: 'long', month: 'short', day: 'numeric'}).toUpperCase()}</Text>
        <Text style={styles.title}>Today’s visits</Text>
        <Text style={styles.subtitle}>Every visit stays on this device, even without signal.</Text>

        <View style={styles.summaryCard}>
          <View>
            <Text style={styles.summaryLabel}>VISITS LOGGED</Text>
            <Text style={styles.summaryNumber}>{todayVisits.length}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRight}>
            <Text style={styles.summaryLabel}>WAITING TO SYNC</Text>
            <Text style={styles.summaryNumber}>{waitingCount}</Text>
          </View>
          <Text style={styles.summaryIcon}>↗</Text>
        </View>

        {!isOnline ? (
          <View style={styles.offlineNote}>
            <Text style={styles.offlineIcon}>⌁</Text>
            <View style={styles.offlineCopy}>
              <Text style={styles.offlineTitle}>You’re working offline</Text>
              <Text style={styles.offlineBody}>New visits save locally and sync when you’re back online.</Text>
            </View>
          </View>
        ) : null}

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Visit log</Text>
          {waitingCount > 0 ? (
            <Pressable onPress={retryAll} disabled={!isOnline} accessibilityRole="button">
              <Text style={[styles.retryAll, !isOnline && styles.disabledText]}>Retry all</Text>
            </Pressable>
          ) : null}
        </View>

        {!isReady ? (
          <View style={styles.loading}><ActivityIndicator color={COLORS.green} /><Text style={styles.loadingText}>Loading saved visits…</Text></View>
        ) : todayVisits.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIllustration}><Text style={styles.emptyIllustrationText}>✳</Text></View>
            <Text style={styles.emptyTitle}>A fresh page</Text>
            <Text style={styles.emptyBody}>Your visits will appear here. Log the first shop whenever you’re ready.</Text>
            <Pressable style={styles.emptyButton} onPress={() => navigation.navigate('AddVisit')} accessibilityRole="button">
              <Text style={styles.emptyButtonText}>Log a visit</Text>
            </Pressable>
          </View>
        ) : (
          todayVisits.map(visit => <VisitCard key={visit.id} visit={visit} onRetry={retryVisit} />)
        )}

        <Text style={styles.footer}>SAVED ON THIS DEVICE · SYNCED WHEN CONNECTED</Text>
      </ScrollView>
      <Pressable style={styles.fab} onPress={() => navigation.navigate('AddVisit')} accessibilityRole="button" accessibilityLabel="Add a new visit">
        <Text style={styles.fabPlus}>＋</Text>
        <Text style={styles.fabText}>New visit</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: COLORS.canvas},
  content: {paddingHorizontal: 20, paddingTop: 8, paddingBottom: 110},
  masthead: {flexDirection: 'row', alignItems: 'center', marginBottom: 28},
  brandMark: {width: 27, height: 27, borderRadius: 9, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center'},
  brandMarkText: {fontSize: 14, fontWeight: '800', color: COLORS.white},
  brand: {marginLeft: 9, fontSize: 11, letterSpacing: 1.8, fontWeight: '800', color: COLORS.ink},
  connectionPill: {marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20},
  onlinePill: {backgroundColor: COLORS.greenLight},
  offlinePill: {backgroundColor: COLORS.amberLight},
  connectionDot: {width: 6, height: 6, borderRadius: 3},
  onlineDot: {backgroundColor: COLORS.green},
  offlineDot: {backgroundColor: COLORS.amber},
  connectionText: {fontSize: 11, fontWeight: '700'},
  eyebrow: {fontSize: 10, color: COLORS.muted, letterSpacing: 1.1, fontWeight: '700'},
  title: {fontSize: 32, lineHeight: 39, letterSpacing: -0.8, fontWeight: '800', color: COLORS.ink, marginTop: 7},
  subtitle: {fontSize: 14, lineHeight: 20, color: COLORS.muted, marginTop: 6},
  summaryCard: {flexDirection: 'row', alignItems: 'center', position: 'relative', overflow: 'hidden', marginTop: 22, marginBottom: 15, padding: 17, backgroundColor: COLORS.green, borderRadius: 18},
  summaryLabel: {fontSize: 9, letterSpacing: 1, fontWeight: '700', color: '#C7DDCE'},
  summaryNumber: {marginTop: 3, fontSize: 26, lineHeight: 30, fontWeight: '800', color: COLORS.white},
  summaryDivider: {height: 35, width: 1, backgroundColor: '#68937A', marginHorizontal: 22},
  summaryRight: {flex: 1},
  summaryIcon: {position: 'absolute', right: 14, bottom: -12, fontSize: 72, lineHeight: 80, color: 'rgba(255,255,255,0.10)', fontWeight: '300'},
  offlineNote: {flexDirection: 'row', alignItems: 'center', padding: 13, marginBottom: 22, borderRadius: 14, borderWidth: 1, borderColor: '#F0DEB6', backgroundColor: '#FFFAEF'},
  offlineIcon: {width: 31, height: 31, lineHeight: 31, textAlign: 'center', color: COLORS.amber, backgroundColor: COLORS.amberLight, borderRadius: 10, fontSize: 20, overflow: 'hidden'},
  offlineCopy: {flex: 1, marginLeft: 11},
  offlineTitle: {fontSize: 13, fontWeight: '700', color: COLORS.ink},
  offlineBody: {marginTop: 2, fontSize: 11, lineHeight: 16, color: COLORS.muted},
  sectionHeading: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 5, marginBottom: 11},
  sectionTitle: {fontSize: 17, fontWeight: '800', color: COLORS.ink},
  retryAll: {fontSize: 13, color: COLORS.green, fontWeight: '700'},
  disabledText: {color: '#A4AEA7'},
  loading: {minHeight: 135, alignItems: 'center', justifyContent: 'center', gap: 10},
  loadingText: {fontSize: 13, color: COLORS.muted},
  emptyCard: {alignItems: 'center', paddingHorizontal: 24, paddingVertical: 29, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: 18},
  emptyIllustration: {width: 52, height: 52, borderRadius: 18, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center'},
  emptyIllustrationText: {fontSize: 27, color: COLORS.green},
  emptyTitle: {fontSize: 17, fontWeight: '800', color: COLORS.ink, marginTop: 13},
  emptyBody: {fontSize: 13, lineHeight: 19, textAlign: 'center', color: COLORS.muted, marginTop: 6},
  emptyButton: {marginTop: 16, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 10, backgroundColor: COLORS.green},
  emptyButtonText: {color: COLORS.white, fontSize: 13, fontWeight: '700'},
  footer: {textAlign: 'center', marginTop: 20, fontSize: 9, letterSpacing: 1.1, color: '#97A39B', fontWeight: '700'},
  fab: {position: 'absolute', bottom: 20, right: 20, minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, gap: 8, borderRadius: 18, backgroundColor: COLORS.greenDark, elevation: 5, shadowColor: '#183C2B', shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: {width: 0, height: 5}},
  fabPlus: {fontSize: 21, lineHeight: 24, color: COLORS.white, fontWeight: '400'},
  fabText: {fontSize: 14, color: COLORS.white, fontWeight: '700'},
});

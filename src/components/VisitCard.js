import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {COLORS} from '../constants';
import StatusBadge from './StatusBadge';

export default function VisitCard({visit, onRetry}) {
  const time = new Date(visit.createdAt).toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.nameBlock}>
          <Text style={styles.shopName}>{visit.shopName}</Text>
          <Text style={styles.time}>{time}</Text>
        </View>
        <StatusBadge status={visit.status} />
      </View>
      <Text style={styles.outcome}>{visit.outcome}</Text>
      {visit.notes ? <Text style={styles.notes} numberOfLines={3}>{visit.notes}</Text> : null}
      {visit.status === 'failed' ? (
        <View style={styles.retryRow}>
          <Text style={styles.errorText}>{visit.error || 'Could not sync this visit.'}</Text>
          <Pressable onPress={() => onRetry(visit.id)} hitSlop={8} accessibilityRole="button">
            <Text style={styles.retry}>Retry</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, padding: 16, marginBottom: 11},
  topRow: {flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12},
  nameBlock: {flex: 1},
  shopName: {fontSize: 16, fontWeight: '700', color: COLORS.ink},
  time: {marginTop: 4, fontSize: 12, color: COLORS.muted},
  outcome: {marginTop: 13, color: COLORS.greenDark, fontSize: 13, fontWeight: '600'},
  notes: {marginTop: 6, color: COLORS.muted, fontSize: 13, lineHeight: 19},
  retryRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 13, paddingTop: 11, gap: 12},
  errorText: {flex: 1, color: COLORS.red, fontSize: 12},
  retry: {color: COLORS.green, fontWeight: '700', fontSize: 13},
});

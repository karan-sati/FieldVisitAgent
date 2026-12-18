import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {COLORS} from '../constants';

const statusStyles = {
  pending: {label: 'Pending', color: COLORS.amber, background: COLORS.amberLight, dot: '#D39427'},
  synced: {label: 'Synced', color: COLORS.greenDark, background: COLORS.greenLight, dot: COLORS.green},
  failed: {label: 'Failed', color: COLORS.red, background: COLORS.redLight, dot: COLORS.red},
};

export default function StatusBadge({status}) {
  const item = statusStyles[status] || statusStyles.pending;
  return (
    <View style={[styles.badge, {backgroundColor: item.background}]}>
      <View style={[styles.dot, {backgroundColor: item.dot}]} />
      <Text style={[styles.label, {color: item.color}]}>{item.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 99, gap: 6},
  dot: {width: 6, height: 6, borderRadius: 3},
  label: {fontSize: 11, fontWeight: '700', letterSpacing: 0.2},
});

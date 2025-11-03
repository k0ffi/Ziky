import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

export default function ResponseScreen({ route }) {
  const { data } = route.params;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>JSON Response</Text>
      <Text selectable>{JSON.stringify(data, null, 2)}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
});

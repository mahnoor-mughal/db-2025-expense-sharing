import { View, Text, StyleSheet } from 'react-native';
import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>

      {/* App Bar */}
      <View style={styles.appBar}>
        <Text style={styles.appBarText}>Expense Sharing App</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>

        {/* Box 1 */}
        <View style={styles.box}>
          <Text style={styles.boxText}>Box 1: Your Groups</Text>
        </View>

        {/* Box 2 */}
        <View style={[styles.box, { backgroundColor: "#cceaff" }]}>
          <Text style={styles.boxText}>Box 2: Recent Expenses</Text>
        </View>

      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  /* App Bar */
  appBar: {
    width: "100%",
    padding: 20,
    backgroundColor: "#007bff",
    justifyContent: "center",
    alignItems: "center",
    elevation: 0, 
  },
  appBarText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  /* Main Content */
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },

  /* Boxes */
  box: {
    width: "85%",
    padding: 20,
    backgroundColor: "#ffd6d6",
    borderRadius: 10,
    alignItems: "center",
  },
  boxText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

import { View, Text, StyleSheet } from 'react-native';
import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>

      {/* App Bar */}
      <View style={styles.appBar}>
        <Text style={styles.appBarText}>WePay</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.welcomeText}>Welcome User</Text>

        {/* Balance */}
        <View style={styles.balanceBox}>
          <Text style={styles.boxText}>Balance</Text>
        </View>

        {/* owed and owe boxes */}
        <View style={styles.row}>
          <View style={[styles.debtBox, { backgroundColor: "#cceaff" }]}>
            <Text style={styles.boxText}>Debt</Text>
          </View>
          <View style={[styles.owedBox, { backgroundColor: "#8bbadcff" }]}>
            <Text style={styles.boxText}>Owed</Text>
          </View>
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
    backgroundColor: "#BAD6D1",
    justifyContent: "center",
    alignItems: "center",
    elevation: 0, 
  },
  appBarText: {
    color: "#060606ff",
    fontSize: 18,
    fontWeight: "bold",
  },

  welcomeText: {
    fontSize: 24,
    fontWeight: "600",
    textAlign: "left",
    justifyContent: "flex-start", // need ths to not be in center, but to the left
  },  

  /* Main Content */
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },

  // WIDGETS
  /* Row */
  row: {
    flexDirection: "row",
    width: "85%",
  },
  /* Balance box */
  balanceBox: {
    width: "85%",
    padding: 60,
    backgroundColor: "#DACBDB",
    borderRadius: 10,
    alignItems: "center",
  },
  boxText: {
    fontSize: 16,
    fontWeight: "600",
  },

  /* debt box */
  debtBox: {
    width: "50%",
    padding: 60,
    alignItems: "center",
    borderBottomLeftRadius: 10,
    borderTopLeftRadius: 10,

  },
  debtText: {
    fontSize: 16,
    fontWeight: "600",
  },

  /* owed box */
  owedBox: {
    width: "50%",
    padding: 60,
    borderBottomRightRadius: 10,
    borderTopRightRadius: 10,
    alignItems: "center",
  },
  owedText: {
    fontSize: 16,
    fontWeight: "600",
  },

});

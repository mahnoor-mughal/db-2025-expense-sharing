import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      
      {/* App Bar */}
      <View style={styles.appBar}>
        <Text style={styles.appBarText}>WePay</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        
        <Text style={styles.welcomeText}>Welcome, Username </Text>

        {/* Balance */}
        <View style={styles.balanceBox}>
          <Text style={styles.boxTitle}>Your Balance</Text>
          <Text style={styles.amount}>$0.00</Text>
        </View>

        {/* owed and owe boxes */}
        <View style={styles.row}>
          <View style={[styles.smallBox, { backgroundColor: "#cceaff" }]}>
            <Text style={styles.boxTitle}>You Owe</Text>
            <Text style={styles.subAmount}>$0.00</Text>
          </View>

          <View style={[styles.smallBox, { backgroundColor: "#8bbadc" }]}>
            <Text style={styles.boxTitle}>You’re Owed</Text>
            <Text style={styles.subAmount}>$0.00</Text>
          </View>
        </View>
      </View>

      {/* What’s New */}
    <View style={styles.whatsNewContainer}>

      {/* Pull Handle */}
      <View style={styles.pullHandle} />

      {/* Up Arrow */}
      <Ionicons name="chevron-up" size={26} color="#777" style={{ marginBottom: 10 }} />

      <Text style={styles.whatsNewTitle}>What's New</Text>
      <Text style={styles.whatsNewText}>
        No recent activity yet. Start by adding friends!
      </Text>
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
    paddingVertical: 20,
    backgroundColor: "#BAD6D1",
    justifyContent: "center",
    alignItems: "center",
  },
  appBarText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#060606",
  },

  /* Main Content */
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10, // small, because spacing is added in welcomeText
  },

  welcomeText: {
    fontSize: 24,
    fontWeight: "700",
    marginTop: 25,      // More space under AppBar
    marginBottom: 25,   // More space before boxes
  },

  /* Balance Box */
  balanceBox: {
    width: "100%",
    backgroundColor: "#DACBDB",
    borderRadius: 16,
    paddingVertical: 40,
    alignItems: "center",
    marginBottom: 20,
  },

  boxTitle: {
    fontSize: 18,
    fontWeight: "600",
  },

  amount: {
    fontSize: 36,
    fontWeight: "800",
    marginTop: 10,
  },

  /* Debt / Owed Boxes */
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  smallBox: {
    width: "48%",
    borderRadius: 16,
    paddingVertical: 40,
    alignItems: "center",
  },

  subAmount: {
    marginTop: 10,
    fontSize: 22,
    fontWeight: "700",
  },

  /* What's New Bottom Card */
  whatsNewContainer: {
    width: "100%",
    backgroundColor: "#bad6d175",
    padding: 25,
    paddingTop: 15,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    elevation: 0,
    alignItems: "center",
    minHeight: 160,        
  },

  /* The little pull-up bar */
  pullHandle: {
    width: 45,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#ccc",
    marginBottom: 6,
  },

  whatsNewTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 6,
  },

  whatsNewText: {
    color: "#555",
    textAlign: "center",
    fontSize: 15,
  },

});

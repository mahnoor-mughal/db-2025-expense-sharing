import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../contexts/AuthContext";
import expenseService from "../../services/expenseService";
import { useFocusEffect } from "@react-navigation/native";

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [balanceSummary, setBalanceSummary] = useState({
    total_you_owe: 0,
    total_youre_owed: 0,
    net_balance: 0
  });

  useEffect(() => {
    if (user) {
      loadBalanceSummary();
    }
  }, [user]);

  // Reload balance when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        loadBalanceSummary();
      }
    }, [user])
  );

  const loadBalanceSummary = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const summary = await expenseService.getBalanceSummary();
      setBalanceSummary(summary);
    } catch (error: any) {
      if (error.response?.status !== 401) {
        console.error('Failed to load balance summary:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => logout(),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* App Bar */}
      <View style={styles.appBar}>
        <Text style={styles.appBarText}>WePay</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="#060606" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
                <Text style={styles.welcomeText}>Welcome, {user?.username || 'User'} 👋</Text>

        {/* Balance */}
        <View style={styles.balanceBox}>
          <Text style={styles.boxTitle}>Your Balance</Text>
          <Text style={styles.amount}>
            Rs {loading ? '...' : Number(balanceSummary.net_balance).toFixed(0)}
          </Text>
        </View>

        {/* Owe / Owed Boxes */}
        <View style={styles.row}>
          <View style={[styles.smallBox, styles.oweBox]}>
            <Text style={styles.boxTitle}>You Owe</Text>
            <Text style={styles.subAmount}>
              Rs {loading ? '...' : Number(balanceSummary.total_you_owe).toFixed(0)}
            </Text>
          </View>

          <View style={[styles.smallBox, styles.owedBox]}>
            <Text style={styles.boxTitle}>You&apos;re Owed</Text>
            <Text style={styles.subAmount}>
              Rs {loading ? '...' : Number(balanceSummary.total_youre_owed).toFixed(0)}
            </Text>
          </View>
        </View>
      </View>

      {/* What's New */}
      <View style={styles.whatsNewContainer}>
        <View style={styles.pullHandle} />
        <Ionicons name="chevron-up" size={26} color="#777" style={{ marginBottom: 6 }} />

        <Text style={styles.whatsNewTitle}>What&apos;s New</Text>
        <Text style={styles.whatsNewText}>
          No recent activity yet.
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
  appBar: {
    width: "100%",
    paddingVertical: 22,
    backgroundColor: "#DACBDB",
    justifyContent: "center",
    alignItems: "center",
    elevation: 0,
  },
  appBarText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#060606",
    letterSpacing: 0.5,
  },
  logoutButton: {
    position: 'absolute',
    right: 20,
    padding: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  welcomeText: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 25,
  },
  balanceBox: {
    width: "100%",
    backgroundColor: "#BAD6D1",
    borderRadius: 20,
    paddingVertical: 45,
    alignItems: "center",
    marginBottom: 25,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  boxTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  amount: {
    fontSize: 38,
    fontWeight: "800",
    marginTop: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  smallBox: {
    width: "48%",
    borderRadius: 20,
    paddingVertical: 35,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  oweBox: {
    backgroundColor: "#cceaff",
  },
  owedBox: {
    backgroundColor: "#8bbadc",
  },
  subAmount: {
    marginTop: 8,
    fontSize: 22,
    fontWeight: "700",
  },
  whatsNewContainer: {
    width: "100%",
    backgroundColor: "#bad6d175",
    padding: 25,
    paddingTop: 15,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    alignItems: "center",
    minHeight: 165,
    elevation: 0,
  },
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
    lineHeight: 20,
  },
});

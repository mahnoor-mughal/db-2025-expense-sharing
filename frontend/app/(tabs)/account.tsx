import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

// Dummy transaction data
const dummyTransactions = [
  { id: 1, description: 'Dinner at Pizza Hut', amount: 2500, date: '2024-01-15', type: 'expense' },
  { id: 2, description: 'Movie tickets', amount: 1200, date: '2024-01-14', type: 'expense' },
  { id: 3, description: 'Received from Ali', amount: 3000, date: '2024-01-10', type: 'income' },
  { id: 4, description: 'Grocery shopping', amount: 4500, date: '2024-01-08', type: 'expense' },
  { id: 5, description: 'Fuel', amount: 3500, date: '2023-12-20', type: 'expense' },
  { id: 6, description: 'Coffee', amount: 500, date: '2023-11-15', type: 'expense' },
];

export default function AccountScreen() {
  const { user, logout } = useAuth();

  const [cardModalVisible, setCardModalVisible] = useState(false);
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  
  const [transactions] = useState(dummyTransactions);
  const [filterPeriod, setFilterPeriod] = useState('all'); // 'all', 'day', 'month', 'year'

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => logout() },
    ]);
  };

  const saveCard = () => {
    if (!cardHolder || !cardNumber || !expiry || !cvv) {
      Alert.alert('Missing Info', 'Please fill in all fields.');
      return;
    }

    Alert.alert('Success', 'Card saved successfully!');
    setCardModalVisible(false);

    setCardHolder('');
    setCardNumber('');
    setExpiry('');
    setCvv('');
  };

  const filterTransactions = () => {
    const now = new Date();
    
    if (filterPeriod === 'all') return transactions;
    
    return transactions.filter(transaction => {
      const txDate = new Date(transaction.date);
      
      if (filterPeriod === 'day') {
        return txDate.toDateString() === now.toDateString();
      } else if (filterPeriod === 'month') {
        return txDate.getMonth() === now.getMonth() && 
               txDate.getFullYear() === now.getFullYear();
      } else if (filterPeriod === 'year') {
        return txDate.getFullYear() === now.getFullYear();
      }
      
      return true;
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const filteredTransactions = filterTransactions();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* CUSTOM APP BAR */}
        <View style={styles.appBar}>
          <Text style={styles.appBarText}>Account</Text>
        </View>

        <View style={styles.content}>
          {/* PROFILE SECTION */}
          <View style={styles.profileSection}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={60} color="#676f77ff" />
            </View>
            <Text style={styles.username}>{user?.username}</Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>

          {/* PAYMENT */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Methods</Text>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => setCardModalVisible(true)}
            >
              <Ionicons name="card-outline" size={24} color="#598fb6ff" />
              <Text style={styles.menuText}>Add Card Details</Text>
              <Ionicons name="chevron-forward" size={24} color="#598fb6ff" />
            </TouchableOpacity>
          </View>

          {/* TRANSACTION LOG SECTION */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Transaction Log</Text>
            
            {/* Filter Buttons */}
            <View style={styles.filterContainer}>
              <TouchableOpacity 
                style={[styles.filterButton, filterPeriod === 'all' && styles.filterButtonActive]}
                onPress={() => setFilterPeriod('all')}
              >
                <Text style={[styles.filterText, filterPeriod === 'all' && styles.filterTextActive]}>
                  All
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.filterButton, filterPeriod === 'day' && styles.filterButtonActive]}
                onPress={() => setFilterPeriod('day')}
              >
                <Text style={[styles.filterText, filterPeriod === 'day' && styles.filterTextActive]}>
                  Day
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.filterButton, filterPeriod === 'month' && styles.filterButtonActive]}
                onPress={() => setFilterPeriod('month')}
              >
                <Text style={[styles.filterText, filterPeriod === 'month' && styles.filterTextActive]}>
                  Month
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.filterButton, filterPeriod === 'year' && styles.filterButtonActive]}
                onPress={() => setFilterPeriod('year')}
              >
                <Text style={[styles.filterText, filterPeriod === 'year' && styles.filterTextActive]}>
                  Year
                </Text>
              </TouchableOpacity>
            </View>

            {/* Transaction List */}
            <View style={styles.transactionList}>
              {filteredTransactions.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="receipt-outline" size={48} color="#ccc" />
                  <Text style={styles.emptyText}>No transactions found</Text>
                </View>
              ) : (
                filteredTransactions.map((transaction) => (
                  <View key={transaction.id} style={styles.transactionItem}>
                    <View style={styles.transactionIcon}>
                      <Ionicons 
                        name={transaction.type === 'expense' ? 'arrow-up-outline' : 'arrow-down-outline'} 
                        size={20} 
                        color={transaction.type === 'expense' ? '#E53935' : '#4CAF50'} 
                      />
                    </View>
                    <View style={styles.transactionDetails}>
                      <Text style={styles.transactionDescription}>{transaction.description}</Text>
                      <Text style={styles.transactionDate}>{formatDate(transaction.date)}</Text>
                    </View>
                    <Text style={[
                      styles.transactionAmount,
                      transaction.type === 'expense' ? styles.expenseAmount : styles.incomeAmount
                    ]}>
                      {transaction.type === 'expense' ? '-' : '+'}₨{transaction.amount}
                    </Text>
                  </View>
                ))
              )}
            </View>
          </View>

          {/* SETTINGS */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Settings</Text>

            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="notifications-outline" size={24} color="#598fb6ff" />
              <Text style={styles.menuText}>Notifications</Text>
              <Ionicons name="chevron-forward" size={24} color="#598fb6ff" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="lock-closed-outline" size={24} color="#598fb6ff" />
              <Text style={styles.menuText}>Privacy</Text>
              <Ionicons name="chevron-forward" size={24} color="#598fb6ff" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="help-circle-outline" size={24} color="#598fb6ff" />
              <Text style={styles.menuText}>Help & Support</Text>
              <Ionicons name="chevron-forward" size={24} color="#598fb6ff" />
            </TouchableOpacity>
          </View>

          {/* LOGOUT */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#E53935" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* CARD MODAL */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={cardModalVisible}
        onRequestClose={() => setCardModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Card</Text>

            <TextInput
              style={styles.input}
              placeholder="Cardholder Name"
              value={cardHolder}
              onChangeText={setCardHolder}
            />

            <TextInput
              style={styles.input}
              placeholder="Card Number"
              keyboardType="numeric"
              value={cardNumber}
              onChangeText={setCardNumber}
            />

            <TextInput
              style={styles.input}
              placeholder="Expiry (MM/YY)"
              value={expiry}
              onChangeText={setExpiry}
            />

            <TextInput
              style={styles.input}
              placeholder="CVV"
              secureTextEntry
              keyboardType="numeric"
              value={cvv}
              onChangeText={setCvv}
            />

            <TouchableOpacity style={styles.saveButton} onPress={saveCard}>
              <Text style={styles.saveButtonText}>Save Card</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setCardModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F9FA' },

  /* APP BAR */
  appBar: {
    width: "100%",
    paddingVertical: 22,
    backgroundColor: "#DACBDB",
    justifyContent: "center",
    alignItems: "center",
  },
  appBarText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#060606",
    letterSpacing: 0.5,
  },

  content: { flex: 1, padding: 20 },

  /* PROFILE CARD */
  profileSection: {
    alignItems: "center",
    paddingVertical: 25,
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 20,

    // SHADOW
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 60,
    backgroundColor: "#E0E0E0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,

    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  username: { fontSize: 22, fontWeight: "bold", color: "#000" },
  email: { fontSize: 14, color: "#000" },

  /* SECTIONS */
  section: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,

    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
    marginBottom: 12,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  menuText: { flex: 1, fontSize: 16, marginLeft: 12, color: "#000" },

  /* TRANSACTION LOG */
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#598fb6ff',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  filterTextActive: {
    color: '#fff',
  },
  transactionList: {
    gap: 12,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 13,
    color: '#666',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  expenseAmount: {
    color: '#E53935',
  },
  incomeAmount: {
    color: '#4CAF50',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
    color: '#999',
  },

  /* LOGOUT BUTTON */
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFEBEE",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E53935",

    elevation: 4,
    shadowColor: "#E53935",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#E53935",
    marginLeft: 6,
  },

  /* MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,

    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 16,
    textAlign: "center",
  },

  input: {
    backgroundColor: "#F5F5F5",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },

  saveButton: {
    backgroundColor: "#598fb6ff",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  closeButton: {
    padding: 12,
    alignItems: "center",
    marginTop: 10,
  },
  closeButtonText: {
    color: "#598fb6ff",
    fontWeight: "600",
    fontSize: 16,
  },
});
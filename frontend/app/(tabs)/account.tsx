import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import paymentService, { CardInfo } from '../../services/paymentService';
import expenseService, { Transaction } from '../../services/expenseService';

export default function AccountScreen() {
  const { user, logout } = useAuth();

  const [cardModalVisible, setCardModalVisible] = useState(false);
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  
  const [existingCard, setExistingCard] = useState<CardInfo | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadCardInfo();
      loadTransactions();
    }
  }, [user]);

  const loadCardInfo = async () => {
    try {
      const card = await paymentService.getCard();
      setExistingCard(card);
    } catch (error: any) {
      if (error.response?.status !== 401 && error.response?.status !== 404) {
        console.error('Error loading card:', error);
      }
    }
  };

  const loadTransactions = async () => {
    try {
      const data = await expenseService.getAllTransactions();
      setTransactions(data);
    } catch (error: any) {
      if (error.response?.status !== 401) {
        console.error('Error loading transactions:', error);
      }
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => logout() },
    ]);
  };

  const validateCardNumber = (number: string): boolean => {
    const cleaned = number.replace(/\s/g, '');
    return /^\d{16}$/.test(cleaned);
  };

  const validateCVV = (cvvValue: string): boolean => {
    return /^\d{3}$/.test(cvvValue);
  };

  const validateExpiry = (expiryValue: string): boolean => {
    if (!/^\d{2}\/\d{2}$/.test(expiryValue)) {
      return false;
    }
    
    const [month, year] = expiryValue.split('/').map(Number);
    
    // Validate month is between 1-12
    if (month < 1 || month > 12) {
      return false;
    }
    
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;
    
    // Card must not be expired (past or current month of past year)
    if (year < currentYear) {
      return false;
    }
    
    if (year === currentYear && month < currentMonth) {
      return false;
    }
    
    return true;
  };

  const saveCard = async () => {
    if (!cardholderName.trim()) {
      Alert.alert('Invalid Input', 'Please enter cardholder name.');
      return;
    }

    if (!validateCardNumber(cardNumber)) {
      Alert.alert('Invalid Card Number', 'Card number must be 16 digits.');
      return;
    }

    if (!validateExpiry(expiry)) {
      Alert.alert('Invalid Expiry', 'Card must have a valid future expiry date (MM/YY). Card cannot be expired.');
      return;
    }

    if (!validateCVV(cvv)) {
      Alert.alert('Invalid CVV', 'CVV must be 3 digits.');
      return;
    }

    setLoading(true);
    try {
      const cleanCardNumber = cardNumber.replace(/\s/g, '');
      const [month, year] = expiry.split('/');
      const expiryDate = `20${year}-${month}-01`;

      if (existingCard) {
        await paymentService.updateCard({
          cardNumber: cleanCardNumber,
          expiryDate,
          cvv,
        });
        Alert.alert('Success', 'Card updated successfully!');
      } else {
        await paymentService.addCard({
          cardNumber: cleanCardNumber,
          expiryDate,
          cvv,
        });
        Alert.alert('Success', 'Card added successfully!');
      }

      await loadCardInfo();
      setCardModalVisible(false);
      resetCardForm();
    } catch (error: any) {
      console.error('Save card error:', error);
      
      // Handle token expiration
      if (error.response?.status === 401) {
        Alert.alert(
          'Session Expired', 
          'Your session has expired. Please log in again.',
          [
            {
              text: 'OK',
              onPress: () => logout()
            }
          ]
        );
      } else {
        Alert.alert('Error', error.response?.data?.error || 'Failed to save card. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetCardForm = () => {
    setCardholderName('');
    setCardNumber('');
    setExpiry('');
    setCvv('');
  };

  const openCardModal = () => {
    if (existingCard) {
      const expiryDate = new Date(existingCard.expiry_date);
      const month = String(expiryDate.getMonth() + 1).padStart(2, '0');
      const year = String(expiryDate.getFullYear()).slice(-2);
      
      setCardNumber(existingCard.card_number.replace(/(\d{4})/g, '$1 ').trim());
      setExpiry(`${month}/${year}`);
      setCvv(existingCard.cvv);
      setCardholderName(''); // Don't store cardholder name in DB
    }
    setCardModalVisible(true);
  };

  const filterTransactions = () => {
    const now = new Date();
    
    if (filterPeriod === 'all') return transactions;
    
    return transactions.filter(transaction => {
      const txDate = new Date(transaction.paid_at);
      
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

  const getTransactionDescription = (transaction: Transaction) => {
    if (transaction.paid_by === user?.id) {
      return `Paid to ${transaction.paid_to_username}`;
    } else {
      return `Received from ${transaction.paid_by_username}`;
    }
  };

  const getTransactionType = (transaction: Transaction): 'expense' | 'income' => {
    return transaction.paid_by === user?.id ? 'expense' : 'income';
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
              onPress={openCardModal}
            >
              <Ionicons name="card-outline" size={24} color="#598fb6ff" />
              <Text style={styles.menuText}>
                {existingCard ? 'Update Card Details' : 'Add Card Details'}
              </Text>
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
                filteredTransactions.map((transaction) => {
                  const txType = getTransactionType(transaction);
                  const description = getTransactionDescription(transaction);
                  const groupInfo = transaction.group_name ? ` (${transaction.group_name})` : '';
                  
                  return (
                    <View key={transaction.trans_id} style={styles.transactionItem}>
                      <View style={styles.transactionIcon}>
                        <Ionicons 
                          name={txType === 'expense' ? 'arrow-up-outline' : 'arrow-down-outline'} 
                          size={20} 
                          color={txType === 'expense' ? '#E53935' : '#4CAF50'} 
                        />
                      </View>
                      <View style={styles.transactionDetails}>
                        <Text style={styles.transactionDescription}>{description}{groupInfo}</Text>
                        <Text style={styles.transactionDate}>{formatDate(transaction.paid_at)}</Text>
                      </View>
                      <Text style={[
                        styles.transactionAmount,
                        txType === 'expense' ? styles.expenseAmount : styles.incomeAmount
                      ]}>
                        {txType === 'expense' ? '-' : '+'}Rs {transaction.amount}
                      </Text>
                    </View>
                  );
                })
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
            <Text style={styles.modalTitle}>
              {existingCard ? 'Update Card' : 'Add Card'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Cardholder Name"
              value={cardholderName}
              onChangeText={setCardholderName}
            />

            <TextInput
              style={styles.input}
              placeholder="Card Number (16 digits)"
              keyboardType="numeric"
              value={cardNumber}
              onChangeText={(text) => {
                const cleaned = text.replace(/\s/g, '');
                const limited = cleaned.slice(0, 16);
                const formatted = limited.replace(/(\d{4})/g, '$1 ').trim();
                setCardNumber(formatted);
              }}
              maxLength={19}
            />

            <TextInput
              style={styles.input}
              placeholder="Expiry (MM/YY)"
              keyboardType="numeric"
              value={expiry}
              onChangeText={(text) => {
                const cleaned = text.replace(/\D/g, '');
                const limited = cleaned.slice(0, 4);
                if (limited.length >= 2) {
                  setExpiry(limited.slice(0, 2) + '/' + limited.slice(2));
                } else {
                  setExpiry(limited);
                }
              }}
              maxLength={5}
            />

            <TextInput
              style={styles.input}
              placeholder="CVV (3 digits)"
              secureTextEntry
              keyboardType="numeric"
              value={cvv}
              onChangeText={(text) => {
                const cleaned = text.replace(/\D/g, '');
                setCvv(cleaned.slice(0, 3));
              }}
              maxLength={3}
            />

            <TouchableOpacity 
              style={[styles.saveButton, loading && styles.saveButtonDisabled]} 
              onPress={saveCard}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>
                  {existingCard ? 'Update Card' : 'Save Card'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                setCardModalVisible(false);
                resetCardForm();
              }}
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
  saveButtonDisabled: {
    backgroundColor: "#ccc",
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
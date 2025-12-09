import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

export default function AccountScreen() {
  const { user, logout } = useAuth();

  const [cardModalVisible, setCardModalVisible] = useState(false);
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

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

  return (
    <SafeAreaView style={styles.container}>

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
    elevation: 6, // Android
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

    // slight shadow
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

    // SHADOW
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

    // SHADOW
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

    // SHADOW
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

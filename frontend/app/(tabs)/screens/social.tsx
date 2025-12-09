import React, { JSX, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Animated,
  ScrollView,
  Keyboard,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import userService from "@/services/userService";

interface Friend {
  friend_id: number;
  friend_name: string;
  friend_email: string;
  amountOwed?: number;
}

type SelectedEntity = { kind: "friend"; payload: Friend } | null;

export default function HomeScreen(): JSX.Element {
  const [showToast, setShowToast] = useState<boolean>(false);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [selected, setSelected] = useState<SelectedEntity>(null);
  const [amount, setAmount] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [showAddFriendModal, setShowAddFriendModal] = useState<boolean>(false);
  const [friendSearch, setFriendSearch] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAdding, setIsAdding] = useState<boolean>(false);

  const [friends, setFriends] = useState<Friend[]>([]);

  const toastOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadFriends();
  }, []);

  const loadFriends = async () => {
    setIsLoading(true);
    try {
      const fetchedFriends = await userService.getFriends();
      setFriends(fetchedFriends);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load friends');
      console.error('Load friends error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const showReminderToast = () => {
    setShowToast(true);
    Animated.timing(toastOpacity, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    setTimeout(() => {
      Animated.timing(toastOpacity, { toValue: 0, duration: 250, useNativeDriver: true }).start(() =>
        setShowToast(false)
      );
    }, 2000);
  };

  const sendReminder = (friend: Friend) => {
    showReminderToast();
  };

  const openSettleModal = (friend: Friend) => {
    setSelected({ kind: "friend", payload: friend });
    setAmount(friend.amountOwed != null ? String(friend.amountOwed) : "");
    setModalVisible(true);
  };

  const closeSettleModal = () => {
    setModalVisible(false);
    setSelected(null);
    setAmount("");
  };

  const handlePay = () => {
    closeSettleModal();
  };

  const handleAddFriend = async () => {
    if (!friendSearch.trim()) {
      Alert.alert('Error', 'Please enter a friend email');
      return;
    }

    setIsAdding(true);
    try {
      await userService.addFriend(friendSearch.trim());
      Alert.alert('Success', 'Friend added successfully');
      setFriendSearch('');
      setShowAddFriendModal(false);
      loadFriends(); // Reload friends list
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.error || 'Failed to add friend');
    } finally {
      setIsAdding(false);
    }
  };

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredFriends = useMemo(() => {
    if (!normalizedSearch) return friends;
    return friends.filter((f) => f.friend_name.toLowerCase().includes(normalizedSearch));
  }, [friends, normalizedSearch]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <Text style={styles.appBarText}>Friends</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#444" />
            <TextInput
              placeholder="Search friends"
              placeholderTextColor="#666"
              value={searchText}
              onChangeText={setSearchText}
              style={styles.searchInput}
              returnKeyType="search"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText("")} style={styles.clearBtn}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
          {/* Friends Header */}
          <View style={styles.headerRow}>
            <Text style={styles.listHeader}>Friends</Text>
            <TouchableOpacity onPress={() => setShowAddFriendModal(true)}>
              <Ionicons name="add-circle-outline" size={32} color="#333" />
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <View style={{ padding: 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#2196F3" />
            </View>
          ) : (
            <View style={styles.listCard}>
              {filteredFriends.length === 0 ? (
                <Text style={styles.emptyText}>
                  {searchText ? 'No friends found' : 'No friends yet. Add some friends to get started!'}
                </Text>
              ) : (
                filteredFriends.map((f) => (
                  <View key={String(f.friend_id)} style={styles.friendRow}>
                    <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                      <Ionicons name="person-circle-outline" size={28} color="#555" />
                      <View style={{ marginLeft: 10 }}>
                        <Text style={styles.listText}>{f.friend_name}</Text>
                        <Text style={styles.smallText}>{f.friend_email}</Text>
                        <Text style={styles.smallText}>
                          You owe: ₨ {Number(f.amountOwed ?? 0).toFixed(2)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.actionsRow}>
                      <TouchableOpacity style={styles.remindButton} onPress={() => sendReminder(f)}>
                        <Text style={styles.actionText}>Remind</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.settleButton} onPress={() => openSettleModal(f)}>
                        <Text style={styles.actionText}>Settle</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}
        </ScrollView>
      </View>

      {showToast && (
        <Animated.View style={[styles.toast, { opacity: toastOpacity }]}>
          <Text style={styles.toastText}>Reminder successfully sent</Text>
        </Animated.View>
      )}

      {/* Settle Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {selected ? `You owe ${selected.payload.friend_name}: ₨ ${Number(selected.payload.amountOwed ?? 0).toFixed(2)}` : "Settle"}
            </Text>
            <TextInput
              placeholder="Enter amount"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              style={styles.input}
            />
            <TouchableOpacity style={styles.payButton} onPress={handlePay}>
              <Text style={styles.payText}>Pay</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={closeSettleModal}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Friend Modal */}
      <Modal visible={showAddFriendModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add Friend</Text>
            <TextInput
              placeholder="Enter friend's email"
              value={friendSearch}
              onChangeText={setFriendSearch}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isAdding}
            />
            <TouchableOpacity
              style={[styles.payButton, isAdding && { backgroundColor: '#ccc' }]}
              onPress={handleAddFriend}
              disabled={isAdding}
            >
              {isAdding ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text style={styles.payText}>Add Friend</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowAddFriendModal(false)} disabled={isAdding}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F9FA" },

  appBar: { width: "100%", paddingVertical: 22, backgroundColor: "#DACBDB", justifyContent: "center", alignItems: "center" },
  appBarText: { color: "#060606", fontSize: 22, fontWeight: "bold" },

  content: { flex: 1, padding: 20, gap: 20 },

  searchRow: { width: "100%" },
  searchBar: {
    width: "100%",
    height: 48,
    backgroundColor: "#FFF",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 16, color: "#222" },
  clearBtn: { marginLeft: 6 },

  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },

  listHeader: { fontSize: 20, fontWeight: "700", color: "#333" },
  listCard: { backgroundColor: "#FFF", padding: 15, borderRadius: 14, gap: 12, marginTop: 8 },

  friendRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },

  listText: { fontSize: 16, color: "#222", fontWeight: "600" },
  smallText: { fontSize: 12, color: "#666" },

  actionsRow: { flexDirection: "row", gap: 10 },
  remindButton: { backgroundColor: "#DAA38F", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 10 },
  settleButton: { backgroundColor: "#BAD6D1", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 10 },
  actionText: { fontSize: 14, color: "#000" },
  emptyText: { color: "#999", paddingVertical: 8, textAlign: "center" },

  toast: { position: "absolute", bottom: 30, left: 20, right: 20, padding: 12, backgroundColor: "#333", borderRadius: 10 },
  toastText: { color: "#fff", textAlign: "center" },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", alignItems: "center" },
  modalBox: { width: "80%", backgroundColor: "#FFF", padding: 20, borderRadius: 14, alignItems: "center", gap: 15 },
  modalTitle: { fontSize: 16, fontWeight: "700", color: "#222", textAlign: "center" },
  input: { width: "100%", padding: 10, borderWidth: 1, borderColor: "#CCC", borderRadius: 10, fontSize: 16 },
  payButton: { width: "100%", backgroundColor: "#DAA38F", padding: 12, borderRadius: 10, alignItems: "center" },
  payText: { color: "#000", fontSize: 16, fontWeight: "700" },
  cancelText: { marginTop: 10, color: "#666" },
});

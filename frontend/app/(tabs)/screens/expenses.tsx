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
  FlatList,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

interface Friend {
  id: string;
  name: string;
  amountOwed?: number;
  status?: "approved" | "pending";
}

interface Expense {
  id: string;
  description: string;
  amount: number;
}

interface Group {
  id: string;
  name: string;
  members: Friend[];
  expenses: Expense[];
}

interface SelectedEntity {
  kind: "friend" | "group";
  payload: Friend | Group;
}

export default function ExpensesScreen(): JSX.Element {
  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>("");
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [selected, setSelected] = useState<SelectedEntity | null>(null);
  const [amount, setAmount] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [showAddFriendModal, setShowAddFriendModal] = useState<boolean>(false);
  const [showAddGroupModal, setShowAddGroupModal] = useState<boolean>(false);
  const [addingExpense, setAddingExpense] = useState<boolean>(false);

  const [newGroupName, setNewGroupName] = useState<string>("");
  const [newGroupMembers, setNewGroupMembers] = useState<Set<string>>(new Set());
  const [newExpenseDesc, setNewExpenseDesc] = useState<string>("");
  const [newExpenseAmount, setNewExpenseAmount] = useState<string>("");

  const [friends, setFriends] = useState<Friend[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);

  const toastOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setFriends([
      { id: "1", name: "Aabeerah", amountOwed: 250 },
      { id: "2", name: "Mahnoor", amountOwed: 450 },
      { id: "3", name: "Saad", amountOwed: 0 },
    ]);
  }, []);

  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    Animated.timing(toastOpacity, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    setTimeout(() => {
      Animated.timing(toastOpacity, { toValue: 0, duration: 250, useNativeDriver: true }).start(() =>
        setShowToast(false)
      );
    }, 2000);
  };

  const filteredFriends = useMemo(() => {
    const norm = searchText.trim().toLowerCase();
    if (!norm) return friends;
    return friends.filter((f) => f.name.toLowerCase().includes(norm));
  }, [friends, searchText]);

  const filteredGroups = useMemo(() => {
    const norm = searchText.trim().toLowerCase();
    if (!norm) return groups;
    return groups.filter(
      (g) => g.name.toLowerCase().includes(norm) || g.members.some((m) => m.name.toLowerCase().includes(norm))
    );
  }, [groups, searchText]);

  const toggleGroupMember = (id: string) => {
    const newSet = new Set(newGroupMembers);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setNewGroupMembers(newSet);
  };

  const openGroupModal = (group: Group) => {
    setSelected({ kind: "group", payload: group });
    setAddingExpense(false);
    setModalVisible(true);
  };

  const closeModal = () => {
    setSelected(null);
    setModalVisible(false);
    setAddingExpense(false);
    setNewExpenseAmount("");
    setNewExpenseDesc("");
  };

  const handleAddExpense = () => {
    if (!selected || selected.kind !== "group") return;
    const group = selected.payload as Group;
    const expense: Expense = {
      id: Math.random().toString(),
      description: newExpenseDesc,
      amount: Number(newExpenseAmount),
    };
    const updatedGroups = groups.map((g) =>
      g.id === group.id ? { ...g, expenses: [...g.expenses, expense] } : g
    );
    setGroups(updatedGroups);
    setAddingExpense(false);
    setNewExpenseAmount("");
    setNewExpenseDesc("");
    showToastMessage("Expense added!");
  };

  const handleCreateGroup = () => {
    const members = friends.filter((f) => newGroupMembers.has(f.id));
    const newGroup: Group = {
      id: Math.random().toString(),
      name: newGroupName,
      members,
      expenses: [],
    };
    setGroups([...groups, newGroup]);
    setNewGroupName("");
    setNewGroupMembers(new Set());
    setShowAddGroupModal(false);
    showToastMessage("Group created!");
  };

  const handleDeleteGroup = (id: string) => {
    const confirmed = confirm("Are you sure you want to delete this group?");
    if (confirmed) {
      setGroups(groups.filter((g) => g.id !== id));
      showToastMessage("Group deleted!");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <Text style={styles.appBarText}>Expenses</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#444" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search friends or groups"
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText("")}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
          {/* Add Group */}
          <TouchableOpacity style={styles.createGroupButton} onPress={() => setShowAddGroupModal(true)}>
            <Text style={{ color: "#fff", fontWeight: "700" }}>+ Create Group</Text>
          </TouchableOpacity>

          {/* Groups */}
          {filteredGroups.map((g) => (
            <View key={g.id} style={styles.groupCard}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={styles.groupTitle}>{g.name}</Text>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <TouchableOpacity style={styles.addExpenseButton} onPress={() => openGroupModal(g)}>
                    <Text style={{ color: "#fff", fontWeight: "700" }}>+ Add Expense</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => handleDeleteGroup(g.id)}>
                    <Ionicons name="trash-outline" size={24} color="#DA4444" />
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.groupMembers}>Members: {g.members.map((f) => f.name).join(", ")}</Text>

              {g.expenses.length > 0 && (
                <View style={{ marginTop: 10 }}>
                  {g.expenses.slice(-2).map((e) => (
                    <Text key={e.id} style={styles.expenseItem}>
                      {e.description}: ₨ {e.amount}
                    </Text>
                  ))}
                  {g.expenses.length > 2 && (
                    <Text style={{ color: "#999", fontSize: 12 }}>+ {g.expenses.length - 2} more</Text>
                  )}
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Add Expense Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              Add Expense to {selected?.payload && (selected.payload as Group).name}
            </Text>

            {addingExpense ? (
              <>
                <TextInput
                  placeholder="Description"
                  style={styles.input}
                  value={newExpenseDesc}
                  onChangeText={setNewExpenseDesc}
                />
                <TextInput
                  placeholder="Amount"
                  keyboardType="numeric"
                  style={styles.input}
                  value={newExpenseAmount}
                  onChangeText={setNewExpenseAmount}
                />
                <TouchableOpacity style={styles.payButton} onPress={handleAddExpense}>
                  <Text style={styles.payText}>Add Expense</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity style={styles.addExpenseButtonModal} onPress={() => setAddingExpense(true)}>
                <Text style={{ color: "#fff", fontWeight: "700" }}>+ Add Expense</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity onPress={closeModal}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Create Group Modal */}
      <Modal visible={showAddGroupModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Create Group</Text>
            <TextInput
              placeholder="Group Name"
              style={styles.input}
              value={newGroupName}
              onChangeText={setNewGroupName}
            />
            <Text style={{ fontWeight: "700", marginVertical: 10 }}>Select Members</Text>
            <FlatList
              data={friends}
              keyExtractor={(item) => item.id}
              style={{ maxHeight: 150, width: "100%" }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    paddingVertical: 8,
                    paddingHorizontal: 10,
                    backgroundColor: newGroupMembers.has(item.id) ? "#BAD6D1" : "#EEE",
                    marginBottom: 4,
                    borderRadius: 8,
                  }}
                  onPress={() => toggleGroupMember(item.id)}
                >
                  <Text>{item.name}</Text>
                  {newGroupMembers.has(item.id) && <Ionicons name="checkmark" size={20} color="#000" />}
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.payButton} onPress={handleCreateGroup}>
              <Text style={styles.payText}>Create Group</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowAddGroupModal(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Toast */}
      {showToast && (
        <Animated.View style={[styles.toast, { opacity: toastOpacity }]}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F9FA" },
  appBar: { width: "100%", padding: 20, backgroundColor: "#BAD6D1", justifyContent: "center", alignItems: "center" },
  appBarText: { color: "#060606", fontSize: 20, fontWeight: "700" },
  content: { flex: 1, padding: 20, gap: 20 },
  searchBar: {
    width: "100%",
    height: 48,
    backgroundColor: "#FFF",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 10,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 16, color: "#222" },
  groupCard: { backgroundColor: "#FFF", padding: 15, borderRadius: 14, marginBottom: 12, gap: 6 },
  groupTitle: { fontSize: 18, fontWeight: "700", color: "#222" },
  groupMembers: { fontSize: 14, color: "#666", marginTop: 4 },
  expenseItem: { fontSize: 14, color: "#333", marginTop: 2 },
  addExpenseButton: { backgroundColor: "#DAA38F", padding: 8, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  addExpenseButtonModal: { width: "100%", backgroundColor: "#DAA38F", padding: 12, borderRadius: 10, alignItems: "center", marginBottom: 10 },
  createGroupButton: { backgroundColor: "#BAD6D1", padding: 12, borderRadius: 12, alignItems: "center", marginBottom: 15 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", alignItems: "center" },
  modalBox: { width: "80%", backgroundColor: "#FFF", padding: 20, borderRadius: 14, alignItems: "center", gap: 15 },
  modalTitle: { fontSize: 16, fontWeight: "700", color: "#222", textAlign: "center" },
  input: { width: "100%", padding: 10, borderWidth: 1, borderColor: "#CCC", borderRadius: 10, fontSize: 16 },
  payButton: { width: "100%", backgroundColor: "#DAA38F", padding: 12, borderRadius: 10, alignItems: "center" },
  payText: { color: "#000", fontSize: 16, fontWeight: "700" },
  cancelText: { marginTop: 10, color: "#666" },
  toast: { position: "absolute", bottom: 30, left: 20, right: 20, padding: 12, backgroundColor: "#333", borderRadius: 10 },
  toastText: { color: "#fff", textAlign: "center" },
});

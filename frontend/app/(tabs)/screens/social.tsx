import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen() {
  // Temporary sample data (replace with API later)
  const friends = [
    { id: '1', name: 'Aabeerah' },
    { id: '2', name: 'Mahnoor' },
    { id: '3', name: 'Saad' },
  ];

  const groups = [
    { id: '1', name: 'DB gang' },
    { id: '2', name: 'Carpool' },
  ];

  return (
    <SafeAreaView style={styles.container}>

      {/* App Bar */}
      <View style={styles.appBar}>
        <Text style={styles.appBarText}>WePay</Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#666" />
          <Text style={styles.searchText}>Search Friends and Groups</Text>
        </View>

        {/* Actions Card */}
        <View style={styles.card}>
          {/* Add Friends */}
          <View style={styles.row}>
            <Text style={styles.sectionTitle}>Add Friends</Text>
            <TouchableOpacity style={styles.plusButton}>
              <Ionicons name="add" size={22} color="#000000ff" />
            </TouchableOpacity>
          </View>

          <View style={styles.divider}></View>

          {/* Create Group */}
          <View style={styles.row}>
            <Text style={styles.sectionTitle}>Create Group</Text>
            <TouchableOpacity style={styles.plusButton}>
              <Ionicons name="add" size={22} color="#000000ff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Friends List */}
        <Text style={styles.listHeader}>Friends</Text>
        <View style={styles.listCard}>
          {friends.map((f) => (
            <View key={f.id} style={styles.listItem}>
              <Ionicons name="person-circle-outline" size={28} color="#555" />
              <Text style={styles.listText}>{f.name}</Text>
            </View>
          ))}
        </View>

        {/* Groups List */}
        <Text style={styles.listHeader}>Groups</Text>
        <View style={styles.listCard}>
          {groups.map((g) => (
            <View key={g.id} style={styles.listItem}>
              <Ionicons name="people-circle-outline" size={28} color="#555" />
              <Text style={styles.listText}>{g.name}</Text>
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F9FA" },

  appBar: {
    width: "100%",
    padding: 20,
    backgroundColor: "#BAD6D1",
    justifyContent: "center",
    alignItems: "center",
    elevation: 0,
  },
  appBarText: {
    color: "#060606",
    fontSize: 20,
    fontWeight: "700",
  },

  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 20,
  },

  searchBar: {
    width: "100%",
    height: 48,
    backgroundColor: "#FFF",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    gap: 10,
  },
  searchText: { color: "#666", fontSize: 16 },

  card: {
    backgroundColor: "#FFF",
    padding: 18,
    borderRadius: 16,
    gap: 16,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 18, fontWeight: "600", color: "#222" },

  plusButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#DAA38F",
    justifyContent: "center",
    alignItems: "center",
  },
  divider: { height: 1, backgroundColor: "#EEE", width: "100%" },

  /* Lists */
  listHeader: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 10,
    color: "#333",
  },

  listCard: {
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 14,
    gap: 12,
  },

  listItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  listText: {
    fontSize: 16,
    color: "#222",
  },
});

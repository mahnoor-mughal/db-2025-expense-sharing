import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Dummy data for testing
const dummyGroups = [
  { group_id: 1, group_name: 'Friends', description: 'Trip to Lahore', members: ['Alice', 'Bob', 'Charlie'] },
  { group_id: 2, group_name: 'Family', description: 'Weekly groceries', members: ['Mom', 'Dad'] },
];

export default function ExpensesScreen() {
  const [groups, setGroups] = useState(dummyGroups);
  const [groupModalVisible, setGroupModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [expenseModalVisible, setExpenseModalVisible] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);

  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [members, setMembers] = useState(['']);
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDesc, setExpenseDesc] = useState('');

  const createGroup = () => {
    if (!groupName.trim()) return Alert.alert('Enter group name');
    const filteredMembers = members.filter(m => m.trim() !== '');
    if (filteredMembers.length === 0) return Alert.alert('Add at least one member');
    
    setGroups(prev => [
      ...prev,
      { group_id: Date.now(), group_name: groupName, description: groupDesc, members: filteredMembers },
    ]);
    setGroupModalVisible(false);
    setGroupName('');
    setGroupDesc('');
    setMembers(['']);
  };

  const openEditGroup = (group: any) => {
    setSelectedGroup(group);
    setGroupName(group.group_name);
    setGroupDesc(group.description || '');
    setMembers(group.members);
    setEditModalVisible(true);
  };

  const updateGroup = () => {
    if (!groupName.trim()) return Alert.alert('Enter group name');
    const filteredMembers = members.filter(m => m.trim() !== '');
    if (filteredMembers.length === 0) return Alert.alert('Add at least one member');
    
    setGroups(prev => prev.map(g => 
      g.group_id === selectedGroup.group_id 
        ? { ...g, group_name: groupName, description: groupDesc, members: filteredMembers }
        : g
    ));
    setEditModalVisible(false);
    setGroupName('');
    setGroupDesc('');
    setMembers(['']);
    setSelectedGroup(null);
  };

  const deleteGroup = (groupId: number) => {
    Alert.alert(
      'Delete Group',
      'Are you sure you want to delete this group?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => setGroups(prev => prev.filter(g => g.group_id !== groupId))
        }
      ]
    );
  };

  const openAddExpense = (group: any) => {
    setSelectedGroup(group);
    setExpenseModalVisible(true);
    setExpenseAmount('');
    setExpenseDesc('');
  };

  const addExpense = () => {
    if (!expenseAmount || !expenseDesc) return Alert.alert('Fill all fields');
    Alert.alert('Expense Added', `₨${expenseAmount} added to ${selectedGroup.group_name}`);
    setExpenseModalVisible(false);
  };

  const addMemberField = () => {
    setMembers(prev => [...prev, '']);
  };

  const updateMember = (index: number, value: string) => {
    const updated = [...members];
    updated[index] = value;
    setMembers(updated);
  };

  const removeMemberField = (index: number) => {
    if (members.length > 1) {
      setMembers(prev => prev.filter((_, i) => i !== index));
    }
  };

  const renderMemberTile = (member: string) => (
    <View style={styles.memberTile} key={member}>
      <Ionicons name="person-circle-outline" size={36} color="#598fb6ff" />
      <Text style={{ marginTop: 4 }}>{member}</Text>
      <Text style={{ fontSize: 12, color: '#666' }}>Split: ₨{(parseFloat(expenseAmount || '0') / selectedGroup.members.length).toFixed(2)}</Text>
      <Text style={{ fontSize: 12, color: '#4CAF50' }}>Paid: No</Text>
    </View>
  );

  const renderGroup = ({ item }: { item: any }) => (
    <View style={styles.groupCard}>
      <View style={styles.groupHeader}>
        <View style={styles.groupIcon}>
          <Ionicons name="people" size={24} color="#2196F3" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.groupName}>{item.group_name}</Text>
          {item.description ? <Text style={styles.groupDesc}>{item.description}</Text> : null}
        </View>
        <TouchableOpacity style={styles.editButton} onPress={() => openEditGroup(item)}>
          <Ionicons name="pencil-outline" size={18} color="#598fb6ff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.addExpenseButton} onPress={() => openAddExpense(item)}>
          <Text style={styles.addExpenseButtonText}>Add Expense</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => deleteGroup(item.group_id)}>
          <Ionicons name="trash-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* App Bar */}
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>Expenses</Text>
      </View>

      {/* Create Groups Header */}
      <View style={styles.createGroupsHeader}>
        <Text style={styles.createGroupsText}>Create Groups</Text>
        <TouchableOpacity 
          style={styles.addButton} 
          onPress={() => {
            setGroupModalVisible(true);
            setMembers(['']);
          }}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={groups}
        renderItem={renderGroup}
        keyExtractor={(item) => String(item.group_id)}
        contentContainerStyle={{ padding: 16 }}
      />

      {/* Create Group Modal */}
      <Modal visible={groupModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Group</Text>
              <TouchableOpacity onPress={() => setGroupModalVisible(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Group Name"
              value={groupName}
              onChangeText={setGroupName}
            />
            <TextInput
              style={[styles.input, { height: 80 }]}
              placeholder="Description"
              value={groupDesc}
              onChangeText={setGroupDesc}
              multiline
            />
            
            {/* Members Section */}
            <View style={styles.membersSection}>
              <View style={styles.membersSectionHeader}>
                <Text style={styles.membersSectionTitle}>Members</Text>
                <TouchableOpacity onPress={addMemberField} style={styles.addMemberButton}>
                  <Ionicons name="person-add-outline" size={18} color="#598fb6ff" />
                  <Text style={styles.addMemberText}>Add Member</Text>
                </TouchableOpacity>
              </View>
              
              <ScrollView style={{ maxHeight: 200 }}>
                {members.map((member, index) => (
                  <View key={index} style={styles.memberInputRow}>
                    <TextInput
                      style={styles.memberInput}
                      placeholder={`Member ${index + 1} name`}
                      value={member}
                      onChangeText={(value) => updateMember(index, value)}
                    />
                    {members.length > 1 && (
                      <TouchableOpacity 
                        style={styles.removeMemberButton} 
                        onPress={() => removeMemberField(index)}
                      >
                        <Ionicons name="close" size={20} color="#fff" />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </ScrollView>
            </View>

            <TouchableOpacity style={styles.createButton} onPress={createGroup}>
              <Text style={styles.createButtonText}>Create Group</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Group Modal */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Group</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Group Name"
              value={groupName}
              onChangeText={setGroupName}
            />
            <TextInput
              style={[styles.input, { height: 80 }]}
              placeholder="Description"
              value={groupDesc}
              onChangeText={setGroupDesc}
              multiline
            />
            
            {/* Members Section */}
            <View style={styles.membersSection}>
              <View style={styles.membersSectionHeader}>
                <Text style={styles.membersSectionTitle}>Members</Text>
                <TouchableOpacity onPress={addMemberField} style={styles.addMemberButton}>
                  <Ionicons name="person-add-outline" size={18} color="#598fb6ff" />
                  <Text style={styles.addMemberText}>Add Member</Text>
                </TouchableOpacity>
              </View>
              
              <ScrollView style={{ maxHeight: 200 }}>
                {members.map((member, index) => (
                  <View key={index} style={styles.memberInputRow}>
                    <TextInput
                      style={styles.memberInput}
                      placeholder={`Member ${index + 1} name`}
                      value={member}
                      onChangeText={(value) => updateMember(index, value)}
                    />
                    {members.length > 1 && (
                      <TouchableOpacity 
                        style={styles.removeMemberButton} 
                        onPress={() => removeMemberField(index)}
                      >
                        <Ionicons name="close" size={20} color="#fff" />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </ScrollView>
            </View>

            <TouchableOpacity style={styles.createButton} onPress={updateGroup}>
              <Text style={styles.createButtonText}>Update Group</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Expense Modal */}
      <Modal visible={expenseModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Expense - {selectedGroup?.group_name}</Text>
              <TouchableOpacity onPress={() => setExpenseModalVisible(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>
            <View style={styles.curvedTop}>
              <Text style={{ fontSize: 18, color: '#fff', fontWeight: '600', marginBottom: 8 }}>Total Amount</Text>
              <Text style={{ fontSize: 32, color: '#fff', fontWeight: 'bold' }}>₨{expenseAmount || '0.00'}</Text>
            </View>
            <ScrollView style={{ marginTop: 16 }}>
              <TextInput
                style={styles.input}
                placeholder="Description"
                value={expenseDesc}
                onChangeText={setExpenseDesc}
              />
              <TextInput
                style={styles.input}
                placeholder="Amount"
                value={expenseAmount}
                onChangeText={setExpenseAmount}
                keyboardType="decimal-pad"
              />
              <Text style={{ marginVertical: 12, fontWeight: '600' }}>Members</Text>
              <View style={styles.memberContainer}>
                {selectedGroup?.members.map(renderMemberTile)}
              </View>
              <TouchableOpacity style={styles.createButton} onPress={addExpense}>
                <Text style={styles.createButtonText}>Add Expense</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  appBar: { 
    backgroundColor: '#DACBDB', 
    paddingVertical: 22, 
    borderBottomWidth: 1, 
    borderBottomColor: '#e0e0e0',
    alignItems: 'center'
  },
  appBarTitle: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    color: '#333' 
  },
  createGroupsHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 20, 
    backgroundColor: '#fff', 
    borderBottomWidth: 1, 
    borderBottomColor: '#e0e0e0' 
  },
  createGroupsText: { 
    fontSize: 20, 
    fontWeight: '600', 
    color: '#333' 
  },
  addButton: { 
    backgroundColor: '#598fb6ff', 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  groupCard: { 
    backgroundColor: '#fff', 
    borderRadius: 12, 
    padding: 16, 
    marginBottom: 12, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 4, 
    elevation: 3 
  },
  groupHeader: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  groupIcon: { 
    width: 48, 
    height: 48, 
    borderRadius: 24, 
    backgroundColor: '#E3F2FD', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 12 
  },
  groupName: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#333' 
  },
  groupDesc: { 
    fontSize: 14, 
    color: '#666' 
  },
  editButton: {
    backgroundColor: '#E3F2FD',
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8
  },
  addExpenseButton: {
    backgroundColor: '#dacbdb88',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8
  },
  addExpenseButtonText: {
    color: '#000000ff',
    fontSize: 14,
    fontWeight: '600'
  },
  deleteButton: {
    backgroundColor: '#f44336',
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'flex-end' 
  },
  modalContent: { 
    backgroundColor: '#fff', 
    borderTopLeftRadius: 20, 
    borderTopRightRadius: 20, 
    padding: 24, 
    maxHeight: '80%' 
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  modalTitle: { 
    fontSize: 20, 
    fontWeight: 'bold'
  },
  input: { 
    backgroundColor: '#f5f5f5', 
    borderRadius: 8, 
    padding: 12, 
    fontSize: 16, 
    borderWidth: 1, 
    borderColor: '#e0e0e0', 
    marginBottom: 12 
  },
  membersSection: {
    marginBottom: 16
  },
  membersSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  membersSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333'
  },
  addMemberButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  addMemberText: {
    color: '#000000ff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4
  },
  memberInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8
  },
  memberInput: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0'
  },
  removeMemberButton: {
    backgroundColor: '#f44336',
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  createButton: { 
    backgroundColor: '#598fb6ff', 
    borderRadius: 8, 
    padding: 16, 
    alignItems: 'center', 
    marginTop: 12 
  },
  createButtonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: '600' 
  },
  curvedTop: { 
    backgroundColor: '#DACBDB', 
    padding: 16, 
    borderRadius: 16, 
    alignItems: 'center' 
  },
  memberContainer: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between' 
  },
  memberTile: { 
    width: '48%', 
    backgroundColor: '#f5f5f5', 
    padding: 12, 
    borderRadius: 12, 
    marginBottom: 12, 
    alignItems: 'center', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 3, 
    elevation: 2 
  },
});
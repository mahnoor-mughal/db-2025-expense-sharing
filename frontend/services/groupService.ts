import api from './api';

export interface Group {
  group_id: number;
  group_name: string;
  description: string;
  created_at: string;
  created_by: number;
}

export interface GroupMember {
  user_id: number;
  username: string;
  email: string;
}

class GroupService {
  // Create new group
  async createGroup(groupName: string, description?: string, memberEmails?: string[]): Promise<void> {
    await api.post('/groups', { groupName, description, memberEmails });
  }

  // Get user's groups
  async getUserGroups(): Promise<Group[]> {
    const response = await api.get('/groups');
    return response.data.groups || [];
  }

  // Get group members
  async getGroupMembers(groupId: number): Promise<GroupMember[]> {
    const response = await api.get(`/groups/${groupId}/members`);
    return response.data.members || [];
  }

  // Edit group
  async editGroup(
    groupId: number,
    data: { groupName?: string; userIds?: number[]; action?: 'ADD' | 'REMOVE' }
  ): Promise<void> {
    await api.put(`/groups/${groupId}`, data);
  }

  // Delete group
  async deleteGroup(groupId: number): Promise<void> {
    await api.delete(`/groups/${groupId}`);
  }
}

export default new GroupService();

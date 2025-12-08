import api from './api';

export interface Friend {
  friend_id: number;
  friend_name: string;
  friend_email: string;
}

class UserService {
  // Get user's friends
  async getFriends(): Promise<Friend[]> {
    const response = await api.get('/users/friends');
    return response.data.friends || [];
  }

  // Add friend by email
  async addFriend(friendEmail: string): Promise<void> {
    await api.post('/users/friends', { friendEmail });
  }

  // Remove friend by email
  async removeFriend(friendEmail: string): Promise<void> {
    await api.delete('/users/friends', { data: { friendEmail } });
  }
}

export default new UserService();

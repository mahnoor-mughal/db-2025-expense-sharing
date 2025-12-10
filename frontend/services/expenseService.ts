import api from './api';

export interface Expense {
  expense_id: number;
  group_id: number;
  group_name?: string;
  amount: number;
  paid_by: number;
  payer_name?: string;
  description: string;
  created_at?: string;
  expense_date?: string;
}

export interface Balance {
  user_id: number;
  username: string;
  amount_owed: number;
}

export interface BalanceSummary {
  total_you_owe: number;
  total_youre_owed: number;
  net_balance: number;
}

export interface Transaction {
  trans_id: number;
  paid_by: number;
  paid_by_username: string;
  paid_to: number;
  paid_to_username: string;
  amount: number;
  paid_at: string;
  group_id: number;
  group_name: string;
}

class ExpenseService {
  // Add new expense
  async addExpense(groupId: number, amount: number, description?: string): Promise<number> {
    const response = await api.post('/expenses', { groupId, amount, description });
    return response.data.expenseId;
  }

  // Get all expenses in a group
  async getGroupExpenses(groupId: number): Promise<Expense[]> {
    const response = await api.get(`/expenses/group/${groupId}`);
    return response.data.expenses || [];
  }

  // Get all user's expenses across all groups
  async getAllUserExpenses(): Promise<Expense[]> {
    const response = await api.get('/expenses/all');
    return response.data.expenses || [];
  }

  // Get user's expenses in a group
  async getUserExpenses(groupId: number): Promise<Expense[]> {
    const response = await api.get(`/expenses/user/${groupId}`);
    return response.data.expenses || [];
  }

  // Get user's balance in a group
  async getUserBalance(groupId: number): Promise<Balance[]> {
    const response = await api.get(`/expenses/balance/${groupId}`);
    return response.data.balances || [];
  }

  // Get all balances in a group
  async getGroupBalances(groupId: number): Promise<Balance[]> {
    const response = await api.get(`/expenses/balances/${groupId}`);
    return response.data.balances || [];
  }

  // Get overall balance summary
  async getBalanceSummary(): Promise<BalanceSummary> {
    const response = await api.get('/expenses/summary');
    return response.data.summary || { 
      total_you_owe: 0, 
      total_youre_owed: 0, 
      net_balance: 0 
    };
  }

  // Get all transactions for user
  async getAllTransactions(): Promise<Transaction[]> {
    const response = await api.get('/expenses/transactions');
    return response.data.transactions || [];
  }

  // Edit expense
  async editExpense(expenseId: number, amount?: number, description?: string): Promise<void> {
    await api.put(`/expenses/${expenseId}`, { amount, description });
  }

  // Delete expense
  async deleteExpense(expenseId: number): Promise<void> {
    await api.delete(`/expenses/${expenseId}`);
  }
}

export default new ExpenseService();

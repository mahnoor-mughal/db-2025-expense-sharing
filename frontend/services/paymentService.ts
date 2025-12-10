import api from './api';

export interface CardInfo {
  card_id: number;
  card_number: string;
  expiry_date: string;
  cvv: string;
  created_at: string;
}

export interface AddCardRequest {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
}

class PaymentService {
  async addCard(cardData: AddCardRequest): Promise<{ message: string }> {
    const response = await api.post('/payments', cardData);
    return response.data;
  }

  async updateCard(cardData: AddCardRequest): Promise<{ message: string }> {
    const response = await api.put('/payments', cardData);
    return response.data;
  }

  async getCard(): Promise<CardInfo | null> {
    try {
      const response = await api.get('/payments');
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }
}

export default new PaymentService();

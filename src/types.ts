export interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'win' | 'loss';
  amount: number;
  method?: string;
  status: 'pending' | 'success' | 'failed';
  date: string;
}

export interface Game {
  id: string;
  title: string;
  category: 'slots' | 'live' | 'sports' | 'hot';
  image: string;
  featured?: boolean;
  tag?: string;
  multiplier?: string;
}

export interface Winner {
  id: string;
  username: string;
  amount: number;
  game: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'support';
  text: string;
  timestamp: string;
}

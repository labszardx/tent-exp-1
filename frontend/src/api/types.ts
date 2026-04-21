// Type definitions mirroring the Tent OpenAPI spec.

export type CategoryEnum =
  | 'FOOD' | 'TRAVEL' | 'ACCOMMODATION' | 'UTILITY'
  | 'HOUSEHOLD' | 'PETROL' | 'SETTLEMENT' | 'OTHER';

export type TxType = 'EXPENSE' | 'SETTLEMENT';

export type MemberStatus = 'ACTIVE' | 'INVITED' | 'LEFT' | 'REMOVED';

export type ActivityType =
  | 'TRANSACTION_CREATED' | 'TRANSACTION_UPDATED'
  | 'SETTLEMENT_COMPLETED' | 'GROUP_CREATED'
  | 'GROUP_UPDATED' | 'MEMBER_ADDED' | 'MEMBER_REMOVED';

export interface User {
  id: string;
  email: string;
  name: string;
  verified: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface GroupMember {
  userId: string;
  joinedAt?: string;
  addedBy?: string;
  status: MemberStatus;
  nickname?: string;
  owner?: boolean;
  admin?: boolean;
}

export interface UserStats {
  paid: number;
  consumed: number;
  balance: number;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  version?: number;
  members: GroupMember[];
  userStats: Record<string, UserStats>;
}

export interface SplitDetail {
  userId: string;
  amount: number; // rupees (decimal)
}

export interface Transaction {
  id?: string;
  groupId: string;
  type: TxType;
  category: CategoryEnum;
  payerId: string;
  totalAmount: number; // rupees
  description?: string;
  createdAt?: string;
  createdBy?: string;
  splitDetails: SplitDetail[];
}

export interface Activity {
  id: string;
  groupId: string;
  targetId?: string;
  actorId: string;
  actorName: string;
  activityType: ActivityType;
  message?: string;
  createdAt: string;
}

export interface Page<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty?: boolean;
  numberOfElements?: number;
}

export interface PaymentAction {
  otherUserId: string;
  otherUserNickname?: string;
  amount: number;
}

export interface SettlementPlan {
  userId: string;
  currentBalance: number;
  suggestedPayments: PaymentAction[];
  expectedIncoming: PaymentAction[];
}

export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest { email: string; name: string; password: string; }
export interface VerifyOtpRequest { email: string; otp: string; }
export interface EmailRequest { email: string; }

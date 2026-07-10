export interface Member {
  uid: string;
  name: string;
  code: string;
  points: number;
  createdAt: string;
}

export interface Reward {
  id: string;
  name: string;
  pointsRequired: number;
  image: string;
  category: string;
  description: string;
  stock: number;
}

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface RedemptionRequest {
  id: string;
  memberUid: string;
  memberName: string;
  rewardId: string;
  rewardName: string;
  rewardImage: string;
  pointsSpent: number;
  status: RequestStatus;
  createdAt: string;
  statusUpdatedAt?: string;
  adminNotes?: string;
}

export interface ToastNotification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'reward';
}

export interface ActivityLog {
  id: string;
  memberUid: string;
  memberName: string;
  action: string; // e.g. "قام باستبدال مكافأة", "تم تعديل النقاط"
  timestamp: string;
}

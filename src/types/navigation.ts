export type AuthStackParamList = {
  Login: undefined;
  RegisterChoice: undefined;
  TravelerRegister: undefined;
  CompanyRegister: undefined;
  ForgotPassword: undefined;
};

export type TravelerTab = 'Home' | 'Explore' | 'NewMemory' | 'Notifications' | 'Profile';

export type TravelerStackParamList = {
  TravelerTabs: { initialTab?: TravelerTab } | undefined;
  PlaceDetails: { placeId: string };
  MemoryDetails: { memoryId: string };
  CreateMemory: { placeId?: string } | undefined;
  EditMemory: { memoryId: string };
  EditProfile: undefined;
  Settings: undefined;
  PublicProfile: { userId: string };
};

export type CompanyStackParamList = {
  CompanyDashboard: undefined;
  PlaceForm: { placeId?: string } | undefined;
  PlaceDetails: { placeId: string };
  MemoryDetails: { memoryId: string };
  EditProfile: undefined;
  Settings: undefined;
  PublicProfile: { userId: string };
  Notifications: undefined;
};

export type AdminStackParamList = {
  AdminDashboard: undefined;
  PlaceForm: { placeId: string };
  PlaceDetails: { placeId: string };
  MemoryDetails: { memoryId: string };
};

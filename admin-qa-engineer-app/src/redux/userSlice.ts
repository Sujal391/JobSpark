import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UserProfile {
  id: string;
  uniqueId: string;
  firstName: string;
  lastName: string;
  email: string;
  code?: string;
  phoneNumber?: string;
  timezone?: string;
  status: string;
  role: string;
  isDeleted: boolean;
  lastLogin: string;
  createdAt: string;
  updatedAt: string;
}

interface LoginUserResponse {
  user: UserProfile | null;
  [key: string]: any;
}

interface UserState {
  data: LoginUserResponse | null;
}

const initialState: UserState = {
  data: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<LoginUserResponse>) => {
      state.data = action.payload;
    },
    clearUser: (state) => {
      state.data = null;
    },
  },
});

export const { setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;

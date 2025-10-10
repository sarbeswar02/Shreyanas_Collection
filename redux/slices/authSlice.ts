// redux/slices/authSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../services/authService';
import { applyAuthTokenToClient } from '../services/apiClient';

type User = { id: string; name: string; email: string } | any;

type AuthState = {
  user: User | null;
  token: string | null;
  loading: boolean;
  error?: string | null;
  initialized: boolean; // whether initAuth ran
};

const STORAGE_TOKEN_KEY = 'auth_token';
const STORAGE_USER_KEY = 'auth_user';

const initialState: AuthState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  initialized: false,
};

// login thunk — uses authService (which uses apiClient)
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const data = await authService.login(payload);
      // expected data: { user: {...}, token: '...' }
      return data;
    } catch (err: any) {
      const message = err?.response?.data?.message || err.message || 'Login failed';
      return rejectWithValue(message);
    }
  }
);

// signup thunk
export const signupUser = createAsyncThunk(
  'auth/signupUser',
  async (payload: { name: string; email: string; password: string }, { rejectWithValue }) => {
    try {
      const data = await authService.signup(payload);
      return data;
    } catch (err: any) {
      const message = err?.response?.data?.message || err.message || 'Signup failed';
      return rejectWithValue(message);
    }
  }
);

// initAuth: read token+user (if any) from AsyncStorage when app starts
export const initAuth = createAsyncThunk(
  'auth/initAuth',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem(STORAGE_TOKEN_KEY);
      const userJson = await AsyncStorage.getItem(STORAGE_USER_KEY);
      const user = userJson ? JSON.parse(userJson) : null;

      if (token) {
        // set header immediately so apiClient uses it right away
        applyAuthTokenToClient(token);
      }

      return { token, user };
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to load auth from storage');
    }
  }
);

// logout thunk: clear storage + client header + optionally call backend
export const logout = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    // call backend logout if you want
    await authService.logout().catch(() => {});
    await AsyncStorage.removeItem(STORAGE_TOKEN_KEY);
    await AsyncStorage.removeItem(STORAGE_USER_KEY);
    applyAuthTokenToClient(null);
    return true;
  } catch (err: any) {
    return rejectWithValue(err.message || 'Logout failed');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // synchronous credential set (rarely used, but handy)
    setCredentials(state, action: PayloadAction<{ user: User; token: string }>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // initAuth
      .addCase(initAuth.pending, (s) => { s.loading = true; })
      .addCase(initAuth.fulfilled, (s, action: PayloadAction<{ token: string | null; user: User | null }>) => {
        s.loading = false;
        s.token = action.payload.token;
        s.user = action.payload.user;
        s.initialized = true;
      })
      .addCase(initAuth.rejected, (s, action) => {
        s.loading = false;
        s.initialized = true;
        s.error = action.payload as string || action.error.message;
      })

      // login
      .addCase(loginUser.pending, (s) => { s.loading = true; s.error = undefined; })
      .addCase(loginUser.fulfilled, (s, action: PayloadAction<{ user: User; token: string }>) => {
        s.loading = false;
        s.user = action.payload.user;
        s.token = action.payload.token;
        s.error = null;
        // note: persistence is handled by the listener below (see after reducers)
      })
      .addCase(loginUser.rejected, (s, action) => {
        s.loading = false;
        s.error = action.payload as string || action.error.message;
      })

      // signup (behaves same as login on success)
      .addCase(signupUser.pending, (s) => { s.loading = true; s.error = undefined; })
      .addCase(signupUser.fulfilled, (s, action: PayloadAction<{ user: User; token: string }>) => {
        s.loading = false;
        s.user = action.payload.user;
        s.token = action.payload.token;
        s.error = null;
      })
      .addCase(signupUser.rejected, (s, action) => {
        s.loading = false;
        s.error = action.payload as string || action.error.message;
      })

      // logout
      .addCase(logout.fulfilled, (s) => {
        s.user = null;
        s.token = null;
        s.loading = false;
        s.error = null;
      })
      .addCase(logout.rejected, (s, action) => {
        s.error = action.payload as string || action.error.message;
      });
  },
});

export const { setCredentials } = authSlice.actions;
export default authSlice.reducer;

// Side-effect: persist token + user to AsyncStorage when login/signup succeed.
// Redux slices shouldn't run async ops here — instead perform persistence from the UI after dispatch
// or use a middleware / listener. For simplicity, here's an example usage pattern:
// after dispatch(loginUser(...)) in your component, handle result and persist there (see snippet below).

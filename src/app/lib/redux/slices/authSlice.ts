// import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
// import { authAPI } from "@app/lib/api/endpoints/auth";
// import type { AuthResponse, SignupDTO, LoginDTO } from "@app/types/auth";

// interface User {
//   user_id: string;
//   email_id: string;
//   full_name: string | null;
//   profile_picture_url: string | null;
// }

// interface AuthState {
//   user: User | null;
//   // idToken: string | null;
//   isAuthenticated: boolean;
//   isLoading: boolean;
//   error: string | null;
//   resetEmailSent: boolean;
//   passwordResetSuccess: boolean;
//   hasCompletedOnboarding: boolean;
// }

// const initialState: AuthState = {
//   user: null,
//   // idToken: null,
//   isAuthenticated: false,
//   isLoading: false,
//   error: null,
//   resetEmailSent: false,
//   passwordResetSuccess: false,
//   hasCompletedOnboarding: false,
// };

// // ──────────────────────────────────────────────────────────
// // ASYNC THUNKS (same as before)
// // ──────────────────────────────────────────────────────────

// export const signup = createAsyncThunk<
//   AuthResponse,
//   SignupDTO,
//   { rejectValue: string }
// >("auth/signup", async (payload, { rejectWithValue }) => {
//   try {
//     const response = await authAPI.signup(payload);
//     return response;
//   } catch (error: unknown) {
//     const errorMessage =
//       error && typeof error === "object" && "response" in error
//         ? (error as { response?: { data?: { detail?: string } } }).response
//             ?.data?.detail || "Signup failed"
//         : "Signup failed";
//     return rejectWithValue(errorMessage);
//   }
// });

// export const login = createAsyncThunk<
//   AuthResponse,
//   LoginDTO,
//   { rejectValue: string }
// >("auth/login", async (payload, { rejectWithValue }) => {
//   try {
//     const response = await authAPI.login(payload);
//     return response;
//   } catch (error: unknown) {
//     const errorMessage =
//       error && typeof error === "object" && "response" in error
//         ? (error as { response?: { data?: { detail?: string } } }).response
//             ?.data?.detail || "Login failed"
//         : "Login failed";
//     return rejectWithValue(errorMessage);
//   }
// });

// export const loginWithGoogleIdToken = createAsyncThunk<
//   AuthResponse,
//   string, // Firebase ID token
//   { rejectValue: string }
// >("auth/loginWithGoogleIdToken", async (idToken, { rejectWithValue }) => {
//   try {
//     const response = await authAPI.loginWithGoogle(idToken);
//     return response;
//   } catch (error: unknown) {
//     const errorMessage =
//       error && typeof error === "object" && "response" in error
//         ? (error as { response?: { data?: { detail?: string } } }).response
//             ?.data?.detail || "Google login failed"
//         : "Google login failed";
//     return rejectWithValue(errorMessage);
//   }
// });

// export const loginWithIdToken = createAsyncThunk<
//   AuthResponse,
//   string, // Firebase ID token
//   { rejectValue: string }
// >("auth/loginWithIdToken", async (idToken, { rejectWithValue }) => {
//   try {
//     const response = await authAPI.loginWithLinkedIn(idToken);
//     return response;
//   } catch (error: unknown) {
//     const errorMessage =
//       error && typeof error === "object" && "response" in error
//         ? (error as { response?: { data?: { detail?: string } } }).response
//             ?.data?.detail || "Login failed"
//         : "Login failed";
//     return rejectWithValue(errorMessage);
//   }
// });

// export const loginWithLinkedIn = createAsyncThunk<
//   AuthResponse,
//   string,
//   { rejectValue: string }
// >("auth/loginWithLinkedIn", async (code, { rejectWithValue }) => {
//   try {
//     const response = await authAPI.loginWithLinkedIn(code);
//     return response;
//   } catch (error: unknown) {
//     const errorMessage =
//       error && typeof error === "object" && "response" in error
//         ? (error as { response?: { data?: { detail?: string } } }).response
//             ?.data?.detail || "LinkedIn login failed"
//         : "LinkedIn login failed";
//     return rejectWithValue(errorMessage);
//   }
// });

// export const createSession = createAsyncThunk<
//   void,
//   { idToken: string; rememberMe: boolean },
//   { rejectValue: string }
// >(
//   "auth/createSession",
//   async ({ idToken, rememberMe }, { rejectWithValue }) => {
//     try {
//       await authAPI.createSession(idToken, rememberMe);
//     } catch (error: unknown) {
//       const errorMessage =
//         error && typeof error === "object" && "response" in error
//           ? (error as { response?: { data?: { detail?: string } } }).response
//               ?.data?.detail || "Session creation failed"
//           : "Session creation failed";
//       return rejectWithValue(errorMessage);
//     }
//   },
// );

// export const fetchCurrentUser = createAsyncThunk<
//   User,
//   void,
//   { rejectValue: string }
// >("auth/fetchCurrentUser", async (_, { rejectWithValue }) => {
//   try {
//     const user = await authAPI.getCurrentUser();
//     return user;
//   } catch (error: unknown) {
//     const errorMessage =
//       error && typeof error === "object" && "response" in error
//         ? (error as { response?: { data?: { detail?: string } } }).response
//             ?.data?.detail || "Failed to fetch user"
//         : "Failed to fetch user";
//     return rejectWithValue(errorMessage);
//   }
// });

// export const logout = createAsyncThunk<void, void, { rejectValue: string }>(
//   "auth/logout",
//   async (_, { rejectWithValue }) => {
//     try {
//       await authAPI.logout();
//     } catch (error: unknown) {
//       return rejectWithValue("Logout failed");
//     }
//   },
// );

// export const requestPasswordReset = createAsyncThunk<
//   void,
//   string,
//   { rejectValue: string }
// >("auth/requestPasswordReset", async (email, { rejectWithValue }) => {
//   try {
//     await authAPI.password_reset(email);
//   } catch {
//     return rejectWithValue("Failed to request reset");
//   }
// });

// export const confirmPasswordReset = createAsyncThunk<
//   void,
//   { oobCode: string; newPassword: string },
//   { rejectValue: string }
// >(
//   "auth/confirmPasswordReset",
//   async ({ oobCode, newPassword }, { rejectWithValue }) => {
//     try {
//       await authAPI.password_reset_confirm(oobCode, newPassword);
//     } catch {
//       return rejectWithValue("Failed to reset password");
//     }
//   },
// );

// // ──────────────────────────────────────────────────────────
// // SLICE
// // ──────────────────────────────────────────────────────────

// const authSlice = createSlice({
//   name: "auth",
//   initialState,
//   reducers: {
//     // setIdToken: (state, action: PayloadAction<string>) => {
//     //   state.idToken = action.payload;
//     //   // 🔥 Sync to localStorage
//     //   if (typeof window !== "undefined") {
//     //     localStorage.setItem("auth_token", action.payload);
//     //   }
//     // },
//     clearError: (state) => {
//       state.error = null;
//     },
//     resetAuth: (state) => {
//       // 🔥 Clear localStorage
//       if (typeof window !== "undefined") {
//         // localStorage.removeItem("auth_token");
//       }
//       return initialState;
//     },
//     markOnboardingComplete: (state) => {
//       state.hasCompletedOnboarding = true;
//     },
//   },
//   extraReducers: (builder) => {
//     // ────── SIGNUP ──────
//     builder
//       .addCase(signup.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//       })
//       .addCase(signup.fulfilled, (state, action) => {
//         state.isLoading = false;
//         state.user = action.payload.user;
//         // state.idToken = action.payload.access_token;
//         // 🔥 Don't set isAuthenticated = true here - only set it when session is created
//         // This allows users to complete onboarding before being authenticated
//         state.isAuthenticated = false;
//         state.hasCompletedOnboarding = false;
//         // 🔥 Store token in localStorage
//         if (typeof window !== "undefined") {
//           // localStorage.setItem("auth_token", action.payload.access_token);
//         }
//       })
//       .addCase(signup.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload || "Signup failed";
//       });

//     // ────── LOGIN ──────
//     builder
//       .addCase(login.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//       })
//       .addCase(login.fulfilled, (state, action) => {
//         state.isLoading = false;
//         state.user = action.payload.user;
//         state.isAuthenticated = false;
//         const user = action.payload.user;
//         if (user.full_name && user.email_id) {
//           state.hasCompletedOnboarding = true;
//         }
//       })
//       .addCase(login.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload || "Login failed";
//       });

//     // ────── GOOGLE LOGIN (via ID Token) ──────
//     builder
//       .addCase(loginWithIdToken.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//       })
//       .addCase(loginWithIdToken.fulfilled, (state, action) => {
//         state.isLoading = false;
//         state.user = action.payload.user;
//         // state.idToken = action.payload.access_token;
//         // 🔥 Don't set isAuthenticated = true here - only set it when session is created
//         // This allows users to complete onboarding before being authenticated
//         state.isAuthenticated = false;
//         // 🔥 Store token in localStorage
//         if (typeof window !== "undefined") {
//           // localStorage.setItem("auth_token", action.payload.access_token);
//         }
//       })
//       .addCase(loginWithIdToken.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload || "Login failed";
//       });

//     // ────── GOOGLE LOGIN (via Google ID Token) ──────
//     builder
//       .addCase(loginWithGoogleIdToken.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//       })
//       .addCase(loginWithGoogleIdToken.fulfilled, (state, action) => {
//         state.isLoading = false;
//         state.user = action.payload.user;
//         // state.idToken = action.payload.access_token;
//         // 🔥 Don't set isAuthenticated = true here - only set it when session is created
//         // This allows users to complete onboarding before being authenticated
//         state.isAuthenticated = false;
//         // 🔥 Store token in localStorage
//         if (typeof window !== "undefined") {
//           // localStorage.setItem("auth_token", action.payload.access_token);
//         }
//       })
//       .addCase(loginWithGoogleIdToken.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload || "Google login failed";
//       });

//     // ────── LINKEDIN LOGIN ──────
//     builder
//       .addCase(loginWithLinkedIn.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//       })
//       .addCase(loginWithLinkedIn.fulfilled, (state, action) => {
//         state.isLoading = false;
//         state.user = action.payload.user;
//         // state.idToken = action.payload.access_token;
//         state.isAuthenticated = false;
//         // 🔥 Store token in localStorage
//         if (typeof window !== "undefined") {
//           // localStorage.setItem("auth_token", action.payload.access_token);
//         }
//       })
//       .addCase(loginWithLinkedIn.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload || "LinkedIn login failed";
//       });

//     // ────── CREATE SESSION ──────
//     builder
//       .addCase(createSession.pending, (state) => {
//         state.isLoading = true;
//       })
//       .addCase(createSession.fulfilled, (state) => {
//         state.isLoading = false;
//         // 🔥 Set isAuthenticated = true when session is successfully created
//         // This happens after onboarding is complete
//         state.isAuthenticated = true;
//       })
//       .addCase(createSession.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload || "Session creation failed";
//         state.isAuthenticated = false;
//       });

//     // ────── FETCH CURRENT USER ──────
//     builder
//       .addCase(fetchCurrentUser.pending, (state) => {
//         state.isLoading = true;
//       })
//       .addCase(fetchCurrentUser.fulfilled, (state, action) => {
//         state.isLoading = false;
//         state.user = action.payload;
//         state.isAuthenticated = true;

//         const user = action.payload;
//         if (user.full_name && user.email_id) {
//           state.hasCompletedOnboarding = true;
//         } else {
//           state.hasCompletedOnboarding = false;
//         }
//       })
//       .addCase(fetchCurrentUser.rejected, (state) => {
//         state.isLoading = false;
//         state.isAuthenticated = false;
//         state.user = null;
//         state.hasCompletedOnboarding = false;
//       });

//     // ────── REQUEST PASSWORD RESET ──────
//     builder
//       // requestPasswordReset
//       .addCase(requestPasswordReset.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//         state.resetEmailSent = false;
//       })
//       .addCase(requestPasswordReset.fulfilled, (state) => {
//         state.isLoading = false;
//         state.resetEmailSent = true;
//       })
//       .addCase(requestPasswordReset.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload as string;
//       })
//       // confirmPasswordReset
//       .addCase(confirmPasswordReset.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//         state.passwordResetSuccess = false;
//       })
//       .addCase(confirmPasswordReset.fulfilled, (state) => {
//         state.isLoading = false;
//         state.passwordResetSuccess = true;
//       })
//       .addCase(confirmPasswordReset.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload as string;
//       });

//     // ────── LOGOUT ──────
//     builder
//       .addCase(logout.pending, (state) => {
//         state.isLoading = true;
//       })
//       .addCase(logout.fulfilled, (state) => {
//         if (typeof window !== "undefined") {
//           // localStorage.removeItem("auth_token");
//         }
//         return initialState;
//       })
//       .addCase(logout.rejected, (state) => {
//         if (typeof window !== "undefined") {
//           // localStorage.removeItem("auth_token");
//         }
//         return initialState;
//       });
//   },
// });

// export const { clearError, resetAuth, markOnboardingComplete } =
//   authSlice.actions;
// export default authSlice.reducer;

// import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
// import { authAPI } from "@app/lib/api/endpoints/auth";
// import type { AuthResponse, SignupDTO, LoginDTO } from "@app/types/auth";

// interface User {
//   user_id: string;
//   email_id: string;
//   full_name: string | null;
//   profile_picture_url: string | null;
// }

// interface AuthState {
//   user: User | null;
//   pendingToken: string | null; // ← NEW: holds token during onboarding
//   isAuthenticated: boolean;
//   isLoading: boolean;
//   error: string | null;
//   resetEmailSent: boolean;
//   passwordResetSuccess: boolean;
//   hasCompletedOnboarding: boolean;
// }

// const initialState: AuthState = {
//   user: null,
//   pendingToken: null, // ← NEW
//   isAuthenticated: false,
//   isLoading: false,
//   error: null,
//   resetEmailSent: false,
//   passwordResetSuccess: false,
//   hasCompletedOnboarding: false,
// };

// // ──────────────────────────────────────────────────────────
// // ASYNC THUNKS
// // ──────────────────────────────────────────────────────────

// export const signup = createAsyncThunk<
//   AuthResponse,
//   SignupDTO,
//   { rejectValue: string }
// >("auth/signup", async (payload, { rejectWithValue }) => {
//   try {
//     const response = await authAPI.signup(payload);
//     return response;
//   } catch (error: unknown) {
//     const errorMessage =
//       error && typeof error === "object" && "response" in error
//         ? (error as { response?: { data?: { detail?: string } } }).response
//             ?.data?.detail || "Signup failed"
//         : "Signup failed";
//     return rejectWithValue(errorMessage);
//   }
// });

// export const login = createAsyncThunk<
//   AuthResponse,
//   LoginDTO,
//   { rejectValue: string }
// >("auth/login", async (payload, { rejectWithValue }) => {
//   try {
//     const response = await authAPI.login(payload);
//     return response;
//   } catch (error: unknown) {
//     const errorMessage =
//       error && typeof error === "object" && "response" in error
//         ? (error as { response?: { data?: { detail?: string } } }).response
//             ?.data?.detail || "Login failed"
//         : "Login failed";
//     return rejectWithValue(errorMessage);
//   }
// });

// export const loginWithGoogleIdToken = createAsyncThunk<
//   AuthResponse,
//   string, // Google ID token
//   { rejectValue: string }
// >("auth/loginWithGoogleIdToken", async (idToken, { rejectWithValue }) => {
//   try {
//     const response = await authAPI.loginWithGoogle(idToken);
//     return response;
//   } catch (error: unknown) {
//     const errorMessage =
//       error && typeof error === "object" && "response" in error
//         ? (error as { response?: { data?: { detail?: string } } }).response
//             ?.data?.detail || "Google login failed"
//         : "Google login failed";
//     return rejectWithValue(errorMessage);
//   }
// });

// // ✅ FIXED: Now calls the correct API endpoint
// export const loginWithIdToken = createAsyncThunk<
//   AuthResponse,
//   string, // Firebase ID token
//   { rejectValue: string }
// >("auth/loginWithIdToken", async (idToken, { rejectWithValue }) => {
//   try {
//     const response = await authAPI.loginWithIdToken(idToken); // ← FIXED
//     return response;
//   } catch (error: unknown) {
//     const errorMessage =
//       error && typeof error === "object" && "response" in error
//         ? (error as { response?: { data?: { detail?: string } } }).response
//             ?.data?.detail || "Login failed"
//         : "Login failed";
//     return rejectWithValue(errorMessage);
//   }
// });

// export const loginWithLinkedIn = createAsyncThunk<
//   AuthResponse,
//   string,
//   { rejectValue: string }
// >("auth/loginWithLinkedIn", async (code, { rejectWithValue }) => {
//   try {
//     const response = await authAPI.loginWithLinkedIn(code);
//     return response;
//   } catch (error: unknown) {
//     const errorMessage =
//       error && typeof error === "object" && "response" in error
//         ? (error as { response?: { data?: { detail?: string } } }).response
//             ?.data?.detail || "LinkedIn login failed"
//         : "LinkedIn login failed";
//     return rejectWithValue(errorMessage);
//   }
// });

// export const createSession = createAsyncThunk<
//   void,
//   { idToken: string; rememberMe: boolean },
//   { rejectValue: string }
// >(
//   "auth/createSession",
//   async ({ idToken, rememberMe }, { rejectWithValue }) => {
//     try {
//       await authAPI.createSession(idToken, rememberMe);
//     } catch (error: unknown) {
//       const errorMessage =
//         error && typeof error === "object" && "response" in error
//           ? (error as { response?: { data?: { detail?: string } } }).response
//               ?.data?.detail || "Session creation failed"
//           : "Session creation failed";
//       return rejectWithValue(errorMessage);
//     }
//   },
// );

// export const fetchCurrentUser = createAsyncThunk<
//   User,
//   void,
//   { rejectValue: string }
// >("auth/fetchCurrentUser", async (_, { rejectWithValue }) => {
//   try {
//     const user = await authAPI.getCurrentUser();
//     return user;
//   } catch (error: unknown) {
//     const errorMessage =
//       error && typeof error === "object" && "response" in error
//         ? (error as { response?: { data?: { detail?: string } } }).response
//             ?.data?.detail || "Failed to fetch user"
//         : "Failed to fetch user";
//     return rejectWithValue(errorMessage);
//   }
// });

// export const logout = createAsyncThunk<void, void, { rejectValue: string }>(
//   "auth/logout",
//   async (_, { rejectWithValue }) => {
//     try {
//       await authAPI.logout();
//     } catch (error: unknown) {
//       return rejectWithValue("Logout failed");
//     }
//   },
// );

// export const requestPasswordReset = createAsyncThunk<
//   void,
//   string,
//   { rejectValue: string }
// >("auth/requestPasswordReset", async (email, { rejectWithValue }) => {
//   try {
//     await authAPI.password_reset(email);
//   } catch {
//     return rejectWithValue("Failed to request reset");
//   }
// });

// export const confirmPasswordReset = createAsyncThunk<
//   void,
//   { oobCode: string; newPassword: string },
//   { rejectValue: string }
// >(
//   "auth/confirmPasswordReset",
//   async ({ oobCode, newPassword }, { rejectWithValue }) => {
//     try {
//       await authAPI.password_reset_confirm(oobCode, newPassword);
//     } catch {
//       return rejectWithValue("Failed to reset password");
//     }
//   },
// );

// // ──────────────────────────────────────────────────────────
// // SLICE
// // ──────────────────────────────────────────────────────────

// const authSlice = createSlice({
//   name: "auth",
//   initialState,
//   reducers: {
//     clearError: (state) => {
//       state.error = null;
//     },
//     resetAuth: () => {
//       return initialState;
//     },
//     markOnboardingComplete: (state) => {
//       state.hasCompletedOnboarding = true;
//     },
//     // ✅ NEW: Set pending token manually (useful for LinkedIn callback)
//     setPendingToken: (state, action: PayloadAction<string>) => {
//       state.pendingToken = action.payload;
//     },
//     // ✅ NEW: Clear pending token after session creation
//     clearPendingToken: (state) => {
//       state.pendingToken = null;
//     },
//     // ✅ NEW: Set user data manually (useful for LinkedIn callback)
//     setUser: (state, action: PayloadAction<User>) => {
//       state.user = action.payload;
//     },
//   },
//   extraReducers: (builder) => {
//     // ────── SIGNUP ──────
//     builder
//       .addCase(signup.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//       })
//       .addCase(signup.fulfilled, (state, action) => {
//         state.isLoading = false;
//         state.user = action.payload.user;
//         state.pendingToken = action.payload.access_token; // ← Store token, don't authenticate
//         state.isAuthenticated = false; // ← NOT authenticated until session created
//         state.hasCompletedOnboarding = false;
//       })
//       .addCase(signup.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload || "Signup failed";
//       });

//     // ────── LOGIN ──────
//     builder
//       .addCase(login.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//       })
//       .addCase(login.fulfilled, (state, action) => {
//         state.isLoading = false;
//         state.user = action.payload.user;
//         state.pendingToken = action.payload.access_token; // ← Store token
//         state.isAuthenticated = false; // ← NOT authenticated until session created
//         const user = action.payload.user;
//         // Check if user has completed onboarding based on profile data
//         if (user.full_name && user.email_id) {
//           state.hasCompletedOnboarding = true;
//         }
//       })
//       .addCase(login.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload || "Login failed";
//       });

//     // ────── LOGIN WITH ID TOKEN ──────
//     builder
//       .addCase(loginWithIdToken.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//       })
//       .addCase(loginWithIdToken.fulfilled, (state, action) => {
//         state.isLoading = false;
//         state.user = action.payload.user;
//         state.pendingToken = action.payload.access_token; // ← Store token
//         state.isAuthenticated = false;
//       })
//       .addCase(loginWithIdToken.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload || "Login failed";
//       });

//     // ────── GOOGLE LOGIN (via Google ID Token) ──────
//     builder
//       .addCase(loginWithGoogleIdToken.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//       })
//       .addCase(loginWithGoogleIdToken.fulfilled, (state, action) => {
//         state.isLoading = false;
//         state.user = action.payload.user;
//         state.pendingToken = action.payload.access_token; // ← Store token
//         state.isAuthenticated = false; // ← NOT authenticated until session created
//       })
//       .addCase(loginWithGoogleIdToken.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload || "Google login failed";
//       });

//     // ────── LINKEDIN LOGIN ──────
//     builder
//       .addCase(loginWithLinkedIn.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//       })
//       .addCase(loginWithLinkedIn.fulfilled, (state, action) => {
//         state.isLoading = false;
//         state.user = action.payload.user;
//         state.pendingToken = action.payload.access_token; // ← Store token
//         state.isAuthenticated = false; // ← NOT authenticated until session created
//       })
//       .addCase(loginWithLinkedIn.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload || "LinkedIn login failed";
//       });

//     // ────── CREATE SESSION ──────
//     builder
//       .addCase(createSession.pending, (state) => {
//         state.isLoading = true;
//       })
//       .addCase(createSession.fulfilled, (state) => {
//         state.isLoading = false;
//         state.isAuthenticated = true; // ← NOW authenticated
//         state.pendingToken = null; // ← Clear pending token
//       })
//       .addCase(createSession.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload || "Session creation failed";
//         state.isAuthenticated = false;
//       });

//     // ────── FETCH CURRENT USER ──────
//     builder
//       .addCase(fetchCurrentUser.pending, (state) => {
//         state.isLoading = true;
//       })
//       .addCase(fetchCurrentUser.fulfilled, (state, action) => {
//         state.isLoading = false;
//         state.user = action.payload;
//         state.isAuthenticated = true;

//         const user = action.payload;
//         if (user.full_name && user.email_id) {
//           state.hasCompletedOnboarding = true;
//         } else {
//           state.hasCompletedOnboarding = false;
//         }
//       })
//       .addCase(fetchCurrentUser.rejected, (state) => {
//         state.isLoading = false;
//         state.isAuthenticated = false;
//         state.user = null;
//         state.hasCompletedOnboarding = false;
//       });

//     // ────── REQUEST PASSWORD RESET ──────
//     builder
//       .addCase(requestPasswordReset.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//         state.resetEmailSent = false;
//       })
//       .addCase(requestPasswordReset.fulfilled, (state) => {
//         state.isLoading = false;
//         state.resetEmailSent = true;
//       })
//       .addCase(requestPasswordReset.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload as string;
//       })
//       // confirmPasswordReset
//       .addCase(confirmPasswordReset.pending, (state) => {
//         state.isLoading = true;
//         state.error = null;
//         state.passwordResetSuccess = false;
//       })
//       .addCase(confirmPasswordReset.fulfilled, (state) => {
//         state.isLoading = false;
//         state.passwordResetSuccess = true;
//       })
//       .addCase(confirmPasswordReset.rejected, (state, action) => {
//         state.isLoading = false;
//         state.error = action.payload as string;
//       });

//     // ────── LOGOUT ──────
//     builder
//       .addCase(logout.pending, (state) => {
//         state.isLoading = true;
//       })
//       .addCase(logout.fulfilled, () => {
//         return initialState;
//       })
//       .addCase(logout.rejected, () => {
//         return initialState;
//       });
//   },
// });

// export const {
//   clearError,
//   resetAuth,
//   markOnboardingComplete,
//   setPendingToken,
//   clearPendingToken,
//   setUser,
// } = authSlice.actions;

// export default authSlice.reducer;

import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import {
  authAPI,
  OtpResendRequest,
  OtpResendResponse,
  OtpSendRequest,
  OtpSendResponse,
  OtpVerifyRequest,
  OtpVerifyResponse,
} from "@app/lib/api/endpoints/auth";
import {
  SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY,
  SIGNUP_VERIFY_PENDING_TOKEN_KEY,
} from "@app/lib/auth/signup-verify-storage";
import {
  ONBOARDING_INTAKE_SESSION_STORAGE_KEY,
  ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY,
} from "@app/lib/api/endpoints/talentIntake";
import { SCREENING_REQUEST_ID_STORAGE_KEY } from "@app/lib/screening/screening-storage";
import { SCREENING_CTX_STORAGE_KEY } from "@app/features/webapp/onboarding/config/talent-onboarding-mode";
import type { AuthResponse, SignupDTO, LoginDTO } from "@app/types/auth";

interface User {
  user_id: string;
  email_id: string;
  full_name: string | null;
  profile_picture_url: string | null;
  has_completed_onboarding?: boolean;
  onboarding_outcome?: boolean;
  email_verified?: boolean;
}

/** Mirrors backend `UserOut.has_completed_onboarding` for routing (e.g. LinkedIn → onboarding). */
function hasCompletedOnboardingFromUser(
  user: User | null | undefined,
): boolean {
  return user?.has_completed_onboarding === true;
}

interface AuthState {
  user: User | null;
  pendingToken: string | null; // 🔥 NEW: Holds token during onboarding
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  resetEmailSent: boolean;
  passwordResetSuccess: boolean;
  hasCompletedOnboarding: boolean;
  otpStatus: "idle" | "sending" | "sent" | "verifying" | "verified" | "failed";
  otpExpiresAt: string | null;
  otpResendAvailableAt: string | null;
  otpRemainingAttempts: number | null;
  otpLastReason: string | null;
  /** Opaque gate token from POST /v1/otp/verify (verification_token field).
   *  Passed to /auth/session-login when the otp_gate cookie is unavailable
   *  (cross-origin dev). Cleared after createSession completes. */
  otpVerificationToken: string | null;
}

const initialState: AuthState = {
  user: null,
  pendingToken: null, // 🔥 NEW
  isAuthenticated: false,
  isLoading: false,
  error: null,
  resetEmailSent: false,
  passwordResetSuccess: false,
  hasCompletedOnboarding: false,
  otpStatus: "idle",
  otpExpiresAt: null,
  otpResendAvailableAt: null,
  otpRemainingAttempts: null,
  otpLastReason: null,
  otpVerificationToken: null,
};

// ──────────────────────────────────────────────────────────
// ASYNC THUNKS
// ──────────────────────────────────────────────────────────

export const signup = createAsyncThunk<
  AuthResponse,
  SignupDTO,
  { rejectValue: string }
>("auth/signup", async (payload, { rejectWithValue }) => {
  try {
    const response = await authAPI.signup(payload);
    return response;
  } catch (error: unknown) {
    const errorMessage =
      error && typeof error === "object" && "response" in error
        ? (error as { response?: { data?: { detail?: string } } }).response
            ?.data?.detail || "Signup failed"
        : "Signup failed";
    return rejectWithValue(errorMessage);
  }
});

export const login = createAsyncThunk<
  AuthResponse,
  LoginDTO,
  { rejectValue: string }
>("auth/login", async (payload, { rejectWithValue }) => {
  try {
    // Login must be backend-authoritative so not-verified and account-state handling
    // stays consistent with API responses and OTP routing.
    const response = await authAPI.login(payload);
    return response;
  } catch (error: unknown) {
    let errorMessage = "Login failed";
    if (error && typeof error === "object" && "response" in error) {
      const res = (
        error as {
          response?: { data?: { detail?: string | Array<{ msg?: string }> } };
        }
      ).response;
      const detail = res?.data?.detail;
      if (typeof detail === "string") {
        errorMessage = detail;
      } else if (Array.isArray(detail) && detail.length > 0) {
        const first = detail[0];
        errorMessage =
          first && typeof first === "object" && "msg" in first
            ? String((first as { msg?: string }).msg)
            : JSON.stringify(first);
      }
    } else if (error instanceof Error && error.message) {
      errorMessage = error.message;
    }
    return rejectWithValue(errorMessage);
  }
});

export type LoginWithGoogleThunkPayload =
  | string
  | { idToken: string; loginOnly?: boolean; forSignup?: boolean };

export const loginWithGoogleIdToken = createAsyncThunk<
  AuthResponse,
  LoginWithGoogleThunkPayload,
  { rejectValue: string }
>("auth/loginWithGoogleIdToken", async (payload, { rejectWithValue }) => {
  const idToken = typeof payload === "string" ? payload : payload.idToken;
  const loginOnly = typeof payload === "object" && payload.loginOnly === true;
  const forSignup = typeof payload === "object" && payload.forSignup === true;
  try {
    const response = await authAPI.loginWithGoogle(idToken, {
      loginOnly,
      forSignup,
    });
    return response;
  } catch (error: unknown) {
    if (error && typeof error === "object" && "response" in error) {
      const ax = error as {
        response?: { status?: number; data?: { detail?: string } };
      };
      const status = ax.response?.status;
      const detail = ax.response?.data?.detail;
      const msg =
        typeof detail === "string" && detail.trim()
          ? detail
          : "Google login failed";
      if (status === 409) {
        return rejectWithValue(`409::${msg}`);
      }
      return rejectWithValue(msg);
    }
    return rejectWithValue("Google login failed");
  }
});

export const verifyEmailWithOob = createAsyncThunk<
  AuthResponse,
  string,
  { rejectValue: string }
>("auth/verifyEmailWithOob", async (oobCode, { rejectWithValue }) => {
  try {
    return await authAPI.verifyEmail(oobCode);
  } catch (error: unknown) {
    if (error && typeof error === "object" && "response" in error) {
      const ax = error as {
        response?: { data?: { detail?: string } };
      };
      const detail = ax.response?.data?.detail;
      const msg =
        typeof detail === "string" && detail.trim()
          ? detail
          : "Verification failed";
      return rejectWithValue(msg);
    }
    return rejectWithValue("Verification failed");
  }
});

// 🔥 FIX: This was calling loginWithLinkedIn - now calls correct endpoint
export const loginWithIdToken = createAsyncThunk<
  AuthResponse,
  string, // Firebase ID token
  { rejectValue: string }
>("auth/loginWithIdToken", async (idToken, { rejectWithValue }) => {
  try {
    const response = await authAPI.loginWithIdToken(idToken); // 🔥 FIXED
    return response;
  } catch (error: unknown) {
    const errorMessage =
      error && typeof error === "object" && "response" in error
        ? (error as { response?: { data?: { detail?: string } } }).response
            ?.data?.detail || "Login failed"
        : "Login failed";
    return rejectWithValue(errorMessage);
  }
});

export type LinkedInLoginArg =
  | string
  | { code: string; for_signup?: boolean; login_only?: boolean };

export const loginWithLinkedIn = createAsyncThunk<
  AuthResponse,
  LinkedInLoginArg,
  { rejectValue: string }
>("auth/loginWithLinkedIn", async (arg, { rejectWithValue }) => {
  try {
    const response = await authAPI.loginWithLinkedIn(arg);
    return response;
  } catch (error: unknown) {
    let errorMessage = "LinkedIn login failed";
    let status: number | undefined;
    if (error && typeof error === "object" && "response" in error) {
      const r = (
        error as {
          response?: { status?: number; data?: { detail?: string } };
        }
      ).response;
      status = r?.status;
      const detail = r?.data?.detail;
      errorMessage =
        typeof detail === "string" && detail.trim()
          ? detail
          : Array.isArray(detail)
            ? detail.map(String).join(", ")
            : "LinkedIn login failed";
    }
    if (status != null && Number.isFinite(status) && status >= 400) {
      return rejectWithValue(`${status}::${errorMessage}`);
    }
    return rejectWithValue(errorMessage);
  }
});

export const createSession = createAsyncThunk<
  void,
  { idToken: string; rememberMe: boolean },
  { rejectValue: string; state: { auth: AuthState } }
>(
  "auth/createSession",
  async ({ idToken, rememberMe }, { rejectWithValue, getState }) => {
    try {
      // Pass the OTP gate token as a fallback for cross-origin dev environments
      // where the otp_gate HttpOnly cookie is not forwarded by the browser.
      const verificationToken = getState().auth.otpVerificationToken;
      await authAPI.createSession(idToken, rememberMe, verificationToken);
    } catch (error: unknown) {
      const errorMessage =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { detail?: string } } }).response
              ?.data?.detail || "Session creation failed"
          : "Session creation failed";
      return rejectWithValue(errorMessage);
    }
  },
);

export const fetchCurrentUser = createAsyncThunk<
  User,
  void,
  { rejectValue: string }
>("auth/fetchCurrentUser", async (_, { rejectWithValue }) => {
  try {
    const user = await authAPI.getCurrentUser();
    return user;
  } catch (error: unknown) {
    const errorMessage =
      error && typeof error === "object" && "response" in error
        ? (error as { response?: { data?: { detail?: string } } }).response
            ?.data?.detail || "Failed to fetch user"
        : "Failed to fetch user";
    return rejectWithValue(errorMessage);
  }
});

export const logout = createAsyncThunk<void, void, { rejectValue: string }>(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      // Read the active workspace session id BEFORE clearing storage so the
      // backend can ask htx-services to release it (close Redis row + stamp
      // closed_at) instead of waiting for the TTL.
      let workspaceSessionId: string | null = null;
      if (typeof window !== "undefined") {
        try {
          workspaceSessionId =
            sessionStorage.getItem(ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY) ??
            null;
        } catch {
          workspaceSessionId = null;
        }
      }

      await authAPI.logout({ workspace_session_id: workspaceSessionId });

      // Clear ALL session-scoped client storage. Without these, the next
      // user on the same browser inherits the previous user's onboarding /
      // intake / screening context.
      if (typeof window !== "undefined") {
        try {
          sessionStorage.removeItem(SIGNUP_VERIFY_PENDING_TOKEN_KEY);
          sessionStorage.removeItem(SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY);
          sessionStorage.removeItem(ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY);
          sessionStorage.removeItem(ONBOARDING_INTAKE_SESSION_STORAGE_KEY);
          // Screening context lives in localStorage (set on /screen and
          // /auth/verify-email). It is tied to the user that just logged
          // out — clear so a different account doesn't inherit it.
          localStorage.removeItem(SCREENING_REQUEST_ID_STORAGE_KEY);
          localStorage.removeItem(SCREENING_CTX_STORAGE_KEY);
        } catch {
          /* ignore */
        }
      }
    } catch (error: unknown) {
      return rejectWithValue("Logout failed");
    }
  },
);

export const requestPasswordReset = createAsyncThunk<
  void,
  string,
  { rejectValue: string }
>("auth/requestPasswordReset", async (email, { rejectWithValue }) => {
  try {
    await authAPI.password_reset(email);
  } catch {
    return rejectWithValue("Failed to request reset");
  }
});

export const confirmPasswordReset = createAsyncThunk<
  void,
  { oobCode: string; newPassword: string },
  { rejectValue: string }
>(
  "auth/confirmPasswordReset",
  async ({ oobCode, newPassword }, { rejectWithValue }) => {
    try {
      await authAPI.password_reset_confirm(oobCode, newPassword);
    } catch {
      return rejectWithValue("Failed to reset password");
    }
  },
);

function parseOtpError(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "response" in error) {
    const response = (
      error as {
        response?: {
          status?: number;
          data?: {
            detail?: string | Record<string, unknown>;
            reason?: string;
          };
        };
      }
    ).response;
    const detail = response?.data?.detail;
    const reason = response?.data?.reason;
    let msg: string;
    if (typeof detail === "string" && detail.trim()) {
      msg = detail;
    } else if (detail && typeof detail === "object") {
      const d = detail as Record<string, unknown>;
      const code = typeof d.error_code === "string" ? d.error_code : "";
      const message = typeof d.message === "string" ? d.message : "";
      msg = [code, message].filter(Boolean).join(": ") || fallback;
    } else if (typeof reason === "string" && reason.trim()) {
      msg = reason;
    } else {
      msg = fallback;
    }
    const status = response?.status;
    if (typeof status === "number") {
      return `${status}::${msg}`;
    }
    return msg;
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return fallback;
}

/**
 * HTX returns 409 when an OTP was already issued (cooldown). Treat as success so
 * verify-email can show the form with correct expiry timers (avoids invalid phase on
 * remount / Strict Mode double-send).
 */
function otpSendConflictAsExistingSend(error: unknown): OtpSendResponse | null {
  if (!error || typeof error !== "object" || !("response" in error)) {
    return null;
  }
  const ax = error as {
    response?: {
      status?: number;
      data?: { detail?: unknown };
    };
  };
  if (ax.response?.status !== 409) return null;
  const detail = ax.response?.data?.detail;
  if (!detail || typeof detail !== "object") return null;
  const d = detail as Record<string, unknown>;
  if (d.error_code !== "otp.active_code_exists") return null;
  const expires_at = typeof d.expires_at === "string" ? d.expires_at : "";
  const resend_available_at =
    typeof d.resend_available_at === "string" ? d.resend_available_at : "";
  if (!expires_at || !resend_available_at) return null;
  return {
    status: "sent",
    expires_at,
    resend_available_at,
  };
}

export const sendSignupOtp = createAsyncThunk<
  OtpSendResponse,
  OtpSendRequest,
  { rejectValue: string }
>("auth/sendSignupOtp", async (payload, { rejectWithValue }) => {
  try {
    return await authAPI.sendOtp(payload);
  } catch (error: unknown) {
    const existing = otpSendConflictAsExistingSend(error);
    if (existing) {
      return existing;
    }
    return rejectWithValue(parseOtpError(error, "Failed to send OTP"));
  }
});

export const verifySignupOtp = createAsyncThunk<
  OtpVerifyResponse,
  OtpVerifyRequest,
  { rejectValue: string }
>("auth/verifySignupOtp", async (payload, { rejectWithValue }) => {
  try {
    return await authAPI.verifyOtp(payload);
  } catch (error: unknown) {
    return rejectWithValue(parseOtpError(error, "Failed to verify OTP"));
  }
});

export const resendSignupOtp = createAsyncThunk<
  OtpResendResponse,
  OtpResendRequest,
  { rejectValue: string }
>("auth/resendSignupOtp", async (payload, { rejectWithValue }) => {
  try {
    return await authAPI.resendOtp(payload);
  } catch (error: unknown) {
    return rejectWithValue(parseOtpError(error, "Failed to resend OTP"));
  }
});

// ──────────────────────────────────────────────────────────
// SLICE
// ──────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetAuth: (state) => {
      return initialState;
    },
    markOnboardingComplete: (state) => {
      state.hasCompletedOnboarding = true;
    },
    clearOtpState: (state) => {
      state.otpStatus = "idle";
      state.otpExpiresAt = null;
      state.otpResendAvailableAt = null;
      state.otpRemainingAttempts = null;
      state.otpLastReason = null;
    },
  },
  extraReducers: (builder) => {
    // ────── SIGNUP ──────
    builder
      .addCase(signup.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.pendingToken = action.payload.access_token; // 🔥 Store token temporarily
        state.isAuthenticated = false; // 🔥 NOT authenticated until session created
        state.hasCompletedOnboarding = hasCompletedOnboardingFromUser(
          action.payload.user,
        );
      })
      .addCase(signup.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Signup failed";
      });

    // ────── LOGIN ──────
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.pendingToken = action.payload.access_token;
        state.isAuthenticated = false;
        state.hasCompletedOnboarding = hasCompletedOnboardingFromUser(
          action.payload.user,
        );
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Login failed";
      });

    // ────── GOOGLE LOGIN (via ID Token) ──────
    builder
      .addCase(loginWithIdToken.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginWithIdToken.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.pendingToken = action.payload.access_token; // 🔥 Store token temporarily
        state.isAuthenticated = false; // 🔥 NOT authenticated until session created
        state.hasCompletedOnboarding = hasCompletedOnboardingFromUser(
          action.payload.user,
        );
      })
      .addCase(loginWithIdToken.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Login failed";
      });

    // ────── GOOGLE LOGIN (via Google ID Token) ──────
    builder
      .addCase(loginWithGoogleIdToken.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginWithGoogleIdToken.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.pendingToken = action.payload.access_token;
        state.isAuthenticated = false;
        state.hasCompletedOnboarding = hasCompletedOnboardingFromUser(
          action.payload.user,
        );
      })
      .addCase(loginWithGoogleIdToken.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Google login failed";
      });

    builder
      .addCase(verifyEmailWithOob.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyEmailWithOob.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.pendingToken = action.payload.access_token;
        state.isAuthenticated = false;
        state.hasCompletedOnboarding = hasCompletedOnboardingFromUser(
          action.payload.user,
        );
      })
      .addCase(verifyEmailWithOob.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Verification failed";
      });

    // ────── LINKEDIN LOGIN ──────
    builder
      .addCase(loginWithLinkedIn.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginWithLinkedIn.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.pendingToken = action.payload.access_token; // 🔥 Store token temporarily
        state.isAuthenticated = false; // 🔥 NOT authenticated until session created
        state.hasCompletedOnboarding = hasCompletedOnboardingFromUser(
          action.payload.user,
        );
      })
      .addCase(loginWithLinkedIn.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "LinkedIn login failed";
      });

    // ────── CREATE SESSION ──────
    builder
      .addCase(createSession.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createSession.fulfilled, (state) => {
        state.isLoading = false;
        state.isAuthenticated = true; // 🔥 NOW user is authenticated
        // Keep pendingToken: Bearer fallback for cross-origin API + intake helpers.
        // Cleared on logout (initialState). HttpOnly session cookie is unchanged here.
        state.otpVerificationToken = null;
      })
      .addCase(createSession.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Session creation failed";
        state.isAuthenticated = false;
      });

    // ────── FETCH CURRENT USER ──────
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.hasCompletedOnboarding = hasCompletedOnboardingFromUser(
          action.payload,
        );
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.hasCompletedOnboarding = false;
      });

    // ────── REQUEST PASSWORD RESET ──────
    builder
      .addCase(requestPasswordReset.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.resetEmailSent = false;
      })
      .addCase(requestPasswordReset.fulfilled, (state) => {
        state.isLoading = false;
        state.resetEmailSent = true;
      })
      .addCase(requestPasswordReset.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(confirmPasswordReset.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.passwordResetSuccess = false;
      })
      .addCase(confirmPasswordReset.fulfilled, (state) => {
        state.isLoading = false;
        state.passwordResetSuccess = true;
      })
      .addCase(confirmPasswordReset.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(sendSignupOtp.pending, (state) => {
        state.otpStatus = "sending";
        state.otpLastReason = null;
      })
      .addCase(sendSignupOtp.fulfilled, (state, action) => {
        state.otpStatus = "sent";
        state.otpExpiresAt = action.payload.expires_at ?? null;
        state.otpResendAvailableAt = action.payload.resend_available_at ?? null;
        state.otpRemainingAttempts = null;
        state.otpLastReason = null;
      })
      .addCase(sendSignupOtp.rejected, (state, action) => {
        state.otpStatus = "failed";
        state.otpLastReason = action.payload || "Failed to send OTP";
      })
      .addCase(verifySignupOtp.pending, (state) => {
        state.otpStatus = "verifying";
        state.otpLastReason = null;
      })
      .addCase(verifySignupOtp.fulfilled, (state, action) => {
        state.otpRemainingAttempts = action.payload.remaining_attempts;
        state.otpLastReason = action.payload.reason;
        state.otpStatus = action.payload.verified ? "verified" : "failed";
        // Store gate token for cross-origin dev fallback (cookie unavailable).
        state.otpVerificationToken = action.payload.verification_token ?? null;
      })
      .addCase(verifySignupOtp.rejected, (state, action) => {
        state.otpStatus = "failed";
        state.otpLastReason = action.payload || "Failed to verify OTP";
      })
      .addCase(resendSignupOtp.pending, (state) => {
        state.otpStatus = "sending";
        state.otpLastReason = null;
      })
      .addCase(resendSignupOtp.fulfilled, (state, action) => {
        state.otpStatus = "sent";
        state.otpExpiresAt = action.payload.expires_at ?? null;
        state.otpResendAvailableAt = action.payload.resend_available_at ?? null;
        state.otpLastReason = null;
      })
      .addCase(resendSignupOtp.rejected, (state, action) => {
        state.otpStatus = "failed";
        state.otpLastReason = action.payload || "Failed to resend OTP";
      });

    // ────── LOGOUT ──────
    builder
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logout.fulfilled, () => {
        return initialState;
      })
      .addCase(logout.rejected, () => {
        return initialState;
      });
  },
});

export const { clearError, resetAuth, markOnboardingComplete, clearOtpState } =
  authSlice.actions;
export default authSlice.reducer;

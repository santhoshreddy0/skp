// import { apiClient } from "../client";
// import axios from "axios";

// const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

// export const authAPI = {
//   // Email signup
//   signup: async (payload: {
//     email: string;
//     password: string;
//     full_name?: string;
//   }) => {
//     const { data } = await apiClient.post("/auth/signup", payload);
//     return data;
//   },

//   // Email login
//   login: async (payload: { email: string; password: string }) => {
//     const { data } = await apiClient.post("/auth/login", payload);
//     return data;
//   },

//   loginWithLinkedIn: async (code: string) => {
//     const { data } = await apiClient.post("/auth/login/linkedin", { code });
//     return data;
//   },

//   loginWithGoogle: async (idToken: string) => {
//     const response = await axios.post(`${API_URL}/auth/login/google`, {
//       id_token: idToken,
//     });
//     return response.data;
//   },

//   // LinkedIn OAuth
//   // loginWithLinkedIn: async (code: string) => {
//   //   const { data } = await apiClient.post('/auth/login/linkedin', { code }); // ✅ Changed path
//   //   return data;
//   // },

//   // Create session cookie
//   createSession: async (idToken: string, rememberMe: boolean) => {
//     const payload = {
//       id_token: idToken,
//       remember_me: rememberMe,
//     };

//     try {
//       const response = await apiClient.post("/auth/session-login", payload);
//       return response.data;
//     } catch (error: unknown) {
//       throw error;
//     }
//   },

//   // Get current user
//   getCurrentUser: async () => {
//     const { data } = await apiClient.get("/auth/me");
//     return data;
//   },

//   // Logout
//   logout: async () => {
//     await apiClient.post("/auth/logout");
//   },

//   // Upload resume (will use this for now, but eventually switch to onboarding)
//   uploadResume: async (file: File) => {
//     const formData = new FormData();
//     formData.append("file", file);
//     const { data } = await apiClient.post("/auth/upload-resume", formData, {
//       headers: { "Content-Type": "multipart/form-data" },
//     });
//     return data;
//   },

//   password_reset: async (
//     email: string,
//     flowType: "page" | "modal" = "page",
//   ) => {
//     const response = await apiClient.post("/auth/reset-password/request", {
//       email,
//       flow_type: flowType,
//     });
//     return response.data;
//   },

//   password_reset_confirm: async (oob_code: string, new_password: string) => {
//     return apiClient.post("/auth/reset-password/confirm", {
//       oob_code: oob_code,
//       new_password: new_password,
//     });
//   },
// };

// import { apiClient } from "../client";

// export const authAPI = {
//   // Email signup
//   signup: async (payload: {
//     email: string;
//     password: string;
//     full_name?: string;
//   }) => {
//     const { data } = await apiClient.post("/auth/signup", payload);
//     return data;
//   },

//   // Email login
//   login: async (payload: { email: string; password: string }) => {
//     const { data } = await apiClient.post("/auth/login", payload);
//     return data;
//   },

//   // ✅ FIXED: Use apiClient for consistency
//   loginWithGoogle: async (idToken: string) => {
//     const { data } = await apiClient.post("/auth/login/google", {
//       id_token: idToken,
//     });
//     return data;
//   },

//   // ✅ NEW: Login with Firebase ID token (generic)
//   loginWithIdToken: async (idToken: string) => {
//     const { data } = await apiClient.post("/auth/login/id-token", {
//       id_token: idToken,
//     });
//     return data;
//   },

//   // LinkedIn OAuth
//   loginWithLinkedIn: async (code: string) => {
//     const { data } = await apiClient.post("/auth/login/linkedin", { code });
//     return data;
//   },

//   // Create session cookie
//   createSession: async (idToken: string, rememberMe: boolean) => {
//     const payload = {
//       id_token: idToken,
//       remember_me: rememberMe,
//     };

//     try {
//       const response = await apiClient.post("/auth/session-login", payload);
//       return response.data;
//     } catch (error: unknown) {
//       throw error;
//     }
//   },

//   // Get current user
//   getCurrentUser: async () => {
//     const { data } = await apiClient.get("/auth/me");
//     return data;
//   },

//   // Logout
//   logout: async () => {
//     await apiClient.post("/auth/logout");
//   },

//   // Upload resume
//   uploadResume: async (file: File) => {
//     const formData = new FormData();
//     formData.append("file", file);
//     const { data } = await apiClient.post("/auth/upload-resume", formData, {
//       headers: { "Content-Type": "multipart/form-data" },
//     });
//     return data;
//   },

//   password_reset: async (
//     email: string,
//     flowType: "page" | "modal" = "page",
//   ) => {
//     const response = await apiClient.post("/auth/reset-password/request", {
//       email,
//       flow_type: flowType,
//     });
//     return response.data;
//   },

//   password_reset_confirm: async (oob_code: string, new_password: string) => {
//     return apiClient.post("/auth/reset-password/confirm", {
//       oob_code: oob_code,
//       new_password: new_password,
//     });
//   },
// };

import { apiClient } from "../client";

export interface OtpSendRequest {
  email: string;
  purpose: "signup" | string;
  caller_service: string;
  notification_template_key: string;
  extra_variables?: {
    user_name?: string;
    [key: string]: string | number | boolean | null | undefined;
  };
  idempotency_key: string;
}

export interface OtpSendResponse {
  status: "sent" | string;
  expires_at: string;
  resend_available_at: string;
}

export interface OtpVerifyRequest {
  email: string;
  purpose: "signup" | string;
  caller_service: string;
  code: string;
}

export interface OtpVerifyResponse {
  verified: boolean;
  reason: string | null;
  remaining_attempts: number | null;
  /** Opaque OTP gate token set by the backend when verified=true.
   *  Used as SessionLoginPayload.verification_token in cross-origin dev
   *  where the otp_gate HttpOnly cookie is not forwarded. */
  verification_token?: string;
}

export interface OtpResendRequest {
  email: string;
  purpose: "signup" | string;
  caller_service: string;
  notification_template_key: string;
  extra_variables?: {
    user_name?: string;
    [key: string]: string | number | boolean | null | undefined;
  };
}

export interface OtpResendResponse {
  status: "sent" | string;
  expires_at: string;
  resend_available_at: string;
}

export const authAPI = {
  // Email signup
  signup: async (payload: {
    email: string;
    password: string;
    full_name?: string;
  }) => {
    const { data } = await apiClient.post("/auth/signup", payload);
    return data;
  },

  // Email login
  login: async (payload: { email: string; password: string }) => {
    const { data } = await apiClient.post("/auth/login", payload);
    return data;
  },

  // 🔥 NEW: Generic ID token login
  loginWithIdToken: async (idToken: string) => {
    const { data } = await apiClient.post("/auth/login/id-token", {
      id_token: idToken,
    });
    return data;
  },

  // 🔥 FIXED: Now uses apiClient instead of raw axios
  loginWithGoogle: async (
    idToken: string,
    options?: { loginOnly?: boolean; forSignup?: boolean },
  ) => {
    const { data } = await apiClient.post("/auth/login/google", {
      id_token: idToken,
      login_only: options?.loginOnly ?? false,
      for_signup: options?.forSignup ?? false,
    });
    return data;
  },

  verifyEmail: async (oobCode: string) => {
    const { data } = await apiClient.get("/auth/verify-email", {
      params: { oobCode },
    });
    return data;
  },

  resendVerification: async (email: string) => {
    await apiClient.post("/auth/resend-verification", { email });
  },

  sendOtp: async (payload: OtpSendRequest): Promise<OtpSendResponse> => {
    const { data } = await apiClient.post("/v1/otp/send", payload);
    return data;
  },

  verifyOtp: async (payload: OtpVerifyRequest): Promise<OtpVerifyResponse> => {
    const { data } = await apiClient.post("/v1/otp/verify", payload);
    return data;
  },

  resendOtp: async (payload: OtpResendRequest): Promise<OtpResendResponse> => {
    const { data } = await apiClient.post("/v1/otp/resend", payload);
    return data;
  },

  // LinkedIn OAuth
  loginWithLinkedIn: async (
    codeOrPayload:
      | string
      | { code: string; for_signup?: boolean; login_only?: boolean },
  ) => {
    const body =
      typeof codeOrPayload === "string"
        ? { code: codeOrPayload }
        : {
            code: codeOrPayload.code,
            for_signup: codeOrPayload.for_signup ?? false,
            login_only: codeOrPayload.login_only ?? false,
          };
    const { data } = await apiClient.post("/auth/login/linkedin", body);
    return data;
  },

  // Create session cookie
  createSession: async (
    idToken: string,
    rememberMe: boolean,
    verificationToken?: string | null,
  ) => {
    const payload: {
      id_token: string;
      remember_me: boolean;
      verification_token?: string;
    } = { id_token: idToken, remember_me: rememberMe };
    if (verificationToken) {
      payload.verification_token = verificationToken;
    }

    try {
      const response = await apiClient.post("/auth/session-login", payload);
      return response.data;
    } catch (error: unknown) {
      throw error;
    }
  },

  // Get current user
  getCurrentUser: async () => {
    const { data } = await apiClient.get("/auth/me");
    return data;
  },

  // Logout. The workspace_session_id is read from sessionStorage by the
  // calling thunk and forwarded so the backend can ask htx-services to
  // close the workspace before clearing the session cookie. Body is
  // optional — early-stage logouts (before workspace init) pass nothing.
  logout: async (params?: { workspace_session_id?: string | null }) => {
    const body =
      params && params.workspace_session_id
        ? { workspace_session_id: params.workspace_session_id }
        : undefined;
    await apiClient.post("/auth/logout", body);
  },

  // Upload resume
  uploadResume: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await apiClient.post("/auth/upload-resume", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  password_reset: async (
    email: string,
    flowType: "page" | "modal" = "page",
  ) => {
    const response = await apiClient.post("/auth/reset-password/request", {
      email,
      flow_type: flowType,
    });
    return response.data;
  },

  password_reset_confirm: async (oob_code: string, new_password: string) => {
    return apiClient.post("/auth/reset-password/confirm", {
      oob_code: oob_code,
      new_password: new_password,
    });
  },
};

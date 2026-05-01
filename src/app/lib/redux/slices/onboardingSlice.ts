import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface OnboardingState {
  resumeFile: File | null;
  resumeUrl: string | null;
  isUploaded: boolean;
}

const initialState: OnboardingState = {
  resumeFile: null,
  resumeUrl: null,
  isUploaded: false,
};

const onboardingSlice = createSlice({
  name: "onboarding",
  initialState,
  reducers: {
    setResumeFile: (state, action: PayloadAction<File | null>) => {
      state.resumeFile = action.payload;
    },
    setResumeUrl: (state, action: PayloadAction<string>) => {
      state.resumeUrl = action.payload;
      state.isUploaded = true;
    },
    clearResume: (state) => {
      state.resumeFile = null;
      state.resumeUrl = null;
      state.isUploaded = false;
    },
  },
});

export const { setResumeFile, setResumeUrl, clearResume } =
  onboardingSlice.actions;
export default onboardingSlice.reducer;

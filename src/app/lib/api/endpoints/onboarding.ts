import { apiClient } from "../client";

// Types for API responses
export interface PreferencesPayload {
  user_responses: {
    years_in_practice: string;
    current_role: string;
    ready_for_change: string[];
    hard_so_far: string[];
    pressure_skills: string[];
    proof_text: string;
    non_negotiables: string[];
    salary_min: string;
    salary_max: string;
    states_can_practice: string[];
    result_unlock_first: string[];
    license_type: string;
    license_state: string;
    license_number: string;
    license_exp_month: string;
    license_exp_year: string;
  };
}

export interface WorkExperience {
  role: string;
  organization: string;
  location: string;
  start_date: string;
  end_date: string;
}

export interface Education {
  degree: string;
  institution: string;
  location?: string;
  start_date: string;
  end_date: string;
}

export interface Certification {
  name: string;
  issuer: string;
  expiration_date: string;
}

export interface License {
  name: string;
  license_number: string;
  state: string;
  expiration_date: string;
}

export interface PreviewResponse {
  profile: {
    first_name: string;
    middle_name?: string;
    last_name: string;
    phone: string;
    email: string;
  };
  work_experience: WorkExperience[];
  education: Education[];
  certifications: Certification[];
  licenses: License[];
  preferences: {
    years_in_practice: string;
    current_role: string;
    ready_for_change: string[];
    hard_so_far: string[];
    pressure_skills: string[];
    proof_text: string;
    non_negotiables: string[];
    salary_min: string;
    salary_max: string;
    states_can_practice: string[];
    result_unlock_first: string[];
    license_type: string;
    license_state: string;
    license_number: string;
    license_exp_month: string;
    license_exp_year: string;
  };
  resume_url: string;
}

export const onboardingAPI = {
  // POST /onboarding/preferences - Submit user preferences
  submitPreferences: async (payload: PreferencesPayload) => {
    const { data } = await apiClient.post("/onboarding/preferences", payload);
    return data;
  },

  // GET /onboarding/preview - Get user preview data (profile + preferences + resume_url)
  getPreview: async (): Promise<PreviewResponse> => {
    const { data } = await apiClient.get("/onboarding/preview");
    return data;
  },

  // Legacy submit endpoint (keeping for backward compatibility)
  submit: async (payload: {
    resume: File;
    // All preference fields
    years_in_practice: string;
    current_role: string;
    ready_for_change: string[];
    hard_so_far: string[];
    pressure_skills: string[];
    proof_text: string;
    non_negotiables: string[];
    salary_min: string;
    salary_max: string;
    states_can_practice: string[];
    result_unlock_first: string[];
    license_type: string;
    license_state: string;
    license_number: string;
    license_exp_month: string;
    license_exp_year: string;
  }) => {
    const formData = new FormData();

    // Append arrays
    payload.ready_for_change.forEach((item) =>
      formData.append("ready_for_change", item),
    );
    payload.hard_so_far.forEach((item) => formData.append("hard_so_far", item));
    payload.pressure_skills.forEach((item) =>
      formData.append("pressure_skills", item),
    );
    payload.non_negotiables.forEach((item) =>
      formData.append("non_negotiables", item),
    );
    payload.states_can_practice.forEach((item) =>
      formData.append("states_can_practice", item),
    );
    payload.result_unlock_first.forEach((item) =>
      formData.append("result_unlock_first", item),
    );

    // Append string fields
    formData.append("years_in_practice", payload.years_in_practice);
    formData.append("current_role", payload.current_role);
    formData.append("proof_text", payload.proof_text);
    formData.append("salary_min", payload.salary_min);
    formData.append("salary_max", payload.salary_max);
    formData.append("license_type", payload.license_type);
    formData.append("license_state", payload.license_state);
    formData.append("license_number", payload.license_number);
    formData.append("license_exp_month", payload.license_exp_month);
    formData.append("license_exp_year", payload.license_exp_year);

    // Append file
    formData.append("resume", payload.resume);

    const { data } = await apiClient.post("/onboarding/submit", formData);

    return data;
  },
};

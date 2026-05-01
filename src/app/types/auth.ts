export interface SignupDTO {
  email: string;
  password: string;
  full_name?: string;
  /** Screening invite short-code (Path A signup). Links the new account to the
   *  screening request. Omitted for generic Path B signups. */
  screening_slug?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface UserOut {
  user_id: string;
  email_id: string;
  full_name: string | null;
  profile_picture_url: string | null;
  has_completed_onboarding: boolean;
  /** Mirrors `user_profiles.user_authentication.onboarding_outcome`. */
  onboarding_outcome?: boolean;
  /** Mirrors DB `isemailverified`; drives OTP / verify-email for OAuth when false. */
  email_verified?: boolean;
}

export interface AuthResponse {
  user: UserOut;
  access_token: string;
  refresh_token: string;
  idToken?: string;
  refreshToken?: string;
}

export interface UserProfile {
  user_id: string;
  full_name: string;
  profile_picture: string;
  is_verified: boolean;
  /** Current role title from user_profiles.users; used for career pathway label. */
  current_role_title?: string | null;
  location_city: string;
  location_zip: string;
  phone_number: string;
  email: string;
  linkedin_url: string;
  instagram: string;
}

export interface UserBadge {
  email: string;
  is_verified: boolean;
}

export interface ProfileAnalytics {
  top_performer: number;
  present_title: string;
  // tradeoff_pref: string; // Not used for now
  market_rate_percentage: number;
  // market_rate_range: string[]; // Not used for now
  hospital_matches_percentage: number;
  // hospital_matches_count: number; // Not used for now
  clinician_demand_percentage: number;
  // clinician_demand_rating: number[]; // Not used for now
  _id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

// Resume API types
export interface ResumeHeader {
  year_of_experience: number;
  resume_completeness: number;
}

export interface ResumeExperience {
  employment_id: string;
  role_title: string;
  employer_name: string;
  employer_logo_url: string;
  employer_city: string;
  employer_state: string;
  start_date: string;
  end_date: string;
  total_years: number;
  transferable_skills: string[];
}

export interface ResumeEducation {
  education_id: string;
  education_level: string;
  education_institution: string;
  education_logo_url: string;
  institution_city: string;
  institution_state: string;
  start_date: string;
  end_date: string;
}

export interface ResumeCertification {
  certification_id: string;
  certification_type: string;
  issuing_organization: string;
  issuer_logo_url: string;
  issuance_date: string;
  expiration_date: string;
  verified: boolean;
}

export interface ResumeLicense {
  license_id: string;
  license_type: string;
  license_number: string;
  issuing_authority: string;
  issuer_logo_url: string;
  issuance_date: string;
  expiration_date: string;
  verified: boolean;
}

export interface ResumeSkill {
  skill_id: string;
  user_id: string;
  skill_name: string;
}

export interface ResumeTransferableSkill {
  transferable_skill_id: string;
  user_id: string;
  transferable_skill_name: string;
}

export interface ResumeVideoResume {
  media_id: string;
  media_type: string;
  media_url: string;
  media_thumbnail: string;
  media_title: string;
  media_summary: string;
  media_created_at: string;
  media_updated_at: string;
}

export interface UserResume {
  header: ResumeHeader;
  experience: ResumeExperience[];
  education: ResumeEducation[];
  certifications: ResumeCertification[];
  licenses: ResumeLicense[];
  skills: ResumeSkill[];
  transferableskills: ResumeTransferableSkill[];
  video_resumes: ResumeVideoResume[];
}

// Career API types
export interface CareerHistoryItem {
  employment_id: string;
  role_title: string;
  start_date: string;
  end_date: string;
  row_num: number;
  match_percentage: number;
  salary: number;
  salary_type: string;
  years_of_experience: number;
  employer_name: string;
  employer_city: string;
  employer_state: string;
  number_of_positions: number;
  // status: string; // Commented out for now
}

export interface CareerRequirement {
  title: string;
  value: boolean;
}

export interface ActivatedCareerPath {
  role_id: string;
  role_title: string;
  progression_type: string; // "vertical" | "lateral" | "alternate"
  start_date: string;
  end_date: string;
  row_num: number;
  match_percentage: number;
  avg_salary: number;
  salary_type: string;
  estimated_yoe: number;
  employer_name: string;
  employer_city: string;
  employer_state: string;
  number_of_positions: number;
  requirements: CareerRequirement[];
  education: CareerRequirement[];
  certifications: CareerRequirement[];
  keySkills: CareerRequirement[];
  // status: string; // Commented out for now
}

export interface UserCareer {
  email: string;
  career_history: Record<string, CareerHistoryItem[]>;
  activated_career_paths: ActivatedCareerPath[];
}

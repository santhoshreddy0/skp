"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLogin } from "./loginModal";
import ConfettiComponent from "./Confetti";
import { useAuth } from "@app/lib/hooks/useAuth";
import { buildLinkedInOAuthState } from "@app/lib/linkedinOAuth";
// SignupDTO type is available in @app/types/auth if needed
import {
  onboardingAPI,
  type PreviewResponse,
} from "@app/lib/api/endpoints/onboarding";
import { userProfileAPI } from "@app/lib/api/endpoints/userProfile";
import type { UserProfile, UserResume } from "@app/types/auth";
import { useDispatch } from "react-redux";
import { markOnboardingComplete } from "@app/lib/redux/slices/authSlice";
import { store } from "@app/lib/redux/store";
import { postAuthRedirectPath } from "@app/features/webapp/onboarding/config/talent-onboarding-mode";
import { Logo } from "@components/ui/Logo";
import { CalendarIcon, LocationIcon } from "@components/ui/NavIcons";
import { useForm } from "../../../../hooks/useForm";
import { FormField, FormGlobalError, Input } from "@components/ui/FormField";
import { breakpointsPx } from "@lib/design-tokens";
import { PRESETS } from "@lib/validation";
import type { FormSchema } from "@lib/validation";
import {
  isSignupEmailAlreadyExistsDetail,
  SIGNUP_ACCOUNT_EXISTS_ERROR,
} from "@app/lib/authErrors";

/** Remote employer logo, or `/Institution_Logo.svg` from `public` when missing / failed. */
const TENANT_LOGO_FALLBACK_SRC = "/Institution_Logo.svg";

function LogoImage({ src, alt }: { src?: string; alt: string }) {
  const [imgError, setImgError] = React.useState(false);
  React.useEffect(() => {
    setImgError(false);
  }, [src]);
  const useFallback = !src?.trim() || imgError;
  return (
    <img
      src={useFallback ? TENANT_LOGO_FALLBACK_SRC : src}
      alt={useFallback ? "" : alt}
      className="h-full w-full object-contain"
      onError={() => setImgError(true)}
      {...(useFallback ? { "aria-hidden": true as const } : {})}
    />
  );
}

// SVG Icons (same as signup.tsx)
function CareerPathwaysIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width="32" height="24" viewBox="0 0 32 24" fill="none" {...props}>
      <circle cx="29" cy="3" r="2.25" stroke="currentColor" strokeWidth="1.5" />
      <circle
        cx="29"
        cy="15"
        r="2.25"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="3"
        cy="9"
        r="2.25"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M24.5 17C16.844 18.914 14.683 19.454 7.5 21.25"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M3 18.75A2.25 2.25 0 1 0 3 23.25A2.25 2.25 0 0 0 3 18.75Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M24.6108 2.79321L7.20886 6.86602"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M24.5 13L12.6713 10.2168C11.3863 9.91443 11.3863 8.08557 12.6713 7.78323L24.5 5"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M7.5 11L18.9889 13.7852C20.2629 14.094 20.2629 15.906 18.9889 16.2148L7.5 19"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function JobMatchesIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width="33" height="25" viewBox="0 0 33 25" fill="none" {...props}>
      <circle
        cx="21.75"
        cy="10.5"
        r="9.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M13.9326 3.49121C18.1757 4.83924 21.25 8.81051 21.25 13.5C21.25 16.1937 20.234 18.6491 18.5664 20.5078C14.3239 19.1594 11.25 15.1891 11.25 10.5C11.25 7.80625 12.265 5.34997 13.9326 3.49121Z"
        fill="currentColor"
      />
      <path
        d="M11.7148 3.0459C11.397 3.01694 11.0753 3 10.75 3C4.95101 3 0.25 7.70101 0.25 13.5C0.25 19.299 4.95101 24 10.75 24C13.0414 24 15.1595 23.2633 16.8857 22.0176M10.5205 5.00488C5.9322 5.12653 2.25 8.88234 2.25 13.5C2.25 18.1944 6.05558 22 10.75 22C12.2449 22 13.6487 21.6122 14.8691 20.9346"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function UpdatesIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width="33" height="25" viewBox="0 0 33 25" fill="none" {...props}>
      <path
        d="M14.25 23H20.7742C25.7125 23 28.181 23 29.7155 21.6991C31.25 20.3981 31.25 18.0713 31.25 13.8831C31.25 9.69601 31.25 7.60189 29.7155 6.30094C28.181 5 25.7125 5 20.7742 5H15.5357C10.5974 5 8.12756 5 6.59305 6.30094C5.82579 6.95199 5.44147 7.80133 5.25 9.01172"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M11.3905 5.46516C12.0837 3.30957 12.4295 2.23177 13.2542 1.61588C14.0804 1 15.1754 1 17.3695 1H17.7378C19.9291 1 21.0255 1 21.8502 1.61588C22.6764 2.23177 23.0222 3.30957 23.7153 5.46516"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M4.60557 24L1.06033 24C0.758753 24 0.611314 23.6398 0.82577 23.4329L2.01869 22.2455C1.39088 21.6206 0.909224 20.8655 0.608045 20.0342C0.306867 19.2028 0.19357 18.3155 0.276225 17.4356C0.530891 14.6403 2.7894 12.3388 5.59743 12.0319C7.17193 11.8697 8.74739 12.3301 9.98393 13.3138C11.2205 14.2975 12.019 15.7257 12.2072 17.2902C12.3954 18.8547 11.9582 20.4301 10.99 21.6766C10.0218 22.9232 8.60006 23.7409 7.03161 23.9533C6.62951 24 6.28101 23.6865 6.28101 23.2862C6.28101 22.9526 6.52898 22.6724 6.85737 22.6324C9.19628 22.3455 11.0058 20.3375 10.9723 17.9292C10.9387 15.4542 8.84109 13.3662 6.34803 13.3261C3.73435 13.2861 1.58977 15.4009 1.58977 17.9959C1.58977 19.2835 2.11921 20.4509 2.96364 21.2982L4.36431 19.9039C4.57876 19.6904 4.94066 19.8372 4.94066 20.1374L4.94066 23.6664C4.94066 23.8532 4.79322 24 4.60557 24Z"
        stroke="currentColor"
        strokeWidth="0.5"
      />
    </svg>
  );
}

type SignupMethod = "google" | "linkedin" | "email" | null;

type Profile = {
  firstName: string;
  middleName: string;
  lastName: string;
  phone: string;
  email: string;
};

type ExperienceItem = {
  role: string;
  organization: string;
  location: string;
  dateRange: string;
  logoUrl?: string; // Employer logo URL from API
};

type EducationItem = {
  degree: string;
  institution: string;
  location?: string;
  dateRange: string;
  logoUrl?: string; // Education institution logo URL from API
};

type CertificationItem = {
  name: string;
  issuer: string;
  dateRange: string;
  logoUrl?: string; // Issuer logo URL from API
};

type LicenseItem = {
  name: string;
  issuer: string; // License Number
  state?: string; // State of Licensure (using issuing_authority)
  dateRange: string;
  logoUrl?: string; // Issuer logo URL from API
};

// Format date from YYYY-MM string, YYYY-MM-DD string, Date object, or null/undefined to "Mon YYYY" (e.g., "2020-01" -> "Jan 2020")
function formatMonthYear(dateInput: string | Date | null | undefined): string {
  // Handle null/undefined
  if (!dateInput) return "";

  // Handle "Present" string
  if (typeof dateInput === "string" && dateInput.toLowerCase() === "present") {
    return "Present";
  }

  // Handle Date objects (from API)
  if (dateInput instanceof Date) {
    const year = dateInput.getFullYear();
    const month = dateInput.getMonth() + 1;
    const monthStr = String(month).padStart(2, "0");
    return formatMonthYear(`${year}-${monthStr}`);
  }

  // Handle string format (existing logic)
  if (typeof dateInput !== "string") return "";

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  // Handle both YYYY-MM and YYYY-MM-DD formats
  const parts = dateInput.split("-");
  if (parts.length >= 2 && parts[0] && parts[1]) {
    const year = parts[0];
    const month = parseInt(parts[1], 10) - 1;
    if (month >= 0 && month < 12) {
      return `${months[month]} ${year}`;
    }
  }
  return dateInput;
}

// Parse full_name into firstName and lastName (last word = lastName, rest = firstName)
function parseFullName(fullName: string): {
  firstName: string;
  middleName: string;
  lastName: string;
} {
  if (!fullName || !fullName.trim()) {
    return { firstName: "", middleName: "", lastName: "" };
  }

  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) {
    return { firstName: "", middleName: "", lastName: "" };
  }

  if (parts.length === 1) {
    return { firstName: parts[0] || "", middleName: "", lastName: "" };
  }

  // Last word is lastName, rest is firstName
  const lastName = parts[parts.length - 1] || "";
  const firstName = parts.slice(0, -1).join(" ");

  return { firstName, middleName: "", lastName };
}

// Helper function to map API response to frontend state format
function mapPreviewResponseToState(response: PreviewResponse) {
  return {
    profile: {
      firstName: response.profile.first_name || "",
      middleName: response.profile.middle_name || "",
      lastName: response.profile.last_name || "",
      phone: response.profile.phone || "",
      email: response.profile.email || "",
    },
    workExperience: response.work_experience.map((item) => ({
      role: item.role,
      organization: item.organization,
      location: item.location,
      dateRange: `${formatMonthYear(item.start_date)} - ${formatMonthYear(item.end_date)}`,
    })),
    education: response.education.map((item) => ({
      degree: item.degree,
      institution: item.institution,
      location: item.location || "",
      dateRange: `${formatMonthYear(item.start_date)} - ${formatMonthYear(item.end_date)}`,
    })),
    certifications: response.certifications.map((item) => ({
      name: item.name,
      issuer: item.issuer,
      dateRange: formatMonthYear(item.expiration_date),
    })),
    licenses: response.licenses.map((item) => ({
      name: item.name,
      issuer: item.license_number,
      state: item.state,
      dateRange: formatMonthYear(item.expiration_date),
    })),
    resumeUrl: response.resume_url,
  };
}

// Helper function to map UserProfile and UserResume API responses to frontend state format
function mapUserProfileAndResumeToState(
  profile: UserProfile,
  resume: UserResume,
): {
  profile: Profile;
  workExperience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  licenses: LicenseItem[];
} {
  // Parse name
  const { firstName, lastName } = parseFullName(profile.full_name);

  return {
    profile: {
      firstName: firstName || "",
      middleName: "",
      lastName: lastName || "",
      phone: profile.phone_number || "",
      email: profile.email || "",
    },
    workExperience: resume.experience.map((exp) => {
      const startDate = formatMonthYear(exp.start_date);
      const endDate = exp.end_date ? formatMonthYear(exp.end_date) : "Present";
      return {
        role: exp.role_title || "",
        organization: exp.employer_name || "",
        location:
          [exp.employer_city, exp.employer_state].filter(Boolean).join(", ") ||
          "",
        dateRange: `${startDate} - ${endDate}`,
        logoUrl: exp.employer_logo_url || undefined,
      };
    }),
    education: resume.education.map((edu) => {
      const startDate = formatMonthYear(edu.start_date);
      const endDate = edu.end_date ? formatMonthYear(edu.end_date) : "Present";
      return {
        degree: edu.education_level || "",
        institution: edu.education_institution || "",
        location:
          [edu.institution_city, edu.institution_state]
            .filter(Boolean)
            .join(", ") || "",
        dateRange: `${startDate} - ${endDate}`,
        logoUrl: edu.education_logo_url || undefined,
      };
    }),
    certifications: resume.certifications.map((cert) => ({
      name: cert.certification_type || "",
      issuer: cert.issuing_organization || "",
      dateRange: formatMonthYear(cert.expiration_date || null),
      logoUrl: cert.issuer_logo_url || undefined,
    })),
    licenses: resume.licenses.map((lic) => ({
      name: lic.license_type || "",
      issuer: lic.license_number || "",
      state: lic.issuing_authority || "", // Using issuing_authority instead of state
      dateRange: formatMonthYear(lic.expiration_date || null),
      logoUrl: lic.issuer_logo_url || undefined,
    })),
  };
}

export default function SignupPage() {
  const dispatch = useDispatch();
  const { open: openLogin } = useLogin();
  const router = useRouter();
  const { signup, loginWithGoogle, isLoading, error, createSession } =
    useAuth();

  // Hydration fix: prevent SSR/client mismatch from browser extensions (e.g., password managers)
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  // TEMPORARY: Skip login/signup steps for styling adjustments
  const [step, setStep] = React.useState<number>(0);
  // const [step, setStep] = React.useState<number>(2); // Start from step 2 to skip auth
  const [method, setMethod] = React.useState<SignupMethod>(null);
  const [showConfetti, setShowConfetti] = React.useState<boolean>(false);
  const [isOnboardingSubmitting, setIsOnboardingSubmitting] =
    React.useState<boolean>(false);
  const [isOAuthLoading, setIsOAuthLoading] = React.useState(false);
  const [isLoadingPreview, setIsLoadingPreview] = React.useState(false);
  const [previewError, setPreviewError] = React.useState<string | null>(null);

  const [showPassword, setShowPassword] = React.useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = React.useState(false);
  const [signupEmailExistsBanner, setSignupEmailExistsBanner] =
    React.useState(false);

  const SIGNUP_FORM_SCHEMA: FormSchema<{
    fullName: string;
    email: string;
    password: string;
  }> = {
    fullName: PRESETS.fullName,
    email: PRESETS.email,
    password: PRESETS.password,
  };

  const signupForm = useForm({
    initialValues: { fullName: "", email: "", password: "" },
    schema: SIGNUP_FORM_SCHEMA,
    validateOnBlur: false,
    onSubmit: async (values) => {
      const name = String(values.fullName).trim();
      const emailVal = String(values.email).trim();
      const result = await signup({
        email: emailVal,
        password: String(values.password),
        full_name: name,
      });
      if (result.type && result.type.includes("rejected")) {
        const msg =
          result && typeof result === "object" && "payload" in result
            ? String((result as { payload?: unknown }).payload ?? "")
            : "";
        if (isSignupEmailAlreadyExistsDetail(msg)) {
          setSignupEmailExistsBanner(true);
          router.push(`/login?email=${encodeURIComponent(emailVal)}`);
          return;
        }
        throw new Error(msg || "Signup failed");
      }
      setSignupEmailExistsBanner(false);
      try {
        await createSession(false);
      } catch {
        // continue
      }
      const [first, ...rest] = name.split(" ");
      setProfile((p) => ({
        ...p,
        firstName: first || "",
        lastName: rest.join(" "),
        email: emailVal,
      }));
      setStep(2);
    },
  });

  const {
    values,
    errors,
    touched,
    isSubmitting: isFormSubmitting,
    formError,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
  } = signupForm;

  const signupStep1FieldChange = React.useCallback(
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      setSignupEmailExistsBanner(false);
      handleChange(e);
    },
    [handleChange],
  );
  const fullName = values.fullName ?? "";
  const email = values.email ?? "";
  const password = values.password ?? "";

  const passwordRequirements = React.useMemo(() => {
    return {
      minLength: (password ?? "").length >= 8,
      hasUppercase: /[A-Z]/.test(password ?? ""),
      hasLowercase: /[a-z]/.test(password ?? ""),
      hasNumber: /[0-9]/.test(password ?? ""),
    };
  }, [password]);

  const passwordStrength = React.useMemo(() => {
    return Object.values(passwordRequirements).filter(Boolean).length;
  }, [passwordRequirements]);

  // Upload step
  const [resumeFile, setResumeFile] = React.useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = React.useState<number>(0);
  const [isUploading, setIsUploading] = React.useState<boolean>(false);
  const [resumePreviewUrl, setResumePreviewUrl] = React.useState<string | null>(
    null,
  );
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  type FileInputWithPicker = HTMLInputElement & { showPicker?: () => void };

  // Review step data (editable, scrollable)
  const [profile, setProfile] = React.useState<Profile>({
    firstName: "",
    middleName: "",
    lastName: "",
    phone: "",
    email: "",
  });

  const [workExperience, setWorkExperience] = React.useState<ExperienceItem[]>(
    [],
  );

  const [showAllWorkExperience, setShowAllWorkExperience] =
    React.useState(false);

  const [education, setEducation] = React.useState<EducationItem[]>([]);

  const [certifications, setCertifications] = React.useState<
    CertificationItem[]
  >([]);

  const [licenses, setLicenses] = React.useState<LicenseItem[]>([]);

  // Preferences state
  const [yearsInPractice, setYearsInPractice] = React.useState("");
  const [currentRole, setCurrentRole] = React.useState("");
  const [readyForChange, setReadyForChange] = React.useState<string[]>([]);
  const [hardSoFar, setHardSoFar] = React.useState<string[]>([]);
  const [step2Errors, setStep2Errors] = React.useState<Record<string, string>>(
    {},
  );
  React.useEffect(() => {
    if (step !== 2) setStep2Errors({});
  }, [step]);
  const [step3Errors, setStep3Errors] = React.useState<Record<string, string>>(
    {},
  );
  React.useEffect(() => {
    if (step !== 3) setStep3Errors({});
  }, [step]);
  const [pressureSkills, setPressureSkills] = React.useState<string[]>([]);
  const [proofText, setProofText] = React.useState("");
  const [nonNegotiables, setNonNegotiables] = React.useState<string[]>([]);
  const [salaryMin, setSalaryMin] = React.useState("");
  const [salaryMax, setSalaryMax] = React.useState("");
  const [statesCanPractice, setStatesCanPractice] = React.useState<string[]>(
    [],
  );
  const [resultUnlockFirst, setResultUnlockFirst] = React.useState<string[]>(
    [],
  );
  const [consentChecked, setConsentChecked] = React.useState<boolean>(false);
  const [licenseType] = React.useState("Registered Nurse (RN)");
  const [licenseState] = React.useState("California");
  const [licenseNumber] = React.useState("");
  const [licenseMonth] = React.useState("September");
  const [licenseYear] = React.useState("2024");

  // State for tracking which items are being edited
  const [editingWorkExperience, setEditingWorkExperience] = React.useState<
    number | null
  >(null);
  const [editingEducation, setEditingEducation] = React.useState<number | null>(
    null,
  );
  const [editingCertification, setEditingCertification] = React.useState<
    number | null
  >(null);
  const [editingLicense, setEditingLicense] = React.useState<number | null>(
    null,
  );
  const [hoveredWorkExperience, setHoveredWorkExperience] = React.useState<
    number | null
  >(null);
  const [hoveredEducation, setHoveredEducation] = React.useState<number | null>(
    null,
  );
  const [hoveredCertification, setHoveredCertification] = React.useState<
    number | null
  >(null);
  const [hoveredLicense, setHoveredLicense] = React.useState<number | null>(
    null,
  );

  React.useEffect(() => {
    if (email) {
      setProfile((p) => ({ ...p, email }));
    }
  }, [email]);

  // Track if we've already fetched user data for step 6
  const hasFetchedUserData = React.useRef(false);

  // Fetch user profile and resume data when entering step 6 (independent of preferences)
  React.useEffect(() => {
    async function fetchUserData() {
      if (step !== 6) {
        // Reset the flag when leaving step 6
        hasFetchedUserData.current = false;
        return;
      }

      // Only fetch once per step 6 entry
      if (hasFetchedUserData.current) return;
      hasFetchedUserData.current = true;

      setIsLoadingPreview(true);
      setPreviewError(null);

      try {
        // Fetch user profile and resume data in parallel
        const [profileData, resumeData] = await Promise.all([
          userProfileAPI.getUserProfile(),
          userProfileAPI.getUserResume(),
        ]);

        // Map API responses to frontend state format
        const mappedData = mapUserProfileAndResumeToState(
          profileData,
          resumeData,
        );

        // Update all state with the fetched data (overwrites any existing data including firstName/lastName from signup)
        setProfile(mappedData.profile);
        setWorkExperience(mappedData.workExperience);
        setEducation(mappedData.education);
        setCertifications(mappedData.certifications);
        setLicenses(mappedData.licenses);
      } catch (err) {
        console.error("Failed to fetch user data:", err);
        const status =
          err && typeof err === "object" && "response" in err
            ? (err as { response?: { status?: number } }).response?.status
            : 0;
        if (status === 401) {
          // Returning onboarding requires an authenticated session.
          // If session is missing/expired, send the user back to login.
          router.replace("/auth?mode=login");
          return;
        }
        // Extract error message from API response
        const errorMessage =
          err && typeof err === "object" && "response" in err
            ? (err as { response?: { data?: { detail?: string } } }).response
                ?.data?.detail || "Failed to load user data. Please try again."
            : "Failed to load user data. Please try again.";
        setPreviewError(errorMessage);
      } finally {
        setIsLoadingPreview(false);
      }
    }

    fetchUserData();
  }, [step]);

  // Handle URL params: step=2 (from AuthPage signup or LinkedIn callback) → show onboarding
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const stepParam = params.get("step");
    if (stepParam === "2") {
      setStep(2);
      const newUrl =
        window.location.pathname +
        (params.get("returning") === "true" ? "?returning=true" : "");
      window.history.replaceState({}, "", newUrl);
      if (params.get("signup") === "linkedin") {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        if (user.full_name) {
          const [first, ...rest] = user.full_name.trim().split(" ");
          setProfile((p) => ({
            ...p,
            firstName: first || "",
            lastName: rest.join(" "),
            email: user.email || "",
          }));
        }
      }
    }
  }, []);

  const minHeightForWideStyle = 900;
  const [use1920Style, setUse1920Style] = React.useState(false);

  React.useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      setUse1920Style(
        width >= breakpointsPx.laptop && height >= minHeightForWideStyle,
      );
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Add keyframe animation and responsive CSS variables
  React.useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      /* Base laptop style (default) */
      :root {
        --container-padding: 56px;
        --logo-size: 56px;
        --left-padding: 120px;
        --image-max-width: 650px;
        --image-aspect-ratio: 1.507; /* 550/365 */
        --section-gap: 56px;
        --button-height: 56px;
        --input-height: 56px;
        --oauth-gap: 22px;
      }

      /* Wide style: width >= laptop breakpoint AND min-height */
      @media (min-width: ${breakpointsPx.laptop}px) and (min-height: ${minHeightForWideStyle}px) {
        :root {
          --container-padding: 64px;
          --logo-size: 64px;
          --left-padding: 160px;
          --image-max-width: 780px;
          --section-gap: 64px;
          --button-height: 64px;
          --input-height: 56px;
          --oauth-gap: 24px;
        }
      }

      /* Force laptop style: hide 2xl elements and show non-2xl elements */
      .force-1440-style .hidden.\\32xl\\:inline,
      .force-1440-style .hidden.\\32xl\\:flex,
      .force-1440-style .hidden.\\32xl\\:block {
        display: none !important;
      }
      .force-1440-style .\\32xl\\:hidden {
        display: initial !important;
      }
      /* Override 2xl spacing and sizing */
      .force-1440-style [class*="2xl\\:"] {
        /* Reset 2xl specific styles by not applying them */
      }

      /* Figma layout: left visual block, right form */
      :root {
        --auth-visual-width: 33.333%;
        --auth-form-max-width: 400px;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  async function handleGoogleSignup() {
    setIsOAuthLoading(true);
    console.log("🔵 Signup Page: Google signup starting");
    try {
      const result = await loginWithGoogle();

      if (result && "type" in result && result.type === "cancelled") {
        console.log("🟡 User cancelled Google sign-in");
        setIsOAuthLoading(false);
        return;
      }

      if (result && "type" in result && result.type.includes("fulfilled")) {
        console.log("🔵 Google signup result received");

        // Check if onboarding needed
        const authState = store.getState().auth;
        const hasCompletedOnboarding = authState.hasCompletedOnboarding;

        console.log("🔵 Has completed onboarding?", hasCompletedOnboarding);

        // 🔥 ALWAYS create session after OAuth login
        await createSession(true);

        if (!hasCompletedOnboarding) {
          router.push(postAuthRedirectPath(false));
        } else {
          console.log("🟢 EXISTING USER: post-auth redirect");
          router.push(postAuthRedirectPath(true));
        }
      } else if (
        result &&
        "type" in result &&
        result.type.includes("rejected")
      ) {
        alert("Google sign-in failed. Please try again.");
      }
    } catch (err: unknown) {
      console.error("🔴 Google signup error:", err);
      alert("Google signup failed. Please try again.");
    } finally {
      setIsOAuthLoading(false);
    }
  }

  function handleLinkedInSignup() {
    const clientId = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID;
    const redirectUri = `${window.location.origin}/auth/linkedin/callback`;

    if (!clientId) {
      alert("LinkedIn integration not configured.");
      return;
    }

    const state = buildLinkedInOAuthState("signup", "page");

    // ✅ Store flags for signup flow from page
    sessionStorage.setItem("linkedin_oauth_state", state);
    sessionStorage.setItem("linkedin_signup_flow", "true");
    sessionStorage.setItem("linkedin_signup_source", "page"); // Different source

    const authUrl =
      `https://www.linkedin.com/oauth/v2/authorization?` +
      `response_type=code&` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `state=${encodeURIComponent(state)}&` +
      `scope=${encodeURIComponent("openid profile email")}`;

    window.location.href = authUrl;
  }
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  async function handleSubmitOnboarding() {
    if (!resumeFile) {
      alert("Please upload your resume");
      return;
    }

    setIsOnboardingSubmitting(true);
    // TEMP OVERRIDE (local dev): mark onboarding complete on submit click.
    dispatch(markOnboardingComplete());
    try {
      // Submit onboarding data (session was already created during signup)
      // await onboardingAPI.submit({
      //   resume: resumeFile,
      //   years_in_practice: yearsInPractice,
      //   current_role: currentRole,
      //   ready_for_change: readyForChange,
      //   hard_so_far: hardSoFar,
      //   pressure_skills: pressureSkills,
      //   proof_text: proofText,
      //   non_negotiables: nonNegotiables,
      //   salary_min: salaryMin,
      //   salary_max: salaryMax,
      //   states_can_practice: statesCanPractice,
      //   result_unlock_first: resultUnlockFirst,
      //   license_type: licenseType,
      //   license_state: licenseState,
      //   license_number: licenseNumber,
      //   license_exp_month: licenseMonth,
      //   license_exp_year: licenseYear,
      // });
      // TEMP OVERRIDE (local dev): mark onboarding complete on submit success.
      // dispatch(markOnboardingComplete());
      // Navigate to career page with flag to show welcome modal
      // Use window.location.href to force full page load so useEffect runs
      window.location.href = "/career?welcome=true";
    } catch (err: unknown) {
      let errorMessage = "Failed to save.";
      if (err && typeof err === "object" && "response" in err) {
        const axiosError = err as { response?: { data?: { detail?: string } } };
        errorMessage = axiosError.response?.data?.detail || errorMessage;
      }
      console.error("handleSubmitOnboarding error:", err);
      alert(errorMessage);
    } finally {
      //temporary override to show loading state
      setIsSubmitting(true);
    }
  }

  function handleNext() {
    if (step === 0 && !method) return;

    // Step 1 email signup is handled by form submit (useForm handleSubmit)
    if (step === 1 && method === "email") return;

    // Step 2: validate all preferences are required
    if (step === 2) {
      const err: Record<string, string> = {};
      if (!yearsInPractice?.trim())
        err.yearsInPractice = "This field is required";
      if (!currentRole?.trim()) err.currentRole = "This field is required";
      if (!readyForChange.length)
        err.readyForChange = "Select at least one option";
      if (!hardSoFar.length) err.hardSoFar = "Select at least one option";
      if (Object.keys(err).length > 0) {
        setStep2Errors(err);
        return;
      }
      setStep2Errors({});
    }

    // Step 3: validate all "What drives you" fields are required
    if (step === 3) {
      const err: Record<string, string> = {};
      if (!pressureSkills.length)
        err.pressureSkills = "Must select at least one";
      if (!proofText?.trim()) err.proofText = "This field is required";
      if (!nonNegotiables.length)
        err.nonNegotiables = "Must select at least one";
      if (!salaryMin?.trim()) err.salaryMin = "This field is required";
      if (!salaryMax?.trim()) err.salaryMax = "This field is required";
      if (Object.keys(err).length > 0) {
        setStep3Errors(err);
        return;
      }
      setStep3Errors({});
    }

    // Step 7 is the final step - submit onboarding and go to career page
    if (step === 7) {
      handleSubmitOnboarding();
      return;
    }

    setStep((s) => Math.min(s + 1, 7));
  }

  function handleBack() {
    setStep((s) => Math.max(s - 1, 0));
  }

  function onChooseMethod(next: SignupMethod) {
    setMethod(next);
    setStep(1);
  }

  function onDropFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files.item(0);
    if (!file) return;

    setResumeFile(file);
    setUploadProgress(0);
    setIsUploading(true);

    try {
      const url = URL.createObjectURL(file);
      if (resumePreviewUrl) URL.revokeObjectURL(resumePreviewUrl);
      setResumePreviewUrl(url);
    } catch {}

    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setUploadProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setIsUploading(false);
        if (step === 4) {
          setTimeout(() => setStep(5), 300);
        }
      }
    }, 100);
  }

  function removeFile() {
    setResumeFile(null);
    setUploadProgress(0);
    setIsUploading(false);
    if (resumePreviewUrl) {
      URL.revokeObjectURL(resumePreviewUrl);
      setResumePreviewUrl(null);
    }
  }

  React.useEffect(() => {
    return () => {
      if (resumePreviewUrl) URL.revokeObjectURL(resumePreviewUrl);
    };
  }, [resumePreviewUrl]);

  function FieldLabel({
    children,
    required,
  }: {
    children: React.ReactNode;
    required?: boolean;
  }) {
    return (
      <label className="block mb-1 desktop:mb-2 2k:mb-2 text-text-primary text-sm 2k:text-base font-[family-name:var(--font-lexend)] font-semibold">
        {children}
        {required && (
          <span className="text-red-500" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
    );
  }

  function getProgressIndex(currentStep: number): number {
    // 5 dots: [Prefs1, Drives, Upload (2 screens), Preview, Experience] - Step 8 (Details) is removed
    if (currentStep === 2) return 0;
    if (currentStep === 3) return 1;
    if (currentStep === 4 || currentStep === 5) return 2;
    if (currentStep === 6) return 3;
    if (currentStep === 7) return 4;
    return -1;
  }

  function ProgressDots({ active }: { active: number }) {
    return (
      <div className="flex items-center gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className={`h-2 rounded-full ${i === active ? "w-5 bg-[#46E9D9]" : "w-2.5 bg-[#D4D4D4]"}`}
          />
        ))}
      </div>
    );
  }

  function ToggleChip({
    label,
    selected,
    onToggle,
  }: {
    label: string;
    selected: boolean;
    onToggle: () => void;
  }) {
    return (
      <button
        type="button"
        onClick={onToggle}
        className={`rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 transition-colors cursor-pointer font-[family-name:var(--font-be-vietnam-pro)]
          h-9 text-xs leading-none
          2k:h-11 2k:text-sm 2k:border-[1.5px]
          ${
            selected
              ? "border-border-brand bg-[#46E9D9] text-text-primary 2k:border-[1.5px]"
              : "border-border-default text-text-primary bg-white hover:border-border-brand hover:bg-teal-100"
          }`}
      >
        {label}
      </button>
    );
  }

  function MultiSelectListbox({
    selected,
    onChange,
    options,
    placeholder = "Select",
  }: {
    selected: string[];
    onChange: (v: string[]) => void;
    options: string[];
    placeholder?: string;
  }) {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const [showAll, setShowAll] = React.useState(false);
    const ref = React.useRef<HTMLDivElement | null>(null);
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    React.useEffect(() => {
      function onDoc(e: PointerEvent) {
        if (!ref.current) return;
        const t = e.target as Node | null;
        if (t && !ref.current.contains(t)) {
          setOpen(false);
          setSearch("");
          setShowAll(false);
        }
      }
      document.addEventListener("pointerdown", onDoc);
      return () => document.removeEventListener("pointerdown", onDoc);
    }, []);

    const filtered = options.filter((opt) =>
      opt.toLowerCase().includes(search.toLowerCase()),
    );

    const displayOptions = showAll ? filtered : filtered.slice(0, 10);
    const hasMore = filtered.length > 10 && !showAll;

    const addOption = (val: string) => {
      if (!selected.includes(val)) {
        onChange([...selected, val]);
      }
    };

    const removeOption = (val: string) => {
      onChange(selected.filter((v) => v !== val));
    };

    return (
      <div className="relative max-w-md" ref={ref}>
        {selected.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2 max-h-24 overflow-y-auto">
            {selected.map((state) => (
              <div
                key={state}
                className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-sm text-teal-800"
              >
                <span>{state}</span>
                <button
                  type="button"
                  onClick={() => removeOption(state)}
                  className="hover:text-teal-600"
                  aria-label={`Remove ${state}`}
                >
                  <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            className={`w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border px-3 pr-10 h-9 2k:h-11 text-xs 2k:text-sm outline-none focus:ring-0 font-[family-name:var(--font-be-vietnam-pro)] ${open ? "border-[#001A32]" : "border-border-default"} ${search ? "text-text-primary" : "text-[#6E6E6E]"}`}
            onFocus={() => {
              setOpen(true);
            }}
            placeholder={
              selected.length > 0 ? "Add more states..." : placeholder
            }
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
            }}
            onClick={() => setOpen(true)}
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            onClick={() => {
              setOpen(!open);
              if (!open) inputRef.current?.focus();
            }}
          >
            <svg
              className={`h-5 w-5 transform transition-transform duration-150 ${
                open ? "rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {open && (
          <div
            role="listbox"
            aria-multiselectable
            className="absolute z-10 mt-2 max-h-60 w-full overflow-auto rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-200 bg-white shadow-md"
          >
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                No states found
              </div>
            ) : (
              <>
                {displayOptions.map((opt) => {
                  const isSelected = selected.includes(opt);
                  return (
                    <div
                      key={opt}
                      role="option"
                      aria-selected={isSelected}
                      className={`cursor-pointer px-3 py-2 text-xs 2k:text-sm transition-colors duration-100 ease-in-out font-[family-name:var(--font-be-vietnam-pro)] text-text-primary ${isSelected ? "bg-teal-100" : "bg-transparent hover:bg-teal-100"}`}
                      onClick={() => {
                        if (isSelected) removeOption(opt);
                        else addOption(opt);
                        setSearch("");
                      }}
                    >
                      {opt}
                    </div>
                  );
                })}
                {hasMore && (
                  <button
                    type="button"
                    className="w-full px-3 py-2 text-left text-sm text-blue-600 hover:bg-gray-50"
                    onClick={() => setShowAll(true)}
                  >
                    More... ({filtered.length - 10} more states)
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  function SingleSelectListbox({
    selected,
    onChange,
    options,
    placeholder = "Select",
  }: {
    selected: string;
    onChange: (v: string) => void;
    options: string[];
    placeholder?: string;
  }) {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const [showAll, setShowAll] = React.useState(false);
    const ref = React.useRef<HTMLDivElement | null>(null);
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    // Close dropdown on outside click
    React.useEffect(() => {
      function onDoc(e: PointerEvent) {
        if (!ref.current) return;
        const t = e.target as Node | null;
        if (t && !ref.current.contains(t)) {
          setOpen(false);
          setSearch("");
          setShowAll(false);
        }
      }
      document.addEventListener("pointerdown", onDoc);
      return () => document.removeEventListener("pointerdown", onDoc);
    }, []);

    const filtered = options.filter((opt) =>
      opt.toLowerCase().includes(search.toLowerCase()),
    );

    const displayOptions = showAll ? filtered : filtered.slice(0, 10);
    const hasMore = filtered.length > 10 && !showAll;

    const selectOption = (val: string) => {
      onChange(val);
      setOpen(false);
      setSearch("");
    };

    return (
      <div className="relative max-w-md" ref={ref}>
        {/* Search input */}
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            className={`w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border px-3 pr-10 h-9 2k:h-11 text-xs 2k:text-sm outline-none focus:ring-0 font-[family-name:var(--font-be-vietnam-pro)] ${open ? "border-[#001A32]" : "border-border-default"} ${(open ? search : selected) ? "text-text-primary" : "text-[#6E6E6E]"}`}
            onFocus={() => {
              setOpen(true);
              setSearch("");
            }}
            placeholder={placeholder}
            value={open ? search : selected || ""}
            onChange={(e) => {
              setSearch(e.target.value);
            }}
            onClick={() => {
              setOpen(true);
              setSearch("");
            }}
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            onClick={() => {
              setOpen(!open);
              if (!open) inputRef.current?.focus();
            }}
          >
            <svg
              className={`h-5 w-5 transform transition-transform duration-150 ${
                open ? "rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {/* Dropdown */}
        {open && (
          <div
            role="listbox"
            className="absolute z-10 mt-2 max-h-60 w-full overflow-auto rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-200 bg-white shadow-md"
          >
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">
                No options found
              </div>
            ) : (
              <>
                {displayOptions.map((opt) => {
                  const isSelected = selected === opt;
                  return (
                    <div
                      key={opt}
                      role="option"
                      aria-selected={isSelected}
                      className={`cursor-pointer px-3 py-2 text-xs 2k:text-sm transition-colors duration-100 ease-in-out font-[family-name:var(--font-be-vietnam-pro)] text-text-primary ${isSelected ? "bg-teal-100" : "bg-transparent hover:bg-teal-100"}`}
                      onClick={() => selectOption(opt)}
                    >
                      {opt}
                    </div>
                  );
                })}
                {hasMore && (
                  <button
                    type="button"
                    className="w-full px-3 py-2 text-left text-sm text-blue-600 hover:bg-gray-50"
                    onClick={() => setShowAll(true)}
                  >
                    More... ({filtered.length - 10} more options)
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  function multiToggle(
    state: string[],
    setState: (v: string[]) => void,
    label: string,
  ) {
    setState(
      state.includes(label)
        ? state.filter((x) => x !== label)
        : [...state, label],
    );
  }

  function StepHeader() {
    const title =
      step === 2
        ? `Hi ${profile.firstName || "there"}! Tell us your preferences`
        : step === 3
          ? "What Drives You"
          : step === 4
            ? "Upload your resume"
            : step === 5
              ? "Upload your resume"
              : step === 6
                ? "Preview Your Resume"
                : step === 7
                  ? "Your Experience, Your Way"
                  : "Welcome to Talentix!";

    const sub =
      step === 2
        ? "Your answers help us see where you are now and what's getting in the way, so we can focus on the changes that matter most to you."
        : step === 3
          ? "A few questions about the strengths and principles you rely on."
          : step === 4
            ? "Drag and drop your resume or export your CV from LinkedIn and upload."
            : step === 5
              ? "Our AI will analyze your skills in your resume."
              : step === 6
                ? "Please confirm or correct your information."
                : step === 7
                  ? "Share your practice setting and priorities to unlock your ideal results."
                  : "You're all set! Let's explore your personalized career journey.";

    const isWelcomeScreen = step === 9;
    if (isWelcomeScreen) return null;

    // Original layout: pt-64px + logo 56px + mt-40px = title at 160px from top
    // Now with absolute logo: keep title at same 160px position
    return (
      <div
        className="relative pb-0"
        style={{
          paddingLeft: "64px",
          paddingRight: "var(--container-padding, 56px)",
          // 64px (logo top) + 56px (logo) + 40px (gap) = 160px for laptop
          paddingTop: "160px",
        }}
      >
        {/* Logo - absolutely positioned at 64px from top and left */}
        {/* Laptop: 56x56, Desktop: 64x64 using CSS variable */}
        <div
          className="absolute"
          style={{
            top: "64px",
            left: "64px",
          }}
        >
          <Logo
            variant="light"
            style={{
              width: "var(--logo-size, 56px)",
              height: "var(--logo-size, 56px)",
            }}
          />
        </div>
        {/* Title and subtitle */}
        <div className="text-left">
          <h3 className="font-[family-name:var(--font-lexend)] font-semibold text-2xl text-text-primary text-left desktop:leading-[29px] 2k:leading-normal">
            <span className="2k:hidden">{title}</span>
            <span className="hidden 2k:inline text-[32px]">{title}</span>
          </h3>
          <p className="max-w-[620px] font-[family-name:var(--font-be-vietnam-pro)] font-normal text-xs text-text-primary text-left whitespace-nowrap mt-1 desktop:mt-[2px] desktop:leading-[18px] 2k:mt-2 2k:leading-normal">
            <span className="2k:hidden">{sub}</span>
            <span className="hidden 2k:inline text-sm">{sub}</span>
          </p>
        </div>
      </div>
    );
  }

  const fadeInStyle = {
    animation: "fadeIn 0.3s ease-out",
  };

  const isWelcomeScreen = step === 9;

  // Render welcome screen (step 9) as full page
  if (isWelcomeScreen) {
    return (
      <div className="relative min-h-screen bg-white w-full flex flex-col">
        {/* Blue Top Section */}
        <div className="relative bg-[#14395C] h-[173px] flex flex-col items-center justify-center text-center overflow-hidden">
          {showConfetti && (
            <div className="absolute inset-0 z-10">
              <ConfettiComponent
                isActive={showConfetti}
                onComplete={() => setShowConfetti(false)}
              />
            </div>
          )}

          <div className="absolute inset-0">
            <img
              // src="/Topography Mask.svg"
              src="/Topography.svg"
              alt=""
              className="w-full h-full object-cover opacity-90"
            />
          </div>

          <div className="relative z-10 mb-3">
            <Logo variant="dark" size={48} className="mx-auto" />
          </div>

          <div className="relative z-10">
            <h2 className="text-2xl font-bold text-white">
              👋 Welcome aboard, {profile.firstName || "there"}!
            </h2>
          </div>
        </div>

        {/* White Bottom Section */}
        <div className="bg-white flex-1 flex flex-col justify-center px-12">
          <div className="text-center mb-8">
            <p className="text-text-primary text-sm">
              We&apos;re here to guide you through everything you need to feel
              confident, prepared, and excited for what&apos;s ahead.
              <br />
              Here&apos;s what you can look forward to:
            </p>
          </div>

          <div className="flex justify-center mb-8">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <CareerPathwaysIcon className="w-6 h-6 text-text-primary flex-shrink-0" />
                <span className="text-sm font-medium text-text-primary">
                  Building personalized career path
                </span>
              </div>
              <div className="flex items-center gap-3">
                <JobMatchesIcon className="w-6 h-6 text-text-primary flex-shrink-0" />
                <span className="text-sm font-medium text-text-primary">
                  Applying to the best-matching roles
                </span>
              </div>
              <div className="flex items-center gap-3">
                <UpdatesIcon className="w-6 h-6 text-text-primary flex-shrink-0" />
                <span className="text-sm font-medium text-text-primary">
                  Tracking your application progress
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              onClick={handleSubmitOnboarding}
              className="px-6 py-3 rounded-[8px] font-semibold text-sm transition-all hover:scale-105 flex items-center gap-2 bg-[#46E9D9] text-text-primary"
            >
              Start Your Journey 🚀
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Prevent hydration mismatch from browser extensions
  if (!mounted) {
    return (
      <div className="relative min-h-screen bg-white w-full flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-screen bg-white w-full ${!use1920Style ? "force-1440-style" : ""}`}
    >
      <div
        className={`relative z-[1000] bg-white flex flex-col ${
          isWelcomeScreen
            ? "max-w-[480px] h-[520px] mx-auto overflow-hidden"
            : step === 0 || step === 1
              ? "w-full min-h-screen"
              : "w-full h-screen overflow-hidden"
        }`}
      >
        {/* Loading overlay */}
        {(isFormSubmitting ||
          isOnboardingSubmitting ||
          isLoading ||
          isOAuthLoading) && (
          <div className="absolute inset-0 z-[9999] flex items-center justify-center bg-white/80">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-500 border-t-transparent" />
          </div>
        )}

        {/* Desktop/Laptop Layout for Steps 0 and 1 — Figma: left visual block, right form */}
        {(step === 0 || step === 1) && (
          <div className="w-full min-h-screen flex flex-row">
            {/* Left: Visual block (light gray, rounded right) */}
            <div
              className="flex items-center justify-center min-h-screen flex-1 rounded-r-3xl overflow-hidden"
              style={{
                width: "var(--auth-visual-width, 33.333%)",
                minWidth: "var(--auth-visual-width, 33.333%)",
                background: "#DCE1E5",
              }}
            />

            {/* Right: Form column (white, centered) */}
            <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-white py-12 px-8">
              <div
                className="flex flex-col items-center w-full"
                style={{ maxWidth: "var(--auth-form-max-width, 400px)" }}
              >
                <Logo
                  variant="light"
                  style={{
                    width: "var(--logo-size, 64px)",
                    height: "var(--logo-size, 64px)",
                  }}
                />
                <p
                  className="mt-3 text-center text-base font-normal font-[family-name:var(--font-be-vietnam-pro)]"
                  style={{ color: "#23345A" }}
                >
                  Signing up takes less than 60 seconds.
                </p>

                {/* Sign up / Log in toggle — Sign up selected (Figma: single rounded bar, no internal border) */}
                <div
                  className="mt-8 flex w-full overflow-hidden rounded-xl"
                  style={{ height: "52px" }}
                >
                  <span
                    className="flex flex-1 items-center justify-center text-base font-semibold font-[family-name:var(--font-be-vietnam-pro)] text-white"
                    style={{ backgroundColor: "#001A32" }}
                  >
                    Sign up
                  </span>
                  <button
                    type="button"
                    onClick={() => router.push("/login")}
                    className="flex flex-1 items-center justify-center text-base font-semibold font-[family-name:var(--font-be-vietnam-pro)] transition-colors hover:opacity-90"
                    style={{ backgroundColor: "#F5F5F5", color: "#23345A" }}
                  >
                    Log in
                  </button>
                </div>

                {step === 0 ? (
                  <>
                    {/* Sign up with Google */}
                    <button
                      onClick={handleGoogleSignup}
                      disabled={
                        isFormSubmitting ||
                        isOnboardingSubmitting ||
                        isOAuthLoading ||
                        isLoading
                      }
                      className="mt-6 w-full flex items-center justify-center gap-3 rounded-xl border border-border-default bg-white py-3 px-4 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-[family-name:var(--font-be-vietnam-pro)] font-medium text-base text-text-primary"
                      style={{ height: "var(--button-height, 56px)" }}
                    >
                      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      {isOAuthLoading ? "Connecting..." : "Sign up with Google"}
                    </button>

                    <button
                      onClick={handleLinkedInSignup}
                      disabled={
                        isFormSubmitting ||
                        isOnboardingSubmitting ||
                        isOAuthLoading ||
                        isLoading
                      }
                      className="mt-3 w-full flex items-center justify-center gap-3 rounded-xl border border-border-default bg-white py-3 px-4 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-[family-name:var(--font-be-vietnam-pro)] font-medium text-base text-text-primary"
                      style={{ height: "var(--button-height, 56px)" }}
                    >
                      <svg
                        className="w-5 h-5 shrink-0"
                        viewBox="0 0 24 24"
                        fill="#0A66C2"
                      >
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                      Continue with LinkedIn
                    </button>

                    <div className="relative w-full mt-6 h-5">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full h-px bg-border-default" />
                      </div>
                      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-xs font-medium text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)] uppercase tracking-wide">
                        OR CONTINUE WITH EMAIL
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onChooseMethod("email")}
                      disabled={
                        isFormSubmitting ||
                        isOnboardingSubmitting ||
                        isOAuthLoading ||
                        isLoading
                      }
                      className="mt-6 w-full rounded-xl bg-background-brand py-3 font-[family-name:var(--font-lexend)] font-medium text-base text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      style={{ height: "var(--button-height, 56px)" }}
                    >
                      Sign up with email
                    </button>

                    <p className="mt-6 text-center text-sm text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                      Already have an account?{" "}
                      <button
                        type="button"
                        className="underline text-text-primary font-medium"
                        onClick={() => openLogin()}
                      >
                        Log In
                      </button>
                    </p>
                  </>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    className="mt-6 w-full flex flex-col gap-4"
                  >
                    <FormField
                      label="Full Name"
                      name="fullName"
                      error={errors.fullName}
                      touched={touched.fullName}
                      required
                      className="flex flex-col gap-2"
                    >
                      <Input
                        type="text"
                        name="fullName"
                        value={fullName}
                        onChange={signupStep1FieldChange}
                        onBlur={handleBlur}
                        placeholder="Enter your full name"
                        hasError={!!(touched.fullName && errors.fullName)}
                        className="rounded-xl border border-border-default px-4 font-[family-name:var(--font-be-vietnam-pro)] text-base text-text-primary"
                        style={{ height: "var(--input-height, 52px)" }}
                      />
                    </FormField>

                    <FormField
                      label="Email"
                      name="email"
                      error={errors.email}
                      touched={touched.email}
                      required
                      className="flex flex-col gap-2"
                    >
                      <Input
                        type="email"
                        name="email"
                        value={email}
                        onChange={signupStep1FieldChange}
                        onBlur={handleBlur}
                        autoComplete="off"
                        placeholder="example@gmail.com"
                        hasError={!!(touched.email && errors.email)}
                        className="rounded-xl border border-border-default px-4 font-[family-name:var(--font-be-vietnam-pro)] text-base text-text-primary"
                        style={{ height: "var(--input-height, 52px)" }}
                      />
                    </FormField>

                    <FormField
                      label="Password"
                      name="password"
                      error={errors.password}
                      touched={touched.password}
                      required
                      className="flex flex-col gap-2"
                    >
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={password}
                          onChange={signupStep1FieldChange}
                          onBlur={handleBlur}
                          onFocus={() => setIsPasswordFocused(true)}
                          autoComplete="new-password"
                          placeholder="Password"
                          hasError={!!(touched.password && errors.password)}
                          className={`pr-10 px-4 font-[family-name:var(--font-be-vietnam-pro)] text-base text-text-primary rounded-xl border transition-all duration-200 ${isPasswordFocused ? "border-border-brand bg-background-subtle" : "border-border-default"}`}
                          style={{ height: "var(--input-height, 52px)" }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            {!showPassword ? (
                              <>
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M3 3l18 18"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M10.58 10.58a2 2 0 102.83 2.83M9.36 5.37A10.94 10.94 0 0112 5c5 0 9.27 3.11 11 7a10.97 10.97 0 01-5.17 5.74M6.23 6.23A10.97 10.97 0 001 12c1.73 3.89 6 7 11 7 1.61 0 3.16-.32 4.57-.9"
                                />
                              </>
                            ) : (
                              <>
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              </>
                            )}
                          </svg>
                        </button>
                      </div>
                      {isPasswordFocused && (
                        <div className="flex flex-col gap-1.5 mt-2">
                          <div className="flex gap-1">
                            {[1, 2, 3, 4].map((i) => (
                              <div
                                key={i}
                                className={`flex-1 h-1 rounded-full transition-colors ${i <= passwordStrength ? "bg-background-brand" : "bg-neutral-300"}`}
                              />
                            ))}
                          </div>
                          {[
                            {
                              text: "At least 8 characters",
                              met: passwordRequirements.minLength,
                            },
                            {
                              text: "At least 1 uppercase character",
                              met: passwordRequirements.hasUppercase,
                            },
                            {
                              text: "At least 1 lowercase character",
                              met: passwordRequirements.hasLowercase,
                            },
                            {
                              text: "At least 1 number",
                              met: passwordRequirements.hasNumber,
                            },
                          ].map((req) => (
                            <div
                              key={req.text}
                              className="flex items-center gap-2"
                            >
                              <span
                                className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center shrink-0 ${req.met ? "border-border-brand bg-background-brand" : "border-border-default bg-white"}`}
                              >
                                {req.met && (
                                  <svg
                                    width="8"
                                    height="8"
                                    viewBox="0 0 8 8"
                                    fill="none"
                                    stroke="var(--color-text-primary)"
                                    strokeWidth="1.5"
                                  >
                                    <path
                                      d="M1.5 4L3 5.5L6.5 2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                )}
                              </span>
                              <span className="text-sm text-text-primary font-[family-name:var(--font-be-vietnam-pro)]">
                                {req.text}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </FormField>

                    {signupEmailExistsBanner ? (
                      <div
                        className="mt-1 flex min-h-[50px] w-full items-center gap-2 rounded-[8px] border px-[18px] py-3 font-[family-name:var(--font-be-vietnam-pro)] text-xs font-medium leading-[1.4]"
                        style={{
                          background: "#FCF0E2",
                          borderColor: "#EE9A40",
                          color: "#BC6507",
                        }}
                        role="alert"
                      >
                        <span
                          className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full text-[10px] leading-none"
                          style={{
                            background: "#FFFFFF",
                            color: "#EE9A40",
                          }}
                        >
                          !
                        </span>
                        <span className="flex-1 text-left">
                          {SIGNUP_ACCOUNT_EXISTS_ERROR}
                        </span>
                      </div>
                    ) : (
                      <FormGlobalError message={formError} className="mt-1" />
                    )}

                    <button
                      type="submit"
                      disabled={isFormSubmitting}
                      className="mt-2 w-full rounded-xl bg-background-brand py-3 font-[family-name:var(--font-lexend)] font-medium text-base text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      style={{ height: "var(--button-height, 56px)" }}
                    >
                      Sign up
                    </button>
                  </form>
                )}

                <p className="mt-4 text-center text-xs text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                  By signing up, you agree to our{" "}
                  <a href="/terms" className="underline text-text-primary">
                    Terms
                  </a>
                  ,{" "}
                  <a href="/policies" className="underline text-text-primary">
                    Policies
                  </a>{" "}
                  and{" "}
                  <a href="/dpa" className="underline text-text-primary">
                    Data Processing Addendum
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Original Layout for Steps 2+ */}
        {step >= 2 && (
          <>
            <StepHeader />

            {/* Body with flex-1 to take remaining space */}
            <div
              className={`flex-1 flex flex-col relative overflow-hidden ${
                step >= 2 && step !== 9
                  ? "px-9 pt-10 pb-9 desktop:px-16 desktop:pt-10 desktop:pb-0 2k:px-[72px] 2k:pt-12 2k:pb-12"
                  : step === 4 || step === 5 || step === 6
                    ? "pb-4 px-6"
                    : "pb-6 px-6"
              }`}
            >
              {/* Hidden file input available for upload steps */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                className="sr-only"
                onChange={(e) => onDropFiles(e.currentTarget.files)}
              />

              {/* Background gradient for steps >= 2 */}
              {step >= 2 && <div className="" />}

              {/* Content area with flex-1 and animation */}
              <div
                className={`${step === 9 ? "" : step === 4 || step === 5 || step === 6 || step === 2 ? "flex-1 overflow-hidden relative z-10 pb-2" : "flex-1 overflow-y-auto relative z-10 pb-2"}`}
                style={step >= 2 && step !== 9 ? fadeInStyle : undefined}
                key={step}
              >
                {/* Step 0: OAuth Options */}
                {step === 0 && (
                  <div className="mx-auto w-full max-w-[520px] space-y-6">
                    <div className="flex h-[200px] items-center justify-center rounded-xl overflow-hidden">
                      <img
                        src="/Career_Path.svg"
                        alt="Career Path"
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="space-y-3">
                      <button
                        onClick={handleGoogleSignup}
                        disabled={
                          isFormSubmitting ||
                          isOnboardingSubmitting ||
                          isOAuthLoading ||
                          isLoading
                        }
                        className="w-full rounded-[8px] border border-border-brand px-4 py-3 text-left hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <span className="inline-flex items-center gap-3">
                          <svg className="h-5 w-5" viewBox="0 0 24 24">
                            <path
                              fill="#4285F4"
                              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                              fill="#34A853"
                              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            />
                            <path
                              fill="#EA4335"
                              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            />
                          </svg>
                          {isOAuthLoading
                            ? "Connecting..."
                            : "Continue with Google"}
                        </span>
                      </button>

                      {/* <button
                        onClick={handleLinkedInSignup}
                        disabled={
                          isFormSubmitting ||
                          isOnboardingSubmitting ||
                          isOAuthLoading ||
                          isLoading
                        }
                        className="w-full rounded-[8px] border border-border-brand px-4 py-3 text-left hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <span className="inline-flex items-center gap-3">
                          <svg
                            className="h-5 w-5"
                            viewBox="0 0 24 24"
                            fill="#0A66C2"
                          >
                            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                          </svg>
                          Continue with LinkedIn
                        </span>
                      </button> */}

                      <div className="flex items-center gap-3 pt-1 text-xs text-gray-400">
                        <div className="h-px flex-1 bg-gray-200" />
                        <span>OR</span>
                        <div className="h-px flex-1 bg-gray-200" />
                      </div>

                      <button
                        onClick={() => onChooseMethod("email")}
                        disabled={
                          isFormSubmitting ||
                          isOnboardingSubmitting ||
                          isOAuthLoading ||
                          isLoading
                        }
                        className="w-full rounded-[8px] px-4 py-3 font-semibold disabled:opacity-50 bg-[#46E9D9] text-text-primary"
                      >
                        Sign up with email
                      </button>

                      <div className="text-sm text-gray-600">
                        Already have an account?{" "}
                        <button
                          className="underline hover:text-gray-900"
                          onClick={() => openLogin()}
                        >
                          Log In
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 1: Email Form */}
                {step === 1 && (
                  <div className="grid grid-cols-1 gap-6 laptop:grid-cols-2">
                    <div className="space-y-4">
                      {method === "email" ? (
                        <form className="space-y-4" onSubmit={handleSubmit}>
                          <FormField
                            label="Full Name"
                            name="fullName"
                            error={errors.fullName}
                            touched={touched.fullName}
                            required
                          >
                            <Input
                              type="text"
                              name="fullName"
                              value={fullName}
                              onChange={signupStep1FieldChange}
                              onBlur={handleBlur}
                              placeholder="Enter your full name"
                              hasError={!!(touched.fullName && errors.fullName)}
                              className="rounded-[8px] px-3 py-2"
                            />
                          </FormField>
                          <FormField
                            label="Email"
                            name="email"
                            error={errors.email}
                            touched={touched.email}
                            required
                          >
                            <Input
                              type="email"
                              name="email"
                              value={email}
                              onChange={signupStep1FieldChange}
                              onBlur={handleBlur}
                              autoComplete="off"
                              placeholder="name@example.com"
                              hasError={!!(touched.email && errors.email)}
                              className="rounded-[8px] px-3 py-2"
                            />
                          </FormField>
                          <FormField
                            label="Password"
                            name="password"
                            error={errors.password}
                            touched={touched.password}
                            required
                          >
                            <div className="relative">
                              <Input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={password}
                                onChange={signupStep1FieldChange}
                                onBlur={handleBlur}
                                autoComplete="new-password"
                                placeholder="Create a password"
                                hasError={
                                  !!(touched.password && errors.password)
                                }
                                className="rounded-[8px] px-3 py-2 pr-10"
                              />
                              <button
                                type="button"
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-600"
                                onClick={() => setShowPassword((v) => !v)}
                              >
                                {showPassword ? "Hide" : "Show"}
                              </button>
                            </div>
                          </FormField>
                          {signupEmailExistsBanner ? (
                            <div
                              className="mt-1 flex min-h-[50px] w-full items-center gap-2 rounded-[8px] border px-[18px] py-3 font-[family-name:var(--font-be-vietnam-pro)] text-xs font-medium leading-[1.4]"
                              style={{
                                background: "#FCF0E2",
                                borderColor: "#EE9A40",
                                color: "#BC6507",
                              }}
                              role="alert"
                            >
                              <span
                                className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full text-[10px] leading-none"
                                style={{
                                  background: "#FFFFFF",
                                  color: "#EE9A40",
                                }}
                              >
                                !
                              </span>
                              <span className="flex-1 text-left">
                                {SIGNUP_ACCOUNT_EXISTS_ERROR}
                              </span>
                            </div>
                          ) : (
                            <FormGlobalError
                              message={formError}
                              className="mt-1"
                            />
                          )}
                          <button
                            type="submit"
                            disabled={isFormSubmitting}
                            className="mt-2 w-full rounded-[8px] px-4 py-3 font-semibold bg-[#46E9D9] text-text-primary disabled:opacity-50"
                          >
                            Sign Up
                          </button>
                          <div className="text-sm text-gray-600">
                            Already have an account?{" "}
                            <button
                              type="button"
                              className="underline hover:text-gray-900"
                              onClick={() => router.push("/login")}
                            >
                              Log In
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="space-y-4">
                          <p className="text-sm text-gray-600">
                            {method === "google"
                              ? "Continue with Google"
                              : "Continue with LinkedIn"}{" "}
                            (placeholder screen).
                          </p>
                          <div className="flex h-60 items-center justify-center rounded-xl bg-gray-50">
                            <div className="text-center text-gray-400">
                              <div
                                className="mx-auto mb-3 h-10 w-10 rounded-full bg-gray-200"
                                aria-hidden
                              />
                              <p className="text-sm">
                                OAuth dialog placeholder
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="hidden laptop:block">
                      <div className="flex h-[260px] 2k:h-[400px] items-center justify-center rounded-xl overflow-hidden">
                        <img
                          src="/Career_Path.svg"
                          alt="Career Path"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Steps 2-8: Onboarding Forms */}
                {step >= 2 && step !== 9 && (
                  <div
                    className={`rounded-xl p-9 desktop:p-6 desktop:max-h-[530px] 2k:p-9 2k:max-h-[634px] overflow-y-auto bg-background-subtle ${step === 4 || step === 5 || step === 6 ? "h-full flex flex-col" : "flex-1"}`}
                  >
                    <div
                      className={`${step === 4 || step === 5 || step === 6 ? "flex-1 flex flex-col w-full" : step === 2 ? "space-y-6 desktop:space-y-9 2k:space-y-10 max-w-2xl 2k:max-w-3xl" : "space-y-6 2k:space-y-8 max-w-2xl 2k:max-w-3xl"}`}
                    >
                      {/* Step 2: Preferences - all fields required */}
                      {step === 2 && (
                        <>
                          <div>
                            <FieldLabel>
                              Years in practice:{" "}
                              <span className="text-red-500">*</span>
                            </FieldLabel>
                            <input
                              className={`w-40 rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0 font-[family-name:var(--font-be-vietnam-pro)] ${step2Errors.yearsInPractice ? "border-red-500 focus:border-red-500" : "border-border-default focus:border-[#001A32]"} ${yearsInPractice ? "text-text-primary" : "text-[#6E6E6E]"}`}
                              value={yearsInPractice}
                              onChange={(e) => {
                                setYearsInPractice(e.target.value);
                                if (step2Errors.yearsInPractice)
                                  setStep2Errors((p) => ({
                                    ...p,
                                    yearsInPractice: "",
                                  }));
                              }}
                              placeholder="Enter"
                            />
                            {step2Errors.yearsInPractice && (
                              <p className="text-red-500 text-xs mt-1 font-[family-name:var(--font-be-vietnam-pro)]">
                                {step2Errors.yearsInPractice}
                              </p>
                            )}
                          </div>
                          <div>
                            <FieldLabel>
                              Current Role{" "}
                              <span className="text-red-500">*</span>
                            </FieldLabel>
                            <input
                              className={`w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0 font-[family-name:var(--font-be-vietnam-pro)] ${step2Errors.currentRole ? "border-red-500 focus:border-red-500" : "border-border-default focus:border-[#001A32]"} ${currentRole ? "text-text-primary" : "text-[#6E6E6E]"}`}
                              value={currentRole}
                              onChange={(e) => {
                                setCurrentRole(e.target.value);
                                if (step2Errors.currentRole)
                                  setStep2Errors((p) => ({
                                    ...p,
                                    currentRole: "",
                                  }));
                              }}
                              placeholder="Enter your current role"
                            />
                            {step2Errors.currentRole && (
                              <p className="text-red-500 text-xs mt-1 font-[family-name:var(--font-be-vietnam-pro)]">
                                {step2Errors.currentRole}
                              </p>
                            )}
                          </div>
                          <div>
                            <FieldLabel>
                              What change are you ready to make{" "}
                              <span className="text-red-500">*</span>
                            </FieldLabel>
                            <div className="flex flex-wrap gap-y-2 gap-x-2 2k:gap-x-4">
                              {[
                                "Explore",
                                "Transition",
                                "Advance",
                                "Return",
                                "Relocate",
                                "Upskill",
                                "Leadership",
                                "New Specialty",
                              ].map((lbl) => (
                                <ToggleChip
                                  key={lbl}
                                  label={lbl}
                                  selected={readyForChange.includes(lbl)}
                                  onToggle={() => {
                                    multiToggle(
                                      readyForChange,
                                      setReadyForChange,
                                      lbl,
                                    );
                                    if (step2Errors.readyForChange)
                                      setStep2Errors((p) => ({
                                        ...p,
                                        readyForChange: "",
                                      }));
                                  }}
                                />
                              ))}
                            </div>
                            {step2Errors.readyForChange && (
                              <p className="text-red-500 text-xs mt-1 font-[family-name:var(--font-be-vietnam-pro)]">
                                {step2Errors.readyForChange}
                              </p>
                            )}
                          </div>
                          <div>
                            <FieldLabel>
                              What has made it hard so far{" "}
                              <span className="text-red-500">*</span>
                            </FieldLabel>
                            <div className="flex flex-wrap gap-y-2 gap-x-2 2k:gap-x-4">
                              {[
                                "Time",
                                "Clarity",
                                "Confidence",
                                "Access",
                                "Cost",
                                "Support",
                              ].map((lbl) => (
                                <ToggleChip
                                  key={lbl}
                                  label={lbl}
                                  selected={hardSoFar.includes(lbl)}
                                  onToggle={() => {
                                    multiToggle(hardSoFar, setHardSoFar, lbl);
                                    if (step2Errors.hardSoFar)
                                      setStep2Errors((p) => ({
                                        ...p,
                                        hardSoFar: "",
                                      }));
                                  }}
                                />
                              ))}
                            </div>
                            {step2Errors.hardSoFar && (
                              <p className="text-red-500 text-xs mt-1 font-[family-name:var(--font-be-vietnam-pro)]">
                                {step2Errors.hardSoFar}
                              </p>
                            )}
                          </div>
                        </>
                      )}

                      {/* Step 3: What Drives You - all fields required */}
                      {step === 3 && (
                        <>
                          <div>
                            <FieldLabel>
                              Skills you rely on under pressure{" "}
                              <span className="text-red-500">*</span>{" "}
                              <span className="text-[#6E6E6E] font-normal text-xs 2k:text-sm">
                                (Must select at least one)
                              </span>
                            </FieldLabel>
                            <div className="flex flex-wrap gap-y-2 gap-x-2 2k:gap-x-4">
                              {[
                                "Critical Thinking",
                                "Communication",
                                "Leadership",
                                "Clinical",
                                "Teamwork",
                                "Adaptability",
                                "Problem Solving",
                                "Calmness",
                              ].map((lbl) => (
                                <ToggleChip
                                  key={lbl}
                                  label={lbl}
                                  selected={pressureSkills.includes(lbl)}
                                  onToggle={() => {
                                    multiToggle(
                                      pressureSkills,
                                      setPressureSkills,
                                      lbl,
                                    );
                                    if (step3Errors.pressureSkills)
                                      setStep3Errors((p) => ({
                                        ...p,
                                        pressureSkills: "",
                                      }));
                                  }}
                                />
                              ))}
                            </div>
                            {step3Errors.pressureSkills && (
                              <p className="text-red-500 text-xs mt-1 font-[family-name:var(--font-be-vietnam-pro)]">
                                {step3Errors.pressureSkills}
                              </p>
                            )}
                          </div>
                          <div>
                            <FieldLabel>
                              Give one proof that travels with you{" "}
                              <span className="text-red-500">*</span>
                            </FieldLabel>
                            <input
                              className={`w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0 font-[family-name:var(--font-be-vietnam-pro)] ${step3Errors.proofText ? "border-red-500 focus:border-red-500" : "border-border-default focus:border-[#001A32]"} ${proofText ? "text-text-primary" : "text-[#6E6E6E]"}`}
                              value={proofText}
                              onChange={(e) => {
                                setProofText(e.target.value);
                                if (step3Errors.proofText)
                                  setStep3Errors((p) => ({
                                    ...p,
                                    proofText: "",
                                  }));
                              }}
                              placeholder="eg.: Consistency and accountability define my practice wherever I go."
                            />
                            {step3Errors.proofText && (
                              <p className="text-red-500 text-xs mt-1 font-[family-name:var(--font-be-vietnam-pro)]">
                                {step3Errors.proofText}
                              </p>
                            )}
                          </div>
                          <div>
                            <FieldLabel>
                              What cannot change for you{" "}
                              <span className="text-red-500">*</span>{" "}
                              <span className="text-[#6E6E6E] font-normal text-xs 2k:text-sm">
                                (Must select at least one)
                              </span>
                            </FieldLabel>
                            <div className="flex flex-wrap gap-y-2 gap-x-2 2k:gap-x-4">
                              {[
                                "Schedule",
                                "Location",
                                "Team",
                                "Salary",
                                "Mission",
                                "Benefits",
                                "Culture",
                                "Growth",
                              ].map((lbl) => (
                                <ToggleChip
                                  key={lbl}
                                  label={lbl}
                                  selected={nonNegotiables.includes(lbl)}
                                  onToggle={() => {
                                    multiToggle(
                                      nonNegotiables,
                                      setNonNegotiables,
                                      lbl,
                                    );
                                    if (step3Errors.nonNegotiables)
                                      setStep3Errors((p) => ({
                                        ...p,
                                        nonNegotiables: "",
                                      }));
                                  }}
                                />
                              ))}
                            </div>
                            {step3Errors.nonNegotiables && (
                              <p className="text-red-500 text-xs mt-1 font-[family-name:var(--font-be-vietnam-pro)]">
                                {step3Errors.nonNegotiables}
                              </p>
                            )}
                          </div>
                          <div className="grid grid-cols-1 gap-4 laptop:grid-cols-[1fr_auto_1fr] laptop:items-end laptop:max-w-[520px]">
                            <div>
                              <FieldLabel>
                                Minimum salary{" "}
                                <span className="text-red-500">*</span>
                              </FieldLabel>
                              <input
                                className={`w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0 font-[family-name:var(--font-be-vietnam-pro)] ${step3Errors.salaryMin ? "border-red-500 focus:border-red-500" : "border-border-default focus:border-[#001A32]"} ${salaryMin ? "text-text-primary" : "text-[#6E6E6E]"}`}
                                value={salaryMin}
                                onChange={(e) => {
                                  setSalaryMin(e.target.value);
                                  if (step3Errors.salaryMin)
                                    setStep3Errors((p) => ({
                                      ...p,
                                      salaryMin: "",
                                    }));
                                }}
                                placeholder="$ Enter"
                              />
                              {step3Errors.salaryMin && (
                                <p className="text-red-500 text-xs mt-1 font-[family-name:var(--font-be-vietnam-pro)]">
                                  {step3Errors.salaryMin}
                                </p>
                              )}
                            </div>
                            <div className="text-center text-xs 2k:text-sm self-end mb-[10px] 2k:mb-[12px] font-[family-name:var(--font-be-vietnam-pro)] text-text-primary">
                              to
                            </div>
                            <div>
                              <FieldLabel>
                                Maximum salary{" "}
                                <span className="text-red-500">*</span>
                              </FieldLabel>
                              <input
                                className={`w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border px-3 h-9 2k:h-11 text-xs 2k:text-sm focus:outline-none focus:ring-0 font-[family-name:var(--font-be-vietnam-pro)] ${step3Errors.salaryMax ? "border-red-500 focus:border-red-500" : "border-border-default focus:border-[#001A32]"} ${salaryMax ? "text-text-primary" : "text-[#6E6E6E]"}`}
                                value={salaryMax}
                                onChange={(e) => {
                                  setSalaryMax(e.target.value);
                                  if (step3Errors.salaryMax)
                                    setStep3Errors((p) => ({
                                      ...p,
                                      salaryMax: "",
                                    }));
                                }}
                                placeholder="$ Enter"
                              />
                              {step3Errors.salaryMax && (
                                <p className="text-red-500 text-xs mt-1 font-[family-name:var(--font-be-vietnam-pro)]">
                                  {step3Errors.salaryMax}
                                </p>
                              )}
                            </div>
                          </div>
                        </>
                      )}

                      {/* Step 4: Upload Instructions */}
                      {step === 4 && (
                        <div className="flex-1 flex flex-col min-h-0">
                          <div className="rounded-xl border border-gray-200 p-6 2k:p-8 flex-1 flex flex-col min-h-0">
                            <div className="flex-shrink-0">
                              <FieldLabel>Upload your files</FieldLabel>
                            </div>
                            <div
                              className="mt-3 flex flex-1 items-center justify-center rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-dashed border-gray-300 bg-gray-50 cursor-pointer min-h-0"
                              role="button"
                              tabIndex={0}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault();
                                onDropFiles(e.dataTransfer.files);
                              }}
                              onClick={(e) => {
                                e.preventDefault();
                                const el =
                                  fileInputRef.current as FileInputWithPicker | null;
                                if (!el) return;
                                // Safari doesn't support showPicker() and throws an error
                                // Use click() directly which works reliably across all browsers
                                el.click();
                              }}
                            >
                              <div className="text-center text-gray-500">
                                <div
                                  className="mx-auto mb-3 h-10 w-10 rounded bg-gray-200"
                                  aria-hidden
                                />
                                <p className="text-sm">
                                  Drag & Drop or click to upload
                                </p>
                              </div>
                            </div>
                            <div className="flex-shrink-0 mt-1">
                              <p className="text-xs text-gray-500">
                                Supported: PDF, DOC, DOCX
                              </p>
                              <div className="mt-6 grid grid-cols-1 gap-6 laptop:grid-cols-2">
                                <div className="space-y-2 laptop:col-span-1 laptop:justify-self-center laptop:w-[60%]">
                                  <p className="text-sm font-medium">
                                    Export from LinkedIn
                                  </p>
                                  <p className="text-xs text-gray-600">
                                    Here&apos;s how to get your CV from
                                    LinkedIn:
                                  </p>
                                  <ol className="list-inside list-decimal text-xs text-gray-600">
                                    <li>Go to your LinkedIn profile</li>
                                    <li>
                                      Click &quot;Resources&quot; → &quot;Save
                                      to PDF&quot;
                                    </li>
                                    <li>
                                      Download the file and upload it here
                                    </li>
                                  </ol>
                                  <a
                                    href="https://www.linkedin.com/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                  >
                                    Go to your LinkedIn profile →
                                  </a>
                                </div>
                                <div className="flex items-center justify-center rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] bg-gray-100 p-4 text-gray-400">
                                  Placeholder for screenshot crop
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Step 5: Upload */}
                      {step === 5 && (
                        <div className="flex-1 flex flex-col min-h-0 space-y-4">
                          <div
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault();
                              onDropFiles(e.dataTransfer.files);
                            }}
                            className="flex flex-1 w-full cursor-pointer items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 min-h-0"
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.preventDefault();
                              const el =
                                fileInputRef.current as FileInputWithPicker | null;
                              if (!el) return;
                              // Safari doesn't support showPicker() and throws an error
                              // Use click() directly which works reliably across all browsers
                              el.click();
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                const el =
                                  fileInputRef.current as FileInputWithPicker | null;
                                if (!el) return;
                                // Safari doesn't support showPicker() and throws an error
                                // Use click() directly which works reliably across all browsers
                                el.click();
                              }
                            }}
                            aria-label="Upload your resume"
                          >
                            <div className="text-center text-gray-500">
                              <div
                                className="mx-auto mb-3 h-10 w-10 rounded bg-gray-200"
                                aria-hidden
                              />
                              <p className="text-sm">
                                Drag & Drop or click to upload
                              </p>
                            </div>
                          </div>

                          {resumeFile && (
                            <div className="rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-200 p-3 flex-shrink-0">
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                  <div
                                    className="h-7 w-7 rounded bg-gray-200"
                                    aria-hidden
                                  />
                                  <div>
                                    <p className="text-sm font-medium">
                                      {resumeFile.name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {Math.ceil(resumeFile.size / 1024)} KB
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => {
                                      if (resumePreviewUrl)
                                        window.open(resumePreviewUrl, "_blank");
                                    }}
                                    className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 hover:bg-gray-50"
                                  >
                                    View
                                  </button>
                                  <button
                                    onClick={removeFile}
                                    className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 hover:bg-gray-50"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                              <div className="mt-3 h-2 w-full overflow-hidden rounded bg-gray-100">
                                <div
                                  className="h-2 bg-teal-500 transition-all"
                                  style={{ width: `${uploadProgress}%` }}
                                />
                              </div>
                              <div className="mt-1 text-right text-xs text-gray-500">
                                {isUploading ? `${uploadProgress}%` : "100%"}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Step 6: Preview Resume */}
                      {step === 6 && (
                        <div className="space-y-6 desktop:space-y-2 2k:space-y-[10px]">
                          {/* Loading State */}
                          {isLoadingPreview && (
                            <div className="flex items-center justify-center py-8">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
                              <span className="ml-3 text-sm text-gray-600">
                                Loading preview data...
                              </span>
                            </div>
                          )}

                          {/* Error Message */}
                          {previewError && (
                            <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3 mb-4">
                              <p className="text-sm text-yellow-800">
                                {previewError}
                              </p>
                            </div>
                          )}

                          {/* Resume File Display and Scrollable Content */}
                          {!isLoadingPreview && (
                            <>
                              <div className="flex items-center justify-between rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-200 bg-white p-4 desktop:py-2 desktop:px-6 2k:py-[12px] 2k:px-[32px] mb-[12px]">
                                <div className="flex items-center gap-3 desktop:gap-[12px] 2k:gap-[16px]">
                                  <div className="h-[36px] w-[29px] flex items-center justify-center">
                                    <svg
                                      width="29"
                                      height="36"
                                      viewBox="0 0 29 36"
                                      fill="none"
                                      xmlns="http://www.w3.org/2000/svg"
                                    >
                                      <path
                                        d="M3.5 0C1.575 0 0.0175 1.575 0.0175 3.5L0 32.5C0 34.425 1.5575 36 3.4825 36H25.5C27.425 36 29 34.425 29 32.5V10.5L18.5 0H3.5Z"
                                        fill="#E8E8E8"
                                      />
                                      <path
                                        d="M20.25 10.5H29L18.5 0V8.75C18.5 9.7125 19.2875 10.5 20.25 10.5Z"
                                        fill="#B0B0B0"
                                      />
                                      <rect
                                        x="0"
                                        y="18"
                                        width="20"
                                        height="12"
                                        rx="2"
                                        fill="#FF5257"
                                      />
                                      <text
                                        x="10"
                                        y="26.5"
                                        textAnchor="middle"
                                        fill="white"
                                        fontSize="7"
                                        fontWeight="bold"
                                        fontFamily="Arial, sans-serif"
                                      >
                                        PDF
                                      </text>
                                    </svg>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">
                                      {resumeFile
                                        ? resumeFile.name
                                        : "Resume.pdf"}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {resumeFile
                                        ? `${Math.ceil(resumeFile.size / 1024)} KB`
                                        : "—"}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => {
                                      if (resumePreviewUrl)
                                        window.open(resumePreviewUrl, "_blank");
                                    }}
                                    className="flex w-[100px] h-[44px] desktop:h-9 2k:h-[44px] px-[9.778px] py-[8.556px] justify-center items-center gap-[9.778px] rounded-[4.889px] bg-[#F6F6F6]
                                text-[rgba(0,26,50,0.60)] font-[family-name:var(--font-be-vietnam-pro)] text-[14.667px] font-bold leading-normal"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="22"
                                      height="22"
                                      viewBox="0 0 22 22"
                                      fill="none"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        d="M2.12169 9.94575C1.98939 10.4023 1.98939 10.888 2.12169 11.3446C3.19259 15.0402 6.60241 17.742 10.6433 17.742C14.6841 17.742 18.0939 15.0402 19.1648 11.3446C19.2971 10.888 19.2971 10.4023 19.1648 9.94575C18.0939 6.25011 14.6841 3.54834 10.6433 3.54834C6.60241 3.54834 3.19259 6.25011 2.12169 9.94575ZM10.6451 14.1936C12.6048 14.1936 14.1935 12.6049 14.1935 10.6452C14.1935 8.68543 12.6048 7.09676 10.6451 7.09676C8.68535 7.09676 7.09667 8.68543 7.09667 10.6452C7.09667 12.6049 8.68535 14.1936 10.6451 14.1936Z"
                                        fill="#363538"
                                      />
                                    </svg>
                                    View
                                  </button>
                                  <button
                                    onClick={removeFile}
                                    className="flex w-[44px] h-[44px] desktop:h-9 desktop:w-9 2k:h-[44px] 2k:w-[44px] justify-center items-center rounded-[4.889px] bg-[rgba(255,82,87,0.6)]"
                                    aria-label="Delete"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="20"
                                      height="20"
                                      viewBox="0 0 20 20"
                                      fill="none"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        d="M5.21217 14.7728L4.92094 8.07443C4.90267 7.65433 5.20689 7.28995 5.62438 7.23977C6.62502 7.11949 8.44318 6.92584 9.7776 6.92584C11.0978 6.92584 12.8915 7.11538 13.8986 7.2359C14.3296 7.28747 14.637 7.67269 14.5994 8.10513L14.0104 14.8783C13.9006 16.1415 12.8431 17.111 11.5751 17.111H7.65431C6.34557 17.111 5.26902 16.0803 5.21217 14.7728ZM6.72205 14.6666C6.72205 14.3291 6.99565 14.0555 7.33316 14.0555H12.222C12.5596 14.0555 12.8332 14.3291 12.8332 14.6666C12.8332 15.0041 12.5596 15.2777 12.222 15.2777H7.33316C6.99565 15.2777 6.72205 15.0041 6.72205 14.6666Z"
                                        fill="#363538"
                                      />
                                      <path
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        d="M5.47052 4.48667C5.51847 4.46693 5.56974 4.45302 5.62357 4.44592L5.64641 4.4429C6.17699 4.37286 6.62888 4.02285 6.82937 3.52664C7.24287 2.50324 8.23617 1.83325 9.33996 1.83325H10.4377C11.5563 1.83325 12.5629 2.51223 12.982 3.54937L13.0556 3.73176C13.2087 4.11058 13.5481 4.3823 13.9512 4.44881C13.998 4.45653 14.0426 4.46937 14.0847 4.48666C14.7255 4.53673 15.2878 4.58651 15.6927 4.62406C15.8998 4.64327 16.0659 4.65929 16.1804 4.67052L16.3121 4.68359L16.3586 4.6883C16.6943 4.72277 16.9385 5.02289 16.9041 5.35863C16.8696 5.69438 16.5689 5.93854 16.2332 5.90407L16.1898 5.89969L16.061 5.8869C15.9485 5.87585 15.7846 5.86004 15.5799 5.84106C15.1703 5.80308 14.5977 5.75243 13.946 5.70179C12.6381 5.60016 11.0281 5.49992 9.77762 5.49992C8.52718 5.49992 6.91711 5.60016 5.60922 5.70179C4.95751 5.75243 4.38492 5.80308 3.97537 5.84106C3.77064 5.86004 3.60678 5.87585 3.49428 5.8869L3.3654 5.89969L3.32152 5.90413C2.98577 5.9386 2.68566 5.69438 2.65118 5.35863C2.61671 5.02289 2.86182 4.72268 3.19756 4.68821L3.24316 4.68359L3.37487 4.67052C3.48933 4.65929 3.65539 4.64327 3.86251 4.62406C4.2674 4.58651 4.82969 4.53673 5.47052 4.48667ZM9.33996 3.05547C8.7344 3.05547 8.18945 3.42304 7.96259 3.98451C7.91334 4.10639 7.85578 4.22344 7.79066 4.33505C8.48266 4.30041 9.16845 4.2777 9.77762 4.2777C10.4537 4.2777 11.2241 4.30567 11.9926 4.34688C11.9675 4.29555 11.944 4.24311 11.9224 4.18962L11.8487 4.00724C11.6163 3.43204 11.058 3.05547 10.4377 3.05547H9.33996Z"
                                        fill="#363538"
                                      />
                                    </svg>
                                  </button>
                                </div>
                              </div>

                              {/* Scrollable Content */}
                              <div className="rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-200 bg-white p-8 space-y-8 desktop:space-y-[48px] 2k:space-y-[56px]">
                                {/* Profile Section */}
                                <div>
                                  <h4 className="text-[16px] 2k:text-[20px] font-bold text-text-primary mb-4 desktop:mb-[24px] 2k:mb-[28px] font-[family-name:var(--font-lexend)]">
                                    Profile
                                  </h4>
                                  <div className="grid grid-cols-1 gap-4 laptop:grid-cols-3 desktop:gap-x-[24px] desktop:gap-y-[16px] 2k:gap-x-[24px] 2k:gap-y-[20px]">
                                    <div>
                                      <FieldLabel required>
                                        First Name
                                      </FieldLabel>
                                      <input
                                        className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                        value={profile.firstName}
                                        onChange={(e) => {
                                          const value = e.target.value;
                                          setProfile({
                                            ...profile,
                                            firstName: value,
                                          });
                                        }}
                                      />
                                    </div>
                                    <div>
                                      <FieldLabel>Middle Name</FieldLabel>
                                      <input
                                        className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                        value={profile.middleName}
                                        onChange={(e) => {
                                          const value = e.target.value;
                                          setProfile({
                                            ...profile,
                                            middleName: value,
                                          });
                                        }}
                                        placeholder="Middle Name"
                                      />
                                    </div>
                                    <div>
                                      <FieldLabel required>
                                        Last Name
                                      </FieldLabel>
                                      <input
                                        className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                        value={profile.lastName}
                                        onChange={(e) => {
                                          const value = e.target.value;
                                          setProfile({
                                            ...profile,
                                            lastName: value,
                                          });
                                        }}
                                      />
                                    </div>
                                    <div>
                                      <FieldLabel required>
                                        Phone Number
                                      </FieldLabel>
                                      <div className="flex items-center gap-2">
                                        <div className="h-5 w-8 rounded bg-gray-100 flex items-center justify-center">
                                          <span className="text-xs">🇺🇸</span>
                                        </div>
                                        <input
                                          className="flex-1 rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                          value={profile.phone}
                                          onChange={(e) => {
                                            const value = e.target.value;
                                            setProfile({
                                              ...profile,
                                              phone: value,
                                            });
                                          }}
                                          placeholder="+1 (123) 456-7890"
                                        />
                                      </div>
                                    </div>
                                    <div className="laptop:col-span-2">
                                      <FieldLabel required>Email</FieldLabel>
                                      <input
                                        type="email"
                                        className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                        value={profile.email}
                                        onChange={(e) => {
                                          const value = e.target.value;
                                          setProfile({
                                            ...profile,
                                            email: value,
                                          });
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>

                                {/* Work Experience Section */}
                                <div>
                                  <div className="mb-4 desktop:mb-[24px] 2k:mb-[28px] flex items-center justify-between">
                                    <h4 className="text-[16px] 2k:text-[20px] font-bold text-text-primary font-[family-name:var(--font-lexend)]">
                                      Work Experience
                                    </h4>
                                    <button
                                      className="flex items-center gap-1.5 text-text-primary font-[family-name:var(--font-be-vietnam-pro)] text-[12px] 2k:text-[14px] font-medium"
                                      onClick={() => {
                                        setWorkExperience((arr) => [
                                          ...arr,
                                          {
                                            role: "",
                                            organization: "",
                                            location: "",
                                            dateRange: "",
                                          },
                                        ]);
                                        setEditingWorkExperience(
                                          workExperience.length,
                                        );
                                        // Show all experiences when adding new one
                                        if (workExperience.length >= 2) {
                                          setShowAllWorkExperience(true);
                                        }
                                      }}
                                    >
                                      <span>+</span>
                                      <span className="underline">
                                        Add Work Experience
                                      </span>
                                    </button>
                                  </div>
                                  <div className="space-y-3 desktop:space-y-[24px] 2k:space-y-[28px]">
                                    {(showAllWorkExperience
                                      ? workExperience
                                      : workExperience.slice(0, 2)
                                    ).map((item, idx) => {
                                      const isEditing =
                                        editingWorkExperience === idx;
                                      const isHovered =
                                        hoveredWorkExperience === idx;
                                      const [startDate, endDate] =
                                        item.dateRange &&
                                        item.dateRange.includes(" - ")
                                          ? item.dateRange.split(" - ")
                                          : ["", ""];

                                      if (isEditing) {
                                        return (
                                          <div
                                            key={idx}
                                            className="rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] bg-white desktop:p-0 2k:p-0 p-4"
                                          >
                                            <div className="grid grid-cols-[1fr_auto_auto] desktop:grid-cols-[auto_1fr_auto_auto] gap-2 items-center">
                                              {/* Logo - only visible on xl+ */}
                                              <div className="hidden desktop:flex h-[72px] w-[72px] 2k:h-[87px] 2k:w-[87px] rounded bg-gray-100 items-center justify-center flex-shrink-0 mr-4 overflow-hidden">
                                                <LogoImage
                                                  src={item.logoUrl}
                                                  alt={
                                                    item.organization ||
                                                    "Company logo"
                                                  }
                                                />
                                              </div>
                                              <div className="space-y-2">
                                                {/* First Row: Role Title */}
                                                <div>
                                                  <input
                                                    className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                                    value={item.role}
                                                    onChange={(e) => {
                                                      const value =
                                                        e.target.value;
                                                      setWorkExperience((arr) =>
                                                        arr.map((it, i) =>
                                                          i === idx
                                                            ? {
                                                                ...it,
                                                                role: value,
                                                              }
                                                            : it,
                                                        ),
                                                      );
                                                    }}
                                                    placeholder="Role Title"
                                                  />
                                                </div>
                                                {/* Second Row: Company Name | Location (together equal role title width) */}
                                                <div className="grid grid-cols-[1fr_1fr] gap-2">
                                                  <div>
                                                    <input
                                                      className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                                      value={item.organization}
                                                      onChange={(e) => {
                                                        const value =
                                                          e.target.value;
                                                        setWorkExperience(
                                                          (arr) =>
                                                            arr.map((it, i) =>
                                                              i === idx
                                                                ? {
                                                                    ...it,
                                                                    organization:
                                                                      value,
                                                                  }
                                                                : it,
                                                            ),
                                                        );
                                                      }}
                                                      placeholder="Company Name"
                                                    />
                                                  </div>
                                                  <div className="relative">
                                                    <input
                                                      className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 pl-8 text-sm"
                                                      value={
                                                        item.location || ""
                                                      }
                                                      onChange={(e) => {
                                                        const value =
                                                          e.target.value;
                                                        setWorkExperience(
                                                          (arr) =>
                                                            arr.map((it, i) =>
                                                              i === idx
                                                                ? {
                                                                    ...it,
                                                                    location:
                                                                      value,
                                                                  }
                                                                : it,
                                                            ),
                                                        );
                                                      }}
                                                      placeholder="Location"
                                                    />
                                                    <span className="absolute left-2 top-1/2 -translate-y-1/2">
                                                      <LocationIcon
                                                        width={16}
                                                        height={16}
                                                      />
                                                    </span>
                                                  </div>
                                                </div>
                                              </div>
                                              {/* Date Stack: Start Date and End Date aligned */}
                                              <div className="flex flex-col gap-2 items-end">
                                                <div className="relative w-32">
                                                  <input
                                                    type="month"
                                                    className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                                    value={startDate}
                                                    onChange={(e) => {
                                                      const value =
                                                        e.target.value;
                                                      setWorkExperience((arr) =>
                                                        arr.map((it, i) =>
                                                          i === idx
                                                            ? {
                                                                ...it,
                                                                dateRange: `${value} - ${endDate}`,
                                                              }
                                                            : it,
                                                        ),
                                                      );
                                                    }}
                                                    placeholder="Start Date"
                                                  />
                                                </div>
                                                <div className="relative w-32">
                                                  <input
                                                    type="month"
                                                    className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                                    value={endDate}
                                                    onChange={(e) => {
                                                      const value =
                                                        e.target.value;
                                                      setWorkExperience((arr) =>
                                                        arr.map((it, i) =>
                                                          i === idx
                                                            ? {
                                                                ...it,
                                                                dateRange: `${startDate} - ${value}`,
                                                              }
                                                            : it,
                                                        ),
                                                      );
                                                    }}
                                                    placeholder="End Date"
                                                  />
                                                </div>
                                              </div>
                                              {/* Save Button: Centered between the two rows */}
                                              <div className="flex items-center justify-center h-full">
                                                <button
                                                  onClick={() => {
                                                    setEditingWorkExperience(
                                                      null,
                                                    );
                                                  }}
                                                  className="rounded-full border border-border-brand bg-white px-4 py-2 text-sm font-medium whitespace-nowrap text-black"
                                                >
                                                  Save
                                                </button>
                                              </div>
                                            </div>

                                            <div className="mt-4">
                                              <label className="flex items-center gap-2 text-sm text-gray-700">
                                                <input
                                                  type="checkbox"
                                                  className="h-4 w-4 rounded border-gray-300"
                                                  checked={
                                                    endDate?.toLowerCase() ===
                                                    "present"
                                                  }
                                                  onChange={(e) => {
                                                    const checked =
                                                      e.target.checked;
                                                    setWorkExperience((arr) =>
                                                      arr.map((it, i) =>
                                                        i === idx
                                                          ? {
                                                              ...it,
                                                              dateRange: checked
                                                                ? `${startDate} - Present`
                                                                : `${startDate} - `,
                                                            }
                                                          : it,
                                                      ),
                                                    );
                                                  }}
                                                />
                                                I currently work here
                                              </label>
                                            </div>
                                          </div>
                                        );
                                      }

                                      return (
                                        <div
                                          key={idx}
                                          className="group relative rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] bg-white desktop:p-0 2k:p-0 p-4 cursor-pointer"
                                          onMouseEnter={() =>
                                            setHoveredWorkExperience(idx)
                                          }
                                          onMouseLeave={() =>
                                            setHoveredWorkExperience(null)
                                          }
                                          onClick={() =>
                                            setEditingWorkExperience(idx)
                                          }
                                        >
                                          <div className="flex items-center justify-between gap-3">
                                            <div
                                              className={`flex items-center gap-6 flex-1 min-w-0 transition-transform ${isHovered ? "translate-x-2" : ""}`}
                                            >
                                              <div className="h-10 w-10 desktop:h-[56px] desktop:w-[56px] 2k:h-[68px] 2k:w-[68px] rounded bg-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                <LogoImage
                                                  src={item.logoUrl}
                                                  alt={
                                                    item.organization ||
                                                    "Company logo"
                                                  }
                                                />
                                              </div>
                                              <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold 2k:text-lg text-gray-900">
                                                  {item.role || "Role Title"}
                                                </p>
                                                <p className="text-text-primary font-[family-name:var(--font-be-vietnam-pro)] text-[12px] 2k:text-[14px] font-normal">
                                                  {item.organization ||
                                                    "Company Name"}
                                                  {item.organization &&
                                                    item.location &&
                                                    " • "}
                                                  {item.location || ""}
                                                </p>
                                              </div>
                                            </div>
                                            <div
                                              className={`flex items-center gap-2 flex-shrink-0 transition-transform ${isHovered ? "-translate-x-2" : ""}`}
                                            >
                                              <p className="whitespace-nowrap text-text-primary font-[family-name:var(--font-be-vietnam-pro)] text-[12px] 2k:text-[14px] font-normal">
                                                {item.dateRange
                                                  ? item.dateRange
                                                      .split(" - ")
                                                      .map((d) =>
                                                        formatMonthYear(d),
                                                      )
                                                      .join(" - ")
                                                  : "Date Range"}
                                              </p>
                                              <div
                                                className={`flex items-center gap-2 transition-opacity ${isHovered ? "opacity-100" : "opacity-0"}`}
                                                onClick={(e) =>
                                                  e.stopPropagation()
                                                }
                                              >
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setEditingWorkExperience(
                                                      idx,
                                                    );
                                                  }}
                                                  className="h-8 w-8 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center"
                                                  aria-label="Edit"
                                                >
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 25 25"
                                                    fill="none"
                                                  >
                                                    <path
                                                      fillRule="evenodd"
                                                      clipRule="evenodd"
                                                      d="M3.35398 15.998L13.7501 5.60183C15.1564 4.19555 17.4364 4.19555 18.8427 5.60183C20.249 7.00811 20.249 9.28814 18.8427 10.6944L8.44657 21.0905C8.25556 21.2816 7.9965 21.3889 7.72637 21.3889H4.07418C3.51167 21.3889 3.05566 20.9329 3.05566 20.3703V16.7182C3.05566 16.448 3.16297 16.189 3.35398 15.998ZM4.58344 19.8611V16.9291L14.8304 6.68213C15.6401 5.87249 16.9528 5.87249 17.7624 6.68213C18.572 7.49178 18.572 8.80447 17.7624 9.61412L7.51543 19.8611H4.58344Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                    <path
                                                      d="M12.2223 19.6064C11.8004 19.6064 11.4584 19.9485 11.4584 20.3703C11.4584 20.7922 11.8004 21.1342 12.2223 21.1342H19.352C19.7738 21.1342 20.1159 20.7922 20.1159 20.3703C20.1159 19.9485 19.7738 19.6064 19.352 19.6064H12.2223Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                  </svg>
                                                </button>
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setWorkExperience((arr) =>
                                                      arr.filter(
                                                        (_, i) => i !== idx,
                                                      ),
                                                    );
                                                  }}
                                                  className="h-8 w-8 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center"
                                                  aria-label="Delete"
                                                >
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 25 25"
                                                    fill="none"
                                                  >
                                                    <path
                                                      fillRule="evenodd"
                                                      clipRule="evenodd"
                                                      d="M7.02959 5.55745C6.9623 5.56634 6.89822 5.58372 6.83829 5.60839C6.03725 5.67097 5.33439 5.7332 4.82827 5.78013C4.56937 5.80414 4.3618 5.82417 4.21872 5.83821L4.05408 5.85455L3.99708 5.86032L3.99598 5.86044C3.57631 5.90353 3.27102 6.27867 3.31411 6.69835C3.3572 7.11803 3.73235 7.42331 4.15203 7.38022L4.15128 7.37291C4.15203 7.38022 4.15203 7.38022 4.15203 7.38022L4.20689 7.37467L4.36799 7.35868C4.50861 7.34488 4.71344 7.32512 4.96935 7.30138C5.48128 7.25391 6.19702 7.19059 7.01166 7.12729C8.64652 7.00026 10.6591 6.87496 12.2222 6.87496C13.7852 6.87496 15.7978 7.00026 17.4326 7.12729C18.2473 7.19059 18.963 7.25391 19.475 7.30138C19.7309 7.32512 19.9357 7.34488 20.0763 7.35868L20.2374 7.37467L20.2916 7.38015C20.7113 7.42324 21.0871 7.11803 21.1302 6.69835C21.1733 6.27867 20.868 5.90353 20.4483 5.86044L20.3902 5.85455L20.2256 5.83821C20.0825 5.82417 19.8749 5.80414 19.616 5.78013C19.1099 5.73319 18.407 5.67097 17.606 5.60839C17.5534 5.58677 17.4976 5.57072 17.4391 5.56108C16.9352 5.47793 16.511 5.13828 16.3197 4.66476L16.2276 4.43678C15.7038 3.14035 14.4455 2.29163 13.0472 2.29163H11.6751C10.2954 2.29163 9.05372 3.12911 8.53685 4.40836C8.28624 5.02862 7.72137 5.46614 7.05815 5.55369L7.02959 5.55745ZM11.6751 3.8194C10.9181 3.8194 10.2369 4.27886 9.95337 4.9807C9.89182 5.13305 9.81985 5.27936 9.73845 5.41887C10.6035 5.37557 11.4607 5.34718 12.2222 5.34718C13.0672 5.34718 14.0302 5.38215 14.9909 5.43366C14.9595 5.3695 14.9302 5.30395 14.9032 5.23709L14.8111 5.00911C14.5206 4.29011 13.8227 3.8194 13.0472 3.8194H11.6751Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                    <path
                                                      d="M19.0943 9.2328C19.1308 8.8125 18.8197 8.44216 18.3994 8.40561C17.9791 8.36906 17.6088 8.68015 17.5722 9.10045L16.7521 18.5318C16.6492 19.7161 15.6578 20.625 14.4691 20.625H9.56804C8.3411 20.625 7.33183 19.6586 7.27853 18.4328L6.87421 9.13344C6.85589 8.71196 6.49935 8.38513 6.07786 8.40346C5.65638 8.42178 5.32955 8.77832 5.34788 9.19981L5.7522 18.4992C5.84102 20.5422 7.52314 22.1527 9.56804 22.1527H14.4691C16.4503 22.1527 18.1025 20.6379 18.2742 18.6642L19.0943 9.2328Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                    <path
                                                      d="M9.1666 17.5694C8.74472 17.5694 8.40271 17.9114 8.40271 18.3333C8.40271 18.7552 8.74472 19.0972 9.1666 19.0972H15.2777C15.6996 19.0972 16.0416 18.7552 16.0416 18.3333C16.0416 17.9114 15.6996 17.5694 15.2777 17.5694H9.1666Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                  </svg>
                                                </button>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                    {workExperience.length > 2 && (
                                      <button
                                        onClick={() =>
                                          setShowAllWorkExperience(
                                            !showAllWorkExperience,
                                          )
                                        }
                                        className="text-sm font-medium underline decoration-solid text-text-primary font-[family-name:var(--font-be-vietnam-pro)] decoration-skip-ink-none underline-offset-from-font"
                                      >
                                        {showAllWorkExperience
                                          ? "Show less"
                                          : `View all ${workExperience.length} experiences`}
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {/* Education Section */}
                                <div>
                                  <div className="mb-4 desktop:mb-[24px] 2k:mb-[28px] flex items-center justify-between">
                                    <h4 className="text-[16px] 2k:text-[20px] font-bold text-text-primary font-[family-name:var(--font-lexend)]">
                                      Education
                                    </h4>
                                    <button
                                      className="flex items-center gap-1.5 text-text-primary font-[family-name:var(--font-be-vietnam-pro)] text-[12px] 2k:text-[14px] font-medium"
                                      onClick={() => {
                                        setEducation((arr) => [
                                          ...arr,
                                          {
                                            degree: "",
                                            institution: "",
                                            dateRange: "",
                                          },
                                        ]);
                                        setEditingEducation(education.length);
                                      }}
                                    >
                                      <span>+</span>
                                      <span className="underline">
                                        Add Education
                                      </span>
                                    </button>
                                  </div>
                                  <div className="space-y-3 desktop:space-y-[24px] 2k:space-y-[28px]">
                                    {education.map((item, idx) => {
                                      const isEditing =
                                        editingEducation === idx;
                                      const isHovered =
                                        hoveredEducation === idx;
                                      const [startDate, endDate] =
                                        item.dateRange &&
                                        item.dateRange.includes(" - ")
                                          ? item.dateRange.split(" - ")
                                          : item.dateRange &&
                                              item.dateRange.includes(" ")
                                            ? item.dateRange.split(" ")
                                            : ["", ""];

                                      if (isEditing) {
                                        return (
                                          <div
                                            key={idx}
                                            className="rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] bg-white desktop:p-0 2k:p-0 p-4"
                                          >
                                            <div className="grid grid-cols-[1fr_auto_auto] desktop:grid-cols-[auto_1fr_auto_auto] gap-2 items-center">
                                              {/* Logo - only visible on xl+ */}
                                              <div className="hidden desktop:flex h-[72px] w-[72px] 2k:h-[87px] 2k:w-[87px] rounded bg-gray-100 items-center justify-center flex-shrink-0 mr-4 overflow-hidden">
                                                <LogoImage
                                                  src={item.logoUrl}
                                                  alt={
                                                    item.institution ||
                                                    "Institution logo"
                                                  }
                                                />
                                              </div>
                                              <div className="space-y-2">
                                                {/* First Row: Degree */}
                                                <div>
                                                  <input
                                                    className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                                    value={item.degree}
                                                    onChange={(e) =>
                                                      setEducation((arr) =>
                                                        arr.map((it, i) =>
                                                          i === idx
                                                            ? {
                                                                ...it,
                                                                degree:
                                                                  e
                                                                    .currentTarget
                                                                    .value,
                                                              }
                                                            : it,
                                                        ),
                                                      )
                                                    }
                                                    placeholder="Degree / Field of Study"
                                                  />
                                                </div>
                                                {/* Second Row: University Name | Location (together equal degree width) */}
                                                <div className="grid grid-cols-[1fr_1fr] gap-2">
                                                  <div>
                                                    <input
                                                      className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                                      value={item.institution}
                                                      onChange={(e) =>
                                                        setEducation((arr) =>
                                                          arr.map((it, i) =>
                                                            i === idx
                                                              ? {
                                                                  ...it,
                                                                  institution:
                                                                    e
                                                                      .currentTarget
                                                                      .value,
                                                                }
                                                              : it,
                                                          ),
                                                        )
                                                      }
                                                      placeholder="University Name"
                                                    />
                                                  </div>
                                                  <div className="relative">
                                                    <input
                                                      className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 pl-8 text-sm"
                                                      value={
                                                        item.location || ""
                                                      }
                                                      onChange={(e) =>
                                                        setEducation((arr) =>
                                                          arr.map((it, i) =>
                                                            i === idx
                                                              ? {
                                                                  ...it,
                                                                  location:
                                                                    e
                                                                      .currentTarget
                                                                      .value,
                                                                }
                                                              : it,
                                                          ),
                                                        )
                                                      }
                                                      placeholder="Location"
                                                    />
                                                    <span className="absolute left-2 top-1/2 -translate-y-1/2">
                                                      <LocationIcon
                                                        width={16}
                                                        height={16}
                                                      />
                                                    </span>
                                                  </div>
                                                </div>
                                              </div>
                                              {/* Date Stack: Start Date and End Date aligned */}
                                              <div className="flex flex-col gap-2 items-end">
                                                <div className="relative w-32">
                                                  <input
                                                    type="month"
                                                    className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                                    value={startDate}
                                                    onChange={(e) => {
                                                      const value =
                                                        e.target.value;
                                                      setEducation((arr) =>
                                                        arr.map((it, i) =>
                                                          i === idx
                                                            ? {
                                                                ...it,
                                                                dateRange: `${value} - ${endDate}`,
                                                              }
                                                            : it,
                                                        ),
                                                      );
                                                    }}
                                                    placeholder="Start Date"
                                                  />
                                                </div>
                                                <div className="relative w-32">
                                                  <input
                                                    type="month"
                                                    className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                                    value={endDate}
                                                    onChange={(e) => {
                                                      const value =
                                                        e.target.value;
                                                      setEducation((arr) =>
                                                        arr.map((it, i) =>
                                                          i === idx
                                                            ? {
                                                                ...it,
                                                                dateRange: `${startDate} - ${value}`,
                                                              }
                                                            : it,
                                                        ),
                                                      );
                                                    }}
                                                    placeholder="End Date"
                                                  />
                                                </div>
                                              </div>
                                              {/* Save Button: Centered between the two rows */}
                                              <div className="flex items-center justify-center h-full">
                                                <button
                                                  onClick={() => {
                                                    setEditingEducation(null);
                                                  }}
                                                  className="rounded-full border border-border-brand bg-white px-4 py-2 text-sm font-medium whitespace-nowrap text-black"
                                                >
                                                  Save
                                                </button>
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      }

                                      return (
                                        <div
                                          key={idx}
                                          className="group relative rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] bg-white desktop:p-0 2k:p-0 p-4 cursor-pointer"
                                          onMouseEnter={() =>
                                            setHoveredEducation(idx)
                                          }
                                          onMouseLeave={() =>
                                            setHoveredEducation(null)
                                          }
                                          onClick={() =>
                                            setEditingEducation(idx)
                                          }
                                        >
                                          <div className="flex items-center justify-between gap-3">
                                            <div
                                              className={`flex items-center gap-6 flex-1 min-w-0 transition-transform ${isHovered ? "translate-x-2" : ""}`}
                                            >
                                              <div className="h-10 w-10 desktop:h-[56px] desktop:w-[56px] 2k:h-[68px] 2k:w-[68px] rounded bg-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                <LogoImage
                                                  src={item.logoUrl}
                                                  alt={
                                                    item.institution ||
                                                    "Institution logo"
                                                  }
                                                />
                                              </div>
                                              <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold 2k:text-lg text-gray-900">
                                                  {item.degree || "Degree"}
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                  {item.institution ||
                                                    "Institution"}
                                                  {item.location && (
                                                    <>
                                                      {" "}
                                                      <LocationIcon
                                                        width={14}
                                                        height={14}
                                                        className="inline-block align-text-bottom"
                                                      />{" "}
                                                      {item.location}
                                                    </>
                                                  )}
                                                </p>
                                              </div>
                                            </div>
                                            <div
                                              className={`flex items-center gap-2 flex-shrink-0 transition-transform ${isHovered ? "-translate-x-2" : ""}`}
                                            >
                                              <p className="whitespace-nowrap text-text-primary font-[family-name:var(--font-be-vietnam-pro)] text-[12px] 2k:text-[14px] font-normal">
                                                {item.dateRange
                                                  ? item.dateRange
                                                      .split(" - ")
                                                      .map((d) =>
                                                        formatMonthYear(d),
                                                      )
                                                      .join(" - ")
                                                  : "Date Range"}
                                              </p>
                                              <div
                                                className={`flex items-center gap-2 transition-opacity ${isHovered ? "opacity-100" : "opacity-0"}`}
                                                onClick={(e) =>
                                                  e.stopPropagation()
                                                }
                                              >
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setEditingEducation(idx);
                                                  }}
                                                  className="h-8 w-8 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center"
                                                  aria-label="Edit"
                                                >
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 25 25"
                                                    fill="none"
                                                  >
                                                    <path
                                                      fillRule="evenodd"
                                                      clipRule="evenodd"
                                                      d="M3.35398 15.998L13.7501 5.60183C15.1564 4.19555 17.4364 4.19555 18.8427 5.60183C20.249 7.00811 20.249 9.28814 18.8427 10.6944L8.44657 21.0905C8.25556 21.2816 7.9965 21.3889 7.72637 21.3889H4.07418C3.51167 21.3889 3.05566 20.9329 3.05566 20.3703V16.7182C3.05566 16.448 3.16297 16.189 3.35398 15.998ZM4.58344 19.8611V16.9291L14.8304 6.68213C15.6401 5.87249 16.9528 5.87249 17.7624 6.68213C18.572 7.49178 18.572 8.80447 17.7624 9.61412L7.51543 19.8611H4.58344Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                    <path
                                                      d="M12.2223 19.6064C11.8004 19.6064 11.4584 19.9485 11.4584 20.3703C11.4584 20.7922 11.8004 21.1342 12.2223 21.1342H19.352C19.7738 21.1342 20.1159 20.7922 20.1159 20.3703C20.1159 19.9485 19.7738 19.6064 19.352 19.6064H12.2223Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                  </svg>
                                                </button>
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setEducation((arr) =>
                                                      arr.filter(
                                                        (_, i) => i !== idx,
                                                      ),
                                                    );
                                                  }}
                                                  className="h-8 w-8 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center"
                                                  aria-label="Delete"
                                                >
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 25 25"
                                                    fill="none"
                                                  >
                                                    <path
                                                      fillRule="evenodd"
                                                      clipRule="evenodd"
                                                      d="M7.02959 5.55745C6.9623 5.56634 6.89822 5.58372 6.83829 5.60839C6.03725 5.67097 5.33439 5.7332 4.82827 5.78013C4.56937 5.80414 4.3618 5.82417 4.21872 5.83821L4.05408 5.85455L3.99708 5.86032L3.99598 5.86044C3.57631 5.90353 3.27102 6.27867 3.31411 6.69835C3.3572 7.11803 3.73235 7.42331 4.15203 7.38022L4.15128 7.37291C4.15203 7.38022 4.15203 7.38022 4.15203 7.38022L4.20689 7.37467L4.36799 7.35868C4.50861 7.34488 4.71344 7.32512 4.96935 7.30138C5.48128 7.25391 6.19702 7.19059 7.01166 7.12729C8.64652 7.00026 10.6591 6.87496 12.2222 6.87496C13.7852 6.87496 15.7978 7.00026 17.4326 7.12729C18.2473 7.19059 18.963 7.25391 19.475 7.30138C19.7309 7.32512 19.9357 7.34488 20.0763 7.35868L20.2374 7.37467L20.2916 7.38015C20.7113 7.42324 21.0871 7.11803 21.1302 6.69835C21.1733 6.27867 20.868 5.90353 20.4483 5.86044L20.3902 5.85455L20.2256 5.83821C20.0825 5.82417 19.8749 5.80414 19.616 5.78013C19.1099 5.73319 18.407 5.67097 17.606 5.60839C17.5534 5.58677 17.4976 5.57072 17.4391 5.56108C16.9352 5.47793 16.511 5.13828 16.3197 4.66476L16.2276 4.43678C15.7038 3.14035 14.4455 2.29163 13.0472 2.29163H11.6751C10.2954 2.29163 9.05372 3.12911 8.53685 4.40836C8.28624 5.02862 7.72137 5.46614 7.05815 5.55369L7.02959 5.55745ZM11.6751 3.8194C10.9181 3.8194 10.2369 4.27886 9.95337 4.9807C9.89182 5.13305 9.81985 5.27936 9.73845 5.41887C10.6035 5.37557 11.4607 5.34718 12.2222 5.34718C13.0672 5.34718 14.0302 5.38215 14.9909 5.43366C14.9595 5.3695 14.9302 5.30395 14.9032 5.23709L14.8111 5.00911C14.5206 4.29011 13.8227 3.8194 13.0472 3.8194H11.6751Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                    <path
                                                      d="M19.0943 9.2328C19.1308 8.8125 18.8197 8.44216 18.3994 8.40561C17.9791 8.36906 17.6088 8.68015 17.5722 9.10045L16.7521 18.5318C16.6492 19.7161 15.6578 20.625 14.4691 20.625H9.56804C8.3411 20.625 7.33183 19.6586 7.27853 18.4328L6.87421 9.13344C6.85589 8.71196 6.49935 8.38513 6.07786 8.40346C5.65638 8.42178 5.32955 8.77832 5.34788 9.19981L5.7522 18.4992C5.84102 20.5422 7.52314 22.1527 9.56804 22.1527H14.4691C16.4503 22.1527 18.1025 20.6379 18.2742 18.6642L19.0943 9.2328Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                    <path
                                                      d="M9.1666 17.5694C8.74472 17.5694 8.40271 17.9114 8.40271 18.3333C8.40271 18.7552 8.74472 19.0972 9.1666 19.0972H15.2777C15.6996 19.0972 16.0416 18.7552 16.0416 18.3333C16.0416 17.9114 15.6996 17.5694 15.2777 17.5694H9.1666Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                  </svg>
                                                </button>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* Certifications Section */}
                                <div>
                                  <div className="mb-4 desktop:mb-[24px] 2k:mb-[28px] flex items-center justify-between">
                                    <h4 className="text-[16px] 2k:text-[20px] font-bold text-text-primary font-[family-name:var(--font-lexend)]">
                                      Certifications
                                    </h4>
                                    <button
                                      className="flex items-center gap-1.5 text-text-primary font-[family-name:var(--font-be-vietnam-pro)] text-[12px] 2k:text-[14px] font-medium"
                                      onClick={() => {
                                        setCertifications((arr) => [
                                          ...arr,
                                          {
                                            name: "",
                                            issuer: "",
                                            dateRange: "",
                                          },
                                        ]);
                                        setEditingCertification(
                                          certifications.length,
                                        );
                                      }}
                                    >
                                      <span>+</span>
                                      <span className="underline">
                                        Add Certification
                                      </span>
                                    </button>
                                  </div>
                                  <div className="space-y-3 desktop:space-y-[24px] 2k:space-y-[28px]">
                                    {certifications.map((item, idx) => {
                                      const isEditing =
                                        editingCertification === idx;
                                      const isHovered =
                                        hoveredCertification === idx;

                                      if (isEditing) {
                                        return (
                                          <div
                                            key={idx}
                                            className="rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] bg-white desktop:p-0 2k:p-0 p-4"
                                          >
                                            <div className="grid grid-cols-[1fr_auto] gap-2 items-center">
                                              <div className="space-y-2">
                                                {/* First Row: Certification */}
                                                <div>
                                                  <input
                                                    className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                                    value={item.name}
                                                    onChange={(e) =>
                                                      setCertifications((arr) =>
                                                        arr.map((it, i) =>
                                                          i === idx
                                                            ? {
                                                                ...it,
                                                                name: e
                                                                  .currentTarget
                                                                  .value,
                                                              }
                                                            : it,
                                                        ),
                                                      )
                                                    }
                                                    placeholder="Certification"
                                                  />
                                                </div>
                                                {/* Second Row: Issuing Organization (same length as Certification) */}
                                                <div>
                                                  <input
                                                    className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                                    value={item.issuer}
                                                    onChange={(e) =>
                                                      setCertifications((arr) =>
                                                        arr.map((it, i) =>
                                                          i === idx
                                                            ? {
                                                                ...it,
                                                                issuer:
                                                                  e
                                                                    .currentTarget
                                                                    .value,
                                                              }
                                                            : it,
                                                        ),
                                                      )
                                                    }
                                                    placeholder="Issuing Organization"
                                                  />
                                                </div>
                                              </div>
                                              {/* Expiration Date and Save: Centered between the two rows */}
                                              <div className="flex items-center justify-center h-full">
                                                <div className="flex items-center gap-3">
                                                  <div className="relative w-32">
                                                    <input
                                                      type="month"
                                                      className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 pr-8 text-sm"
                                                      value={item.dateRange}
                                                      onChange={(e) =>
                                                        setCertifications(
                                                          (arr) =>
                                                            arr.map((it, i) =>
                                                              i === idx
                                                                ? {
                                                                    ...it,
                                                                    dateRange:
                                                                      e
                                                                        .currentTarget
                                                                        .value,
                                                                  }
                                                                : it,
                                                            ),
                                                        )
                                                      }
                                                      placeholder="Expiration Date"
                                                    />
                                                  </div>
                                                  <button
                                                    onClick={() => {
                                                      setEditingCertification(
                                                        null,
                                                      );
                                                    }}
                                                    className="rounded-full border border-border-brand bg-white px-4 py-2 text-sm font-medium whitespace-nowrap text-black"
                                                  >
                                                    Save
                                                  </button>
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      }

                                      return (
                                        <div
                                          key={idx}
                                          className="group relative rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] bg-white desktop:p-0 2k:p-0 p-4 cursor-pointer"
                                          onMouseEnter={() =>
                                            setHoveredCertification(idx)
                                          }
                                          onMouseLeave={() =>
                                            setHoveredCertification(null)
                                          }
                                          onClick={() =>
                                            setEditingCertification(idx)
                                          }
                                        >
                                          <div className="flex items-center justify-between gap-3">
                                            <div
                                              className={`flex-1 min-w-0 transition-transform ${isHovered ? "translate-x-2" : ""}`}
                                            >
                                              <p className="text-sm font-bold 2k:text-lg text-gray-900">
                                                {item.name || "Certification"}
                                              </p>
                                              <p className="text-sm text-gray-600">
                                                {item.issuer ||
                                                  "Issuing Organization"}
                                              </p>
                                            </div>
                                            <div
                                              className={`flex items-center gap-2 flex-shrink-0 transition-transform ${isHovered ? "-translate-x-2" : ""}`}
                                            >
                                              <p className="whitespace-nowrap text-text-primary font-[family-name:var(--font-be-vietnam-pro)] text-[12px] 2k:text-[14px] font-normal">
                                                Valid Through:{" "}
                                                {item.dateRange
                                                  ? formatMonthYear(
                                                      item.dateRange,
                                                    )
                                                  : "Date"}
                                              </p>
                                              <div
                                                className={`flex items-center gap-2 transition-opacity ${isHovered ? "opacity-100" : "opacity-0"}`}
                                                onClick={(e) =>
                                                  e.stopPropagation()
                                                }
                                              >
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setEditingCertification(
                                                      idx,
                                                    );
                                                  }}
                                                  className="h-8 w-8 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center"
                                                  aria-label="Edit"
                                                >
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 25 25"
                                                    fill="none"
                                                  >
                                                    <path
                                                      fillRule="evenodd"
                                                      clipRule="evenodd"
                                                      d="M3.35398 15.998L13.7501 5.60183C15.1564 4.19555 17.4364 4.19555 18.8427 5.60183C20.249 7.00811 20.249 9.28814 18.8427 10.6944L8.44657 21.0905C8.25556 21.2816 7.9965 21.3889 7.72637 21.3889H4.07418C3.51167 21.3889 3.05566 20.9329 3.05566 20.3703V16.7182C3.05566 16.448 3.16297 16.189 3.35398 15.998ZM4.58344 19.8611V16.9291L14.8304 6.68213C15.6401 5.87249 16.9528 5.87249 17.7624 6.68213C18.572 7.49178 18.572 8.80447 17.7624 9.61412L7.51543 19.8611H4.58344Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                    <path
                                                      d="M12.2223 19.6064C11.8004 19.6064 11.4584 19.9485 11.4584 20.3703C11.4584 20.7922 11.8004 21.1342 12.2223 21.1342H19.352C19.7738 21.1342 20.1159 20.7922 20.1159 20.3703C20.1159 19.9485 19.7738 19.6064 19.352 19.6064H12.2223Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                  </svg>
                                                </button>
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setCertifications((arr) =>
                                                      arr.filter(
                                                        (_, i) => i !== idx,
                                                      ),
                                                    );
                                                  }}
                                                  className="h-8 w-8 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center"
                                                  aria-label="Delete"
                                                >
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 25 25"
                                                    fill="none"
                                                  >
                                                    <path
                                                      fillRule="evenodd"
                                                      clipRule="evenodd"
                                                      d="M7.02959 5.55745C6.9623 5.56634 6.89822 5.58372 6.83829 5.60839C6.03725 5.67097 5.33439 5.7332 4.82827 5.78013C4.56937 5.80414 4.3618 5.82417 4.21872 5.83821L4.05408 5.85455L3.99708 5.86032L3.99598 5.86044C3.57631 5.90353 3.27102 6.27867 3.31411 6.69835C3.3572 7.11803 3.73235 7.42331 4.15203 7.38022L4.15128 7.37291C4.15203 7.38022 4.15203 7.38022 4.15203 7.38022L4.20689 7.37467L4.36799 7.35868C4.50861 7.34488 4.71344 7.32512 4.96935 7.30138C5.48128 7.25391 6.19702 7.19059 7.01166 7.12729C8.64652 7.00026 10.6591 6.87496 12.2222 6.87496C13.7852 6.87496 15.7978 7.00026 17.4326 7.12729C18.2473 7.19059 18.963 7.25391 19.475 7.30138C19.7309 7.32512 19.9357 7.34488 20.0763 7.35868L20.2374 7.37467L20.2916 7.38015C20.7113 7.42324 21.0871 7.11803 21.1302 6.69835C21.1733 6.27867 20.868 5.90353 20.4483 5.86044L20.3902 5.85455L20.2256 5.83821C20.0825 5.82417 19.8749 5.80414 19.616 5.78013C19.1099 5.73319 18.407 5.67097 17.606 5.60839C17.5534 5.58677 17.4976 5.57072 17.4391 5.56108C16.9352 5.47793 16.511 5.13828 16.3197 4.66476L16.2276 4.43678C15.7038 3.14035 14.4455 2.29163 13.0472 2.29163H11.6751C10.2954 2.29163 9.05372 3.12911 8.53685 4.40836C8.28624 5.02862 7.72137 5.46614 7.05815 5.55369L7.02959 5.55745ZM11.6751 3.8194C10.9181 3.8194 10.2369 4.27886 9.95337 4.9807C9.89182 5.13305 9.81985 5.27936 9.73845 5.41887C10.6035 5.37557 11.4607 5.34718 12.2222 5.34718C13.0672 5.34718 14.0302 5.38215 14.9909 5.43366C14.9595 5.3695 14.9302 5.30395 14.9032 5.23709L14.8111 5.00911C14.5206 4.29011 13.8227 3.8194 13.0472 3.8194H11.6751Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                    <path
                                                      d="M19.0943 9.2328C19.1308 8.8125 18.8197 8.44216 18.3994 8.40561C17.9791 8.36906 17.6088 8.68015 17.5722 9.10045L16.7521 18.5318C16.6492 19.7161 15.6578 20.625 14.4691 20.625H9.56804C8.3411 20.625 7.33183 19.6586 7.27853 18.4328L6.87421 9.13344C6.85589 8.71196 6.49935 8.38513 6.07786 8.40346C5.65638 8.42178 5.32955 8.77832 5.34788 9.19981L5.7522 18.4992C5.84102 20.5422 7.52314 22.1527 9.56804 22.1527H14.4691C16.4503 22.1527 18.1025 20.6379 18.2742 18.6642L19.0943 9.2328Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                    <path
                                                      d="M9.1666 17.5694C8.74472 17.5694 8.40271 17.9114 8.40271 18.3333C8.40271 18.7552 8.74472 19.0972 9.1666 19.0972H15.2777C15.6996 19.0972 16.0416 18.7552 16.0416 18.3333C16.0416 17.9114 15.6996 17.5694 15.2777 17.5694H9.1666Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                  </svg>
                                                </button>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* Licenses Section */}
                                <div>
                                  <div className="mb-4 desktop:mb-[24px] 2k:mb-[28px] flex items-center justify-between">
                                    <h4 className="text-[16px] 2k:text-[20px] font-bold text-text-primary font-[family-name:var(--font-lexend)]">
                                      Licenses
                                    </h4>
                                    <button
                                      className="flex items-center gap-1.5 text-text-primary font-[family-name:var(--font-be-vietnam-pro)] text-[12px] 2k:text-[14px] font-medium"
                                      onClick={() => {
                                        setLicenses((arr) => [
                                          ...arr,
                                          {
                                            name: "",
                                            issuer: "",
                                            dateRange: "",
                                          },
                                        ]);
                                        setEditingLicense(licenses.length);
                                      }}
                                    >
                                      <span>+</span>
                                      <span className="underline">
                                        Add License
                                      </span>
                                    </button>
                                  </div>
                                  <div className="space-y-3 desktop:space-y-[24px] 2k:space-y-[28px]">
                                    {licenses.map((item, idx) => {
                                      const isEditing = editingLicense === idx;
                                      const isHovered = hoveredLicense === idx;

                                      if (isEditing) {
                                        return (
                                          <div
                                            key={idx}
                                            className="rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] bg-white desktop:p-0 2k:p-0 p-4"
                                          >
                                            <div className="grid grid-cols-[1fr_auto_auto] gap-2 items-center">
                                              <div className="space-y-2">
                                                {/* First Row: License Name */}
                                                <div>
                                                  <input
                                                    className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                                    value={item.name}
                                                    onChange={(e) =>
                                                      setLicenses((arr) =>
                                                        arr.map((it, i) =>
                                                          i === idx
                                                            ? {
                                                                ...it,
                                                                name: e
                                                                  .currentTarget
                                                                  .value,
                                                              }
                                                            : it,
                                                        ),
                                                      )
                                                    }
                                                    placeholder="License Name"
                                                  />
                                                </div>
                                                {/* Second Row: License Number (same length as License Name) */}
                                                <div>
                                                  <input
                                                    className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 text-sm"
                                                    value={item.issuer}
                                                    onChange={(e) =>
                                                      setLicenses((arr) =>
                                                        arr.map((it, i) =>
                                                          i === idx
                                                            ? {
                                                                ...it,
                                                                issuer:
                                                                  e
                                                                    .currentTarget
                                                                    .value,
                                                              }
                                                            : it,
                                                        ),
                                                      )
                                                    }
                                                    placeholder="License Number"
                                                  />
                                                </div>
                                              </div>
                                              {/* Stack: Expiration Date and State of Licensure */}
                                              <div className="flex flex-col gap-2 items-end">
                                                <div className="relative w-32">
                                                  <input
                                                    type="date"
                                                    className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 pr-8 text-sm"
                                                    value={item.dateRange}
                                                    onChange={(e) =>
                                                      setLicenses((arr) =>
                                                        arr.map((it, i) =>
                                                          i === idx
                                                            ? {
                                                                ...it,
                                                                dateRange:
                                                                  e
                                                                    .currentTarget
                                                                    .value,
                                                              }
                                                            : it,
                                                        ),
                                                      )
                                                    }
                                                    placeholder="Expiration Date"
                                                  />
                                                </div>
                                                <div className="relative w-32">
                                                  <input
                                                    type="text"
                                                    className="w-full rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] border border-gray-300 px-3 h-9 2k:h-11 pl-8 text-sm"
                                                    value={item.state || ""}
                                                    onChange={(e) =>
                                                      setLicenses((arr) =>
                                                        arr.map((it, i) =>
                                                          i === idx
                                                            ? {
                                                                ...it,
                                                                state:
                                                                  e
                                                                    .currentTarget
                                                                    .value,
                                                              }
                                                            : it,
                                                        ),
                                                      )
                                                    }
                                                    placeholder="State of Licensure"
                                                  />
                                                  <span className="absolute left-2 top-1/2 -translate-y-1/2">
                                                    <LocationIcon
                                                      width={16}
                                                      height={16}
                                                    />
                                                  </span>
                                                </div>
                                              </div>
                                              {/* Save Button: Centered between the two rows */}
                                              <div className="flex items-center justify-center h-full">
                                                <button
                                                  onClick={() => {
                                                    setEditingLicense(null);
                                                  }}
                                                  className="rounded-full border border-border-brand bg-white px-4 py-2 text-sm font-medium whitespace-nowrap text-black"
                                                >
                                                  Save
                                                </button>
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      }

                                      return (
                                        <div
                                          key={idx}
                                          className="group relative rounded-[8px] desktop:rounded-[4px] 2k:rounded-[8px] bg-white desktop:p-0 2k:p-0 p-4 cursor-pointer"
                                          onMouseEnter={() =>
                                            setHoveredLicense(idx)
                                          }
                                          onMouseLeave={() =>
                                            setHoveredLicense(null)
                                          }
                                          onClick={() => setEditingLicense(idx)}
                                        >
                                          <div className="flex items-start justify-between gap-3">
                                            <div
                                              className={`flex-1 min-w-0 transition-transform ${isHovered ? "translate-x-2" : ""}`}
                                            >
                                              <p className="text-sm font-bold 2k:text-lg text-gray-900">
                                                {item.name || "License"}
                                              </p>
                                              <p className="text-sm text-gray-600">
                                                License #:{" "}
                                                {item.issuer || "Number"}
                                              </p>
                                            </div>
                                            <div
                                              className={`flex items-start gap-2 flex-shrink-0 transition-transform ${isHovered ? "-translate-x-2" : ""}`}
                                            >
                                              <div className="flex flex-col items-end gap-1">
                                                <p className="whitespace-nowrap text-text-primary font-[family-name:var(--font-be-vietnam-pro)] text-[12px] 2k:text-[14px] font-normal">
                                                  Valid Through:{" "}
                                                  {item.dateRange
                                                    ? formatMonthYear(
                                                        item.dateRange,
                                                      )
                                                    : "Date"}
                                                </p>
                                                {item.state && (
                                                  <p className="whitespace-nowrap text-text-primary font-[family-name:var(--font-be-vietnam-pro)] text-[12px] 2k:text-[14px] font-normal flex items-center gap-1">
                                                    <LocationIcon
                                                      width={14}
                                                      height={14}
                                                    />
                                                    {item.state}
                                                  </p>
                                                )}
                                              </div>
                                              <div
                                                className={`flex items-center gap-2 transition-opacity ${isHovered ? "opacity-100" : "opacity-0"}`}
                                                onClick={(e) =>
                                                  e.stopPropagation()
                                                }
                                              >
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setEditingLicense(idx);
                                                  }}
                                                  className="h-8 w-8 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center"
                                                  aria-label="Edit"
                                                >
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 25 25"
                                                    fill="none"
                                                  >
                                                    <path
                                                      fillRule="evenodd"
                                                      clipRule="evenodd"
                                                      d="M3.35398 15.998L13.7501 5.60183C15.1564 4.19555 17.4364 4.19555 18.8427 5.60183C20.249 7.00811 20.249 9.28814 18.8427 10.6944L8.44657 21.0905C8.25556 21.2816 7.9965 21.3889 7.72637 21.3889H4.07418C3.51167 21.3889 3.05566 20.9329 3.05566 20.3703V16.7182C3.05566 16.448 3.16297 16.189 3.35398 15.998ZM4.58344 19.8611V16.9291L14.8304 6.68213C15.6401 5.87249 16.9528 5.87249 17.7624 6.68213C18.572 7.49178 18.572 8.80447 17.7624 9.61412L7.51543 19.8611H4.58344Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                    <path
                                                      d="M12.2223 19.6064C11.8004 19.6064 11.4584 19.9485 11.4584 20.3703C11.4584 20.7922 11.8004 21.1342 12.2223 21.1342H19.352C19.7738 21.1342 20.1159 20.7922 20.1159 20.3703C20.1159 19.9485 19.7738 19.6064 19.352 19.6064H12.2223Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                  </svg>
                                                </button>
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setLicenses((arr) =>
                                                      arr.filter(
                                                        (_, i) => i !== idx,
                                                      ),
                                                    );
                                                  }}
                                                  className="h-8 w-8 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center"
                                                  aria-label="Delete"
                                                >
                                                  <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 25 25"
                                                    fill="none"
                                                  >
                                                    <path
                                                      fillRule="evenodd"
                                                      clipRule="evenodd"
                                                      d="M7.02959 5.55745C6.9623 5.56634 6.89822 5.58372 6.83829 5.60839C6.03725 5.67097 5.33439 5.7332 4.82827 5.78013C4.56937 5.80414 4.3618 5.82417 4.21872 5.83821L4.05408 5.85455L3.99708 5.86032L3.99598 5.86044C3.57631 5.90353 3.27102 6.27867 3.31411 6.69835C3.3572 7.11803 3.73235 7.42331 4.15203 7.38022L4.15128 7.37291C4.15203 7.38022 4.15203 7.38022 4.15203 7.38022L4.20689 7.37467L4.36799 7.35868C4.50861 7.34488 4.71344 7.32512 4.96935 7.30138C5.48128 7.25391 6.19702 7.19059 7.01166 7.12729C8.64652 7.00026 10.6591 6.87496 12.2222 6.87496C13.7852 6.87496 15.7978 7.00026 17.4326 7.12729C18.2473 7.19059 18.963 7.25391 19.475 7.30138C19.7309 7.32512 19.9357 7.34488 20.0763 7.35868L20.2374 7.37467L20.2916 7.38015C20.7113 7.42324 21.0871 7.11803 21.1302 6.69835C21.1733 6.27867 20.868 5.90353 20.4483 5.86044L20.3902 5.85455L20.2256 5.83821C20.0825 5.82417 19.8749 5.80414 19.616 5.78013C19.1099 5.73319 18.407 5.67097 17.606 5.60839C17.5534 5.58677 17.4976 5.57072 17.4391 5.56108C16.9352 5.47793 16.511 5.13828 16.3197 4.66476L16.2276 4.43678C15.7038 3.14035 14.4455 2.29163 13.0472 2.29163H11.6751C10.2954 2.29163 9.05372 3.12911 8.53685 4.40836C8.28624 5.02862 7.72137 5.46614 7.05815 5.55369L7.02959 5.55745ZM11.6751 3.8194C10.9181 3.8194 10.2369 4.27886 9.95337 4.9807C9.89182 5.13305 9.81985 5.27936 9.73845 5.41887C10.6035 5.37557 11.4607 5.34718 12.2222 5.34718C13.0672 5.34718 14.0302 5.38215 14.9909 5.43366C14.9595 5.3695 14.9302 5.30395 14.9032 5.23709L14.8111 5.00911C14.5206 4.29011 13.8227 3.8194 13.0472 3.8194H11.6751Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                    <path
                                                      d="M19.0943 9.2328C19.1308 8.8125 18.8197 8.44216 18.3994 8.40561C17.9791 8.36906 17.6088 8.68015 17.5722 9.10045L16.7521 18.5318C16.6492 19.7161 15.6578 20.625 14.4691 20.625H9.56804C8.3411 20.625 7.33183 19.6586 7.27853 18.4328L6.87421 9.13344C6.85589 8.71196 6.49935 8.38513 6.07786 8.40346C5.65638 8.42178 5.32955 8.77832 5.34788 9.19981L5.7522 18.4992C5.84102 20.5422 7.52314 22.1527 9.56804 22.1527H14.4691C16.4503 22.1527 18.1025 20.6379 18.2742 18.6642L19.0943 9.2328Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                    <path
                                                      d="M9.1666 17.5694C8.74472 17.5694 8.40271 17.9114 8.40271 18.3333C8.40271 18.7552 8.74472 19.0972 9.1666 19.0972H15.2777C15.6996 19.0972 16.0416 18.7552 16.0416 18.3333C16.0416 17.9114 15.6996 17.5694 15.2777 17.5694H9.1666Z"
                                                      fill="var(--color-text-secondary)"
                                                    />
                                                  </svg>
                                                </button>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      )}

                      {/* Step 7: Experience */}
                      {step === 7 && (
                        <>
                          <div>
                            <FieldLabel>Where can you practice?</FieldLabel>
                            <MultiSelectListbox
                              selected={statesCanPractice}
                              onChange={setStatesCanPractice}
                              options={"AL,AK,AZ,AR,CA,CO,CT,DC,DE,FL,GA,HI,IA,ID,IL,IN,KS,KY,LA,MA,MD,ME,MI,MN,MO,MS,MT,NC,ND,NE,NH,NJ,NM,NV,NY,OH,OK,OR,PA,RI,SC,SD,TN,TX,UT,VA,VT,WA,WI,WV,WY".split(
                                ",",
                              )}
                              placeholder="Select states"
                            />
                          </div>
                          <div>
                            <FieldLabel>
                              What result should we unlock first
                            </FieldLabel>
                            <div className="flex flex-wrap gap-y-2 gap-x-2 2k:gap-x-4">
                              {[
                                "Better Pay",
                                "New Role",
                                "Work-Life",
                                "Faster Commute",
                                "Remote",
                              ].map((lbl) => (
                                <ToggleChip
                                  key={lbl}
                                  label={lbl}
                                  selected={resultUnlockFirst.includes(lbl)}
                                  onToggle={() =>
                                    multiToggle(
                                      resultUnlockFirst,
                                      setResultUnlockFirst,
                                      lbl,
                                    )
                                  }
                                />
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <input
                              id="consent"
                              type="checkbox"
                              className="h-4 w-4 rounded border-gray-300"
                              checked={consentChecked}
                              onChange={(e) =>
                                setConsentChecked(e.target.checked)
                              }
                            />
                            <label
                              htmlFor="consent"
                              className="text-sm text-gray-700"
                            >
                              By checking this box, you agree to our Terms of
                              Service and Privacy Policy, and allow us to use
                              your information to create a personalized
                              experience for you.
                            </label>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer with navigation buttons (always at bottom) */}
              {step > 0 && step !== 9 && step >= 2 && (
                <div
                  className={`flex items-center justify-between relative z-10 flex-shrink-0 ${
                    step >= 2 && step !== 9
                      ? "mt-3 desktop:mt-8 2k:mt-12 pb-6 desktop:pb-16 2k:pb-[72px] px-6 desktop:px-0 2k:pl-0 2k:pr-0"
                      : "mt-3 pb-6 px-6"
                  }`}
                >
                  <div>
                    {step > 1 && (
                      <ProgressDots active={getProgressIndex(step)} />
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={step === 2}
                      onClick={step === 2 ? undefined : handleBack}
                      className={`rounded-full border border-gray-300 text-sm text-text-primary flex items-center justify-center w-[100px] h-9 2k:w-[120px] 2k:h-11 font-medium font-[family-name:var(--font-lexend)] ${step === 2 ? "cursor-not-allowed opacity-50" : "hover:bg-gray-50"}`}
                    >
                      Back
                    </button>
                    <button
                      onClick={handleNext}
                      className="rounded-full text-sm font-medium flex items-center justify-center w-[120px] h-9 2k:w-[180px] 2k:h-11 bg-[#46E9D9] text-text-primary font-[family-name:var(--font-lexend)]"
                      disabled={
                        (step === 5 && (!resumeFile || isUploading)) ||
                        (step === 7 && !consentChecked)
                      }
                    >
                      {step === 7 ? "Submit" : "Next"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

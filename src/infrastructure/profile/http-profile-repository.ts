import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import {
  ProfileError,
  ProfileAccessDeniedError,
  ProfileNotFoundError,
  ProfileSessionExpiredError,
  ProfileValidationError,
} from "@/domain/profile/profile-errors";
import type {
  CandidateCvUploadInput,
  CandidateCvUploadResult,
  CandidateProfile,
  CandidateProfileInput,
  ProtectedFileAsset,
  RemotePreference,
} from "@/domain/profile/candidate-profile";
import type { ProfileRepository } from "@/domain/profile/profile-repository";
import type { SessionStore } from "@/domain/auth/session-store";
import { env } from "@/shared/config/env";

type ProfileDto = {
  id?: string | null;
  user_id: string;
  current_title: string | null;
  years_of_experience: number | null;
  skills: string[] | null;
  desired_salary_min: number | null;
  desired_salary_max: number | null;
  preferred_locations: string[] | null;
  remote_preference: RemotePreference;
  bio: string | null;
  cv_url: string | null;
  is_complete: boolean;
  created_at: string;
  updated_at: string;
};

type ProfileUploadDto = {
  key: string;
  url: string;
  size: number;
  content_type: string;
};

type ProfileRetryConfig = InternalAxiosRequestConfig & {
  _profileRetry?: boolean;
};

type HttpProfileRepositoryOptions = {
  client?: AxiosInstance;
  sessionStore: SessionStore;
  refreshSession: () => Promise<string>;
};

export class HttpProfileRepository implements ProfileRepository {
  private readonly client: AxiosInstance;
  private readonly sessionStore: SessionStore;
  private readonly refreshSession: () => Promise<string>;

  constructor(options: HttpProfileRepositoryOptions) {
    this.client = options.client ?? createProfileHttpClient();
    this.sessionStore = options.sessionStore;
    this.refreshSession = options.refreshSession;
    this.installInterceptors();
  }

  async getCandidateProfile(candidateId: string): Promise<CandidateProfile> {
    void candidateId;
    try {
      const response = await this.client.get<ProfileDto>("/candidates/me/profile");
      return toCandidateProfile(response.data);
    } catch (error) {
      throw toProfileError(error);
    }
  }

  async updateCandidateProfile(
    candidateId: string,
    input: CandidateProfileInput,
  ): Promise<CandidateProfile> {
    void candidateId;
    try {
      const response = await this.client.put<ProfileDto>("/candidates/me/profile", toProfileRequest(input));
      return toCandidateProfile(response.data);
    } catch (error) {
      throw toProfileError(error);
    }
  }

  async uploadCandidateCv(
    candidateId: string,
    input: CandidateCvUploadInput,
  ): Promise<CandidateCvUploadResult> {
    void candidateId;
    try {
      const body = new FormData();
      const chunk = input.data.buffer.slice(
        input.data.byteOffset,
        input.data.byteOffset + input.data.byteLength,
      ) as ArrayBuffer;
      body.append(
        "file",
        new Blob([chunk], { type: input.contentType }),
        input.filename,
      );
      const response = await this.client.post<ProfileUploadDto>("/candidates/me/cv", body);
      return {
        key: response.data.key,
        filename: input.filename,
        url: response.data.url,
        size: response.data.size,
        contentType: response.data.content_type,
      };
    } catch (error) {
      throw toProfileError(error);
    }
  }

  async deleteCandidateCv(candidateId: string): Promise<void> {
    void candidateId;
    try {
      await this.client.delete("/candidates/me/cv");
    } catch (error) {
      throw toProfileError(error);
    }
  }

  async downloadCandidateCv(candidateId: string): Promise<ProtectedFileAsset | null> {
    void candidateId;
    try {
      const response = await this.client.get<ArrayBuffer>("/candidates/me/cv", {
        responseType: "arraybuffer",
      });
      return {
        contentType: String(response.headers["content-type"] ?? "application/octet-stream"),
        data: new Uint8Array(response.data),
        filename: extractFilename(response.headers["content-disposition"]),
      };
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        throw new ProfileAccessDeniedError();
      }
      throw toProfileError(error);
    }
  }

  private installInterceptors() {
    this.client.interceptors.request.use((config) => {
      const session = this.sessionStore.getSession();
      if (!session) return config;

      const headers = AxiosHeaders.from(config.headers);
      headers.set("Authorization", `Bearer ${session.accessToken}`);
      config.headers = headers;
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const config = error.config as ProfileRetryConfig | undefined;
        if (!config || error.response?.status !== 401 || config._profileRetry) {
          throw error;
        }

        config._profileRetry = true;

        try {
          const accessToken = await this.refreshSession();
          const headers = AxiosHeaders.from(config.headers);
          headers.set("Authorization", `Bearer ${accessToken}`);
          config.headers = headers;
          return await this.client.request(config);
        } catch (retryError) {
          if (axios.isAxiosError(retryError) && retryError.response?.status === 401) {
            throw new ProfileError("Impossible de synchroniser le profil candidat");
          }

          throw new ProfileSessionExpiredError();
        }
      },
    );
  }
}

export function createProfileHttpClient() {
  return axios.create({
    baseURL: env.apiBaseUrl,
    withCredentials: true,
  });
}

function toCandidateProfile(dto: ProfileDto): CandidateProfile {
  return {
    id: dto.id ?? null,
    userId: dto.user_id,
    currentTitle: dto.current_title ?? "",
    yearsOfExperience: dto.years_of_experience ?? null,
    skills: dto.skills ?? [],
    desiredSalaryMin: dto.desired_salary_min ?? null,
    desiredSalaryMax: dto.desired_salary_max ?? null,
    preferredLocations: dto.preferred_locations ?? [],
    remotePreference: dto.remote_preference,
    bio: dto.bio ?? "",
    cvUrl: dto.cv_url ?? null,
    isComplete: dto.is_complete,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

function toProfileRequest(input: CandidateProfileInput) {
  return {
    current_title: input.currentTitle,
    years_of_experience: input.yearsOfExperience,
    skills: input.skills,
    desired_salary_min: input.desiredSalaryMin,
    desired_salary_max: input.desiredSalaryMax,
    preferred_locations: input.preferredLocations,
    remote_preference: input.remotePreference,
    bio: input.bio,
    cv_url: input.cvUrl,
  };
}

function toProfileError(error: unknown) {
  if (error instanceof ProfileError) {
    return error;
  }

  if (!axios.isAxiosError(error)) {
    return new ProfileError("Impossible de charger le profil candidat");
  }

  switch (error.response?.status) {
    case 401:
      return new ProfileSessionExpiredError();
    case 404:
      return new ProfileNotFoundError();
    case 400:
    case 422:
      return new ProfileValidationError();
    default:
      return new ProfileError("Impossible de synchroniser le profil candidat");
  }
}

function extractFilename(contentDisposition: unknown) {
  if (typeof contentDisposition !== "string") return undefined;
  return contentDisposition.match(/filename="?([^";]+)"?/i)?.[1];
}

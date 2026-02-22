import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import {
  LoginRequest,
  LoginResponse,
  CompanyRegisterRequest,
  FarmerRegisterRequest,
  TruckRegisterRequest,
  PostRequirementRequest,
  ApplyToRequirementRequest,
  CompanyKycSubmitRequest,
  CompanyKycStatusResponse,
  PaymentOrderRequest,
  PaymentVerifyRequest,
  UserRole,
  ApiResponse,
  Requirement,
  Application,
  ApplicationWithFarmer,
  SyndicateGroup,
  Notification,
} from "../types/agri-procure";

const API_BASE_URL = "http://localhost:5003/api";

class AgriProcureAPI {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Load token from localStorage
    this.token = localStorage.getItem("agri_procure_token");
    if (this.token) {
      this.setAuthHeader(this.token);
    }

    // Add request interceptor
    this.client.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Add response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          this.logout();
          window.location.href = "/agri-procure/login";
        }
        return Promise.reject(error);
      }
    );
  }

  private setAuthHeader(token: string) {
    this.client.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }

  // ===== COMPANY AUTH =====
  async registerCompany(data: CompanyRegisterRequest): Promise<ApiResponse> {
    try {
      const response = await this.client.post("/company/register", data);
      if (response.data.token) {
        this.token = response.data.token;
        localStorage.setItem("agri_procure_token", this.token);
        localStorage.setItem("agri_procure_user_id", response.data.company_id);
        localStorage.setItem("agri_procure_role", response.data.role);
        this.setAuthHeader(this.token);
      }
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async loginCompany(email: string, password: string): Promise<LoginResponse> {
    try {
      const response = await this.client.post<LoginResponse>("/company/login", {
        email,
        password,
      });
      if (response.data.token) {
        this.token = response.data.token;
        localStorage.setItem("agri_procure_token", this.token);
        localStorage.setItem("agri_procure_user_id", response.data.user_id);
        localStorage.setItem("agri_procure_role", response.data.role);
        this.setAuthHeader(this.token);
      }
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async submitCompanyKyc(data: CompanyKycSubmitRequest): Promise<ApiResponse> {
    try {
      const response = await this.client.post("/company/kyc-submit", data);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async getCompanyKycStatus(): Promise<CompanyKycStatusResponse> {
    try {
      const response = await this.client.get("/company/kyc-status");
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        kyc_status: "NOT_SUBMITTED" as any,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  // ===== FARMER AUTH =====
  async registerFarmer(data: FarmerRegisterRequest): Promise<ApiResponse> {
    try {
      const response = await this.client.post("/farmer/register", data);
      if (response.data.token) {
        this.token = response.data.token;
        localStorage.setItem("agri_procure_token", this.token);
        localStorage.setItem("agri_procure_user_id", response.data.farmer_id);
        localStorage.setItem("agri_procure_role", response.data.role);
        this.setAuthHeader(this.token);
      }
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async loginFarmer(email: string, password: string): Promise<LoginResponse> {
    try {
      const response = await this.client.post<LoginResponse>("/farmer/login", {
        email,
        password,
      });
      if (response.data.token) {
        this.token = response.data.token;
        localStorage.setItem("agri_procure_token", this.token);
        localStorage.setItem("agri_procure_user_id", response.data.user_id);
        localStorage.setItem("agri_procure_role", response.data.role);
        this.setAuthHeader(this.token);
      }
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  // ===== ADMIN AUTH =====
  async registerAdmin(data: any): Promise<ApiResponse> {
    try {
      const response = await this.client.post("/admin/register", data);
      if (response.data.token) {
        this.token = response.data.token;
        localStorage.setItem("agri_procure_token", this.token);
        localStorage.setItem("agri_procure_user_id", response.data.admin_id);
        localStorage.setItem("agri_procure_role", response.data.role);
        this.setAuthHeader(this.token);
      }
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async loginAdmin(email: string, password: string): Promise<LoginResponse> {
    try {
      const response = await this.client.post<LoginResponse>("/admin/login", {
        email,
        password,
      });
      if (response.data.token) {
        this.token = response.data.token;
        localStorage.setItem("agri_procure_token", this.token);
        localStorage.setItem("agri_procure_user_id", response.data.user_id);
        localStorage.setItem("agri_procure_role", response.data.role);
        this.setAuthHeader(this.token);
      }
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  // ===== TRUCK AUTH =====
  async registerTruck(data: TruckRegisterRequest): Promise<ApiResponse> {
    try {
      const response = await this.client.post("/truck/register", data);
      if (response.data.token) {
        this.token = response.data.token;
        localStorage.setItem("agri_procure_token", this.token);
        localStorage.setItem("agri_procure_user_id", response.data.truck_id);
        localStorage.setItem("agri_procure_role", response.data.role);
        this.setAuthHeader(this.token);
      }
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  // ===== ADMIN AUTH =====
  async loginAdmin(email: string, password: string): Promise<LoginResponse> {
    try {
      const response = await this.client.post<LoginResponse>("/admin/login", {
        email,
        password,
      });
      if (response.data.token) {
        this.token = response.data.token;
        localStorage.setItem("agri_procure_token", this.token);
        localStorage.setItem("agri_procure_user_id", response.data.user_id);
        localStorage.setItem("agri_procure_role", response.data.role);
        this.setAuthHeader(this.token);
      }
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  // ===== COMPANY ENDPOINTS =====
  async postRequirement(
    data: PostRequirementRequest
  ): Promise<ApiResponse> {
    try {
      const response = await this.client.post("/company/post-requirement", data);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async getCompanyRequirements(): Promise<{ success: boolean; requirements?: Requirement[] }> {
    try {
      const response = await this.client.get("/company/requirements");
      return response.data;
    } catch (error: any) {
      return {
        success: false,
      };
    }
  }

  async getRequirementApplications(
    requirementId: string
  ): Promise<{ success: boolean; applications?: ApplicationWithFarmer[] }> {
    try {
      const response = await this.client.get(
        `/company/requirement/${requirementId}/applications`
      );
      return response.data;
    } catch (error: any) {
      return {
        success: false,
      };
    }
  }

  async acceptApplication(applicationId: string): Promise<ApiResponse> {
    try {
      const response = await this.client.post(
        `/company/application/${applicationId}/accept`
      );
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async rejectApplication(applicationId: string): Promise<ApiResponse> {
    try {
      const response = await this.client.post(
        `/company/application/${applicationId}/reject`
      );
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  // ===== ADMIN KYC =====
  async getPendingKyc(): Promise<ApiResponse> {
    try {
      const response = await this.client.get("/admin/kyc-pending");
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async approveKyc(companyId: string, razorpayAccountId?: string): Promise<ApiResponse> {
    try {
      const response = await this.client.post(`/admin/kyc-approve/${companyId}`, {
        razorpay_account_id: razorpayAccountId,
      });
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async rejectKyc(companyId: string): Promise<ApiResponse> {
    try {
      const response = await this.client.post(`/admin/kyc-reject/${companyId}`);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  // ===== FARMER ENDPOINTS =====
  async getAvailableRequirements(): Promise<{
    success: boolean;
    requirements?: Requirement[];
  }> {
    try {
      const response = await this.client.get("/farmer/available-requirements");
      return response.data;
    } catch (error: any) {
      return {
        success: false,
      };
    }
  }

  async applyToRequirement(
    data: ApplyToRequirementRequest
  ): Promise<ApiResponse> {
    try {
      const response = await this.client.post(
        "/farmer/apply-requirement",
        data
      );
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async getFarmerApplications(): Promise<{
    success: boolean;
    applications?: Application[];
  }> {
    try {
      const response = await this.client.get("/farmer/my-applications");
      return response.data;
    } catch (error: any) {
      return {
        success: false,
      };
    }
  }

  // ===== ADMIN ENDPOINTS =====
  async getAdminStats(): Promise<{
    success: boolean;
    stats?: {
      total_requirements: number;
      open_requirements: number;
      pending_applications: number;
      total_farmers: number;
      total_companies: number;
      pending_kyc_count: number;
      active_syndicates: number;
    };
  }> {
    try {
      const response = await this.client.get("/admin/dashboard-stats");
      return response.data;
    } catch (error: any) {
      return {
        success: false,
      };
    }
  }

  async getPendingApplications(): Promise<{
    success: boolean;
    applications?: ApplicationWithFarmer[];
  }> {
    try {
      const response = await this.client.get("/admin/pending-applications");
      return response.data;
    } catch (error: any) {
      return {
        success: false,
      };
    }
  }

  async approveApplication(applicationId: string): Promise<ApiResponse> {
    try {
      const response = await this.client.post(
        `/admin/approve-application/${applicationId}`
      );
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async rejectApplication(applicationId: string): Promise<ApiResponse> {
    try {
      const response = await this.client.post(
        `/admin/reject-application/${applicationId}`
      );
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  // ===== SYNDICATE ENDPOINTS =====
  async getSyndicates(): Promise<{
    success: boolean;
    syndicates?: SyndicateGroup[];
  }> {
    try {
      const response = await this.client.get("/syndicate/list");
      return response.data;
    } catch (error: any) {
      return {
        success: false,
      };
    }
  }

  // ===== NOTIFICATIONS =====
  async getNotifications(): Promise<{
    success: boolean;
    notifications?: Notification[];
  }> {
    try {
      const response = await this.client.get("/notifications");
      return response.data;
    } catch (error: any) {
      return {
        success: false,
      };
    }
  }

  // ===== PAYMENTS (RAZORPAY) =====
  async getPaymentConfig(): Promise<ApiResponse> {
    try {
      const response = await this.client.get("/payments/config");
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async createPaymentOrder(data: PaymentOrderRequest): Promise<ApiResponse> {
    try {
      const response = await this.client.post("/payments/create-order", data);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  async verifyPayment(data: PaymentVerifyRequest): Promise<ApiResponse> {
    try {
      const response = await this.client.post("/payments/verify", data);
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message,
      };
    }
  }

  // ===== UTILITY FUNCTIONS =====
  setToken(token: string) {
    this.token = token;
    localStorage.setItem("agri_procure_token", token);
    this.setAuthHeader(token);
  }

  getToken(): string | null {
    return this.token;
  }

  logout() {
    this.token = null;
    localStorage.removeItem("agri_procure_token");
    localStorage.removeItem("agri_procure_user_id");
    localStorage.removeItem("agri_procure_role");
    delete this.client.defaults.headers.common["Authorization"];
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }
}

export default new AgriProcureAPI();

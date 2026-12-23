// src/api/index.ts
export { default as axiosInstance } from "./axiosInstance";
export { default as authApi } from "./authApi";
export { default as trottinetteApi } from "./trottinetteApi";
export { default as locationApi } from "./locationApi";
export { default as userApi } from "./userApi";
export { default as tarifApi } from "./tarifApi";

// Export des types
export type { LoginRequest, LoginResponse, RegisterRequest } from "./authApi";
//export type { Trottinette, TrottinetteRequest } from "./trottinetteApi1";
export type { Location, DashboardStats } from "./locationApi";
export type { User, UserStats } from "./userApi";
export type { Tarif } from "./tarifApi";

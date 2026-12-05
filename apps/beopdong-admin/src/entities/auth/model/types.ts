export interface OrganLoginRequest {
  organName: string;
  password: string;
}

export interface OrganLoginResponse {
  accessToken: string;
  refreshToken: string;
  organName: string;
}

export interface UpdatePasswordRequest {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

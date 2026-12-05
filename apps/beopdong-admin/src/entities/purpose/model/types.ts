export interface PurposeListItem {
  id: number;
  purposeName: string;
  locked: boolean;
}

export interface PurposeListResponse {
  purposes: PurposeListItem[];
}

export interface CreatePurposeRequest {
  purposeName: string;
}

export interface UpdatePurposeRequest {
  purposeName: string;
}

export interface UpdatePurposeMovementRequest {
  purposeId: number[];
}

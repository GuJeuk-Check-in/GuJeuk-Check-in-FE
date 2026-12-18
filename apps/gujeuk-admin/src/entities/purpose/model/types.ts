export interface SubPurposeDto {
  subPurposeId: number;
  subPurpose: string;
}

// GET /purpose/all 응답 항목. 서버 고정 항목(PC 1~4번)은 내려오지 않는다.
export interface PurposeDto {
  id: number;
  purpose: string;
  subInclude: boolean;
  description: string | null;
  subPurposes?: SubPurposeDto[];
}

export interface SubPurpose {
  id: number;
  name: string;
}

export interface Purpose {
  id: number;
  purpose: string;
  description: string;
  subInclude: boolean;
  subPurposes: SubPurpose[];
}

export type PurposeResponse = Purpose;

export interface CreatePurposeRequest {
  purpose: string;
}

export interface UpdatePurposeRequest {
  purpose: string;
}

export interface UpdatePurposeDescriptionRequest {
  description: string | null;
}

export interface CreateSubPurposeRequest {
  purpose: string;
  subPurpose: string;
}

export interface UpdateSubPurposeRequest {
  subPurpose: string;
}

export type UpdatePurposeMovementRequest = {
  purposeId: number[];
};

export interface PurposeFormSubPurpose {
  key: string;
  serverId?: number;
  name: string;
}

export interface PurposeFormValues {
  purpose: string;
  description: string;
  subPurposes: PurposeFormSubPurpose[];
}

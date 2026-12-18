export interface SubPurposeDto {
  subPurposeId: number;
  subPurpose: string;
}

export interface PurposeDto {
  purposeId: number;
  purpose: string;
  description?: string | null;
  subInclude: boolean;
  subPurposes: SubPurposeDto[];
}

export interface PurposeListDto {
  purposes: PurposeDto[];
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

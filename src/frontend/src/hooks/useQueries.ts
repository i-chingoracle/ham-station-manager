import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AntennaSystem,
  AntennaSystemInput,
  AwardCredit,
  AwardCreditInput,
  AwardType,
  BackupPayload,
  CabrilloPreview,
  ContestQSO,
  ContestQSOInput,
  ContestSession,
  ContestSessionInput,
  DxccEntity,
  DxccSource,
  EquipmentItem,
  EquipmentItemInput,
  GapRow,
  Id,
  OperatorProfile,
  QSLBatch,
  QSLBatchInput,
  QSO,
  QSOFilter,
  QSOInput,
  RestoreResult,
} from "../backend";
import { createActor } from "../backend";

// ─── Query keys ───────────────────────────────────────────────────────────────

export const queryKeys = {
  profile: ["operatorProfile"] as const,
  qsos: (filter: QSOFilter | null) => ["qsos", filter ?? null] as const,
  qso: (id: Id) => ["qso", id.toString()] as const,
  awardCredits: ["awardCredits"] as const,
  gapAnalysis: (awardType: AwardType) =>
    ["awardGapAnalysis", awardType] as const,
  challengeMatrix: ["challengeMatrix"] as const,
  wasSummary: ["wasSummary"] as const,
  dxccEntities: ["dxccEntities"] as const,
  deletedDxccEntities: ["deletedDxccEntities"] as const,
  dxccSource: ["dxccSource"] as const,
  contestSessions: (includeInactive: boolean) =>
    ["contestSessions", includeInactive] as const,
  contestQSOs: (sessionId: Id) =>
    ["contestQSOs", sessionId.toString()] as const,
  qslBatches: ["qslBatches"] as const,
  equipment: (includeArchived: boolean) =>
    ["equipment", includeArchived] as const,
  antennaSystems: (includeArchived: boolean) =>
    ["antennaSystems", includeArchived] as const,
};

// ─── Operator profile ─────────────────────────────────────────────────────────

export function useOperatorProfile() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<OperatorProfile | null>({
    queryKey: queryKeys.profile,
    queryFn: async () => {
      if (!actor) return null;
      return actor.getOperatorProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveOperatorProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: OperatorProfile) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.setOperatorProfile(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    },
  });
}

// ─── Contacts (QSOs) ──────────────────────────────────────────────────────────

export function useQSOs(filter: QSOFilter | null = null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<QSO[]>({
    queryKey: queryKeys.qsos(filter),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getQSOs(filter);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useQSO(id: Id | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<QSO | null>({
    queryKey: queryKeys.qso(id ?? BigInt(0)),
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getQSO(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useCreateQSO() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: QSOInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.createQSO(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["qsos"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.awardCredits });
      void queryClient.invalidateQueries({ queryKey: queryKeys.wasSummary });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.challengeMatrix,
      });
    },
  });
}

export function useUpdateQSO() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: Id; input: QSOInput }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.updateQSO(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["qsos"] });
      void queryClient.invalidateQueries({ queryKey: ["qso"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.awardCredits });
      void queryClient.invalidateQueries({ queryKey: queryKeys.wasSummary });
    },
  });
}

export function useDeleteQSO() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: Id) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.deleteQSO(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["qsos"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.awardCredits });
      void queryClient.invalidateQueries({ queryKey: queryKeys.wasSummary });
    },
  });
}

// ─── ADIF import / export ─────────────────────────────────────────────────────

export function usePreviewAdifImport() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (text: string) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.previewAdifImport(text);
    },
  });
}

export function useImportAdif() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      text,
      skipDuplicates,
    }: { text: string; skipDuplicates: boolean }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.importAdif(text, skipDuplicates);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["qsos"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.awardCredits });
      void queryClient.invalidateQueries({ queryKey: queryKeys.wasSummary });
    },
  });
}

export function useExportAdif() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (filter: QSOFilter | null) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.exportAdif(filter);
    },
  });
}

// ─── Awards ───────────────────────────────────────────────────────────────────

export function useAwardCredits() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<AwardCredit[]>({
    queryKey: queryKeys.awardCredits,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAwardCredits();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddAwardCredit() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: AwardCreditInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.addAwardCredit(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.awardCredits });
    },
  });
}

export function useDeleteAwardCredit() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: Id) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.deleteAwardCredit(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.awardCredits });
    },
  });
}

export function useAwardGapAnalysis(awardType: AwardType) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<GapRow[]>({
    queryKey: queryKeys.gapAnalysis(awardType),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAwardGapAnalysis(awardType);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useChallengeMatrix() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: queryKeys.challengeMatrix,
    queryFn: async () => {
      if (!actor) return null;
      return actor.getChallengeMatrix();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useWasSummary() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: queryKeys.wasSummary,
    queryFn: async () => {
      if (!actor) return null;
      return actor.getWasSummary();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── DXCC reference data ──────────────────────────────────────────────────────

export function useDxccEntities() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<DxccEntity[]>({
    queryKey: queryKeys.dxccEntities,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getDxccEntities();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDeletedDxccEntities() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<DxccEntity[]>({
    queryKey: queryKeys.deletedDxccEntities,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getDeletedDxccEntities();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDxccSource() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<DxccSource | null>({
    queryKey: queryKeys.dxccSource,
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDxccSource();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Contest sessions & contacts ──────────────────────────────────────────────

export function useContestSessions(includeInactive = true) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ContestSession[]>({
    queryKey: queryKeys.contestSessions(includeInactive),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getContestSessions(includeInactive);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateContestSession() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ContestSessionInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.createContestSession(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["contestSessions"],
      });
    },
  });
}

export function useUpdateContestSession() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: { id: Id; input: ContestSessionInput }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.updateContestSession(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["contestSessions"],
      });
    },
  });
}

export function useEndContestSession() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: Id) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.endContestSession(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["contestSessions"],
      });
    },
  });
}

export function useContestQSOs(sessionId: Id | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ContestQSO[]>({
    queryKey: queryKeys.contestQSOs(sessionId ?? BigInt(0)),
    queryFn: async () => {
      if (!actor || sessionId === null) return [];
      return actor.getContestQSOs(sessionId);
    },
    enabled: !!actor && !isFetching && sessionId !== null,
  });
}

export function useAddContestQSO() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ContestQSOInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.addContestQSO(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["contestQSOs"] });
    },
  });
}

export function useDeleteContestQSO() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: Id) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.deleteContestQSO(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["contestQSOs"] });
    },
  });
}

export function usePreviewCabrillo() {
  const { actor } = useActor(createActor);
  return useMutation<
    CabrilloPreview,
    Error,
    {
      sessionId: Id;
      overrides: Array<[string, string]>;
    }
  >({
    mutationFn: async ({ sessionId, overrides }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.previewCabrillo(sessionId, overrides);
    },
  });
}

// ─── QSL batches ──────────────────────────────────────────────────────────────

export function useQSLBatches() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<QSLBatch[]>({
    queryKey: queryKeys.qslBatches,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getQSLBatches();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateQSLBatch() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: QSLBatchInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.createQSLBatch(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.qslBatches });
    },
  });
}

export function useUpdateQSLBatch() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: Id; input: QSLBatchInput }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.updateQSLBatch(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.qslBatches });
    },
  });
}

export function useDeleteQSLBatch() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: Id) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.deleteQSLBatch(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.qslBatches });
    },
  });
}

export function useAddQSOsToBatch() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ batchId, qsoIds }: { batchId: Id; qsoIds: Id[] }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.addQSOsToBatch(batchId, qsoIds);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.qslBatches });
    },
  });
}

export function useRemoveQSOsFromBatch() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ batchId, qsoIds }: { batchId: Id; qsoIds: Id[] }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.removeQSOsFromBatch(batchId, qsoIds);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.qslBatches });
    },
  });
}

export function useMarkBatchSent() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      batchId,
      sentDate,
    }: { batchId: Id; sentDate: string }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.markBatchSent(batchId, sentDate);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.qslBatches });
    },
  });
}

// ─── Equipment ────────────────────────────────────────────────────────────────

export function useEquipmentItems(includeArchived = false) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<EquipmentItem[]>({
    queryKey: queryKeys.equipment(includeArchived),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEquipmentItems(includeArchived);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddEquipmentItem() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: EquipmentItemInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.addEquipmentItem(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["equipment"] });
    },
  });
}

export function useUpdateEquipmentItem() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: { id: Id; input: EquipmentItemInput }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.updateEquipmentItem(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["equipment"] });
    },
  });
}

export function useDeleteEquipmentItem() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: Id) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.deleteEquipmentItem(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["equipment"] });
    },
  });
}

// ─── Antenna systems ──────────────────────────────────────────────────────────

export function useAntennaSystems(includeArchived = false) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<AntennaSystem[]>({
    queryKey: queryKeys.antennaSystems(includeArchived),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAntennaSystems(includeArchived);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddAntennaSystem() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: AntennaSystemInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.addAntennaSystem(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["antennaSystems"] });
    },
  });
}

export function useUpdateAntennaSystem() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: { id: Id; input: AntennaSystemInput }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.updateAntennaSystem(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["antennaSystems"] });
    },
  });
}

export function useDeleteAntennaSystem() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: Id) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.deleteAntennaSystem(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["antennaSystems"] });
    },
  });
}

// ─── Backup & restore ─────────────────────────────────────────────────────────

export function useExportBackup() {
  const { actor } = useActor(createActor);
  return useMutation<BackupPayload, Error, void>({
    mutationFn: async () => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.exportBackup();
    },
  });
}

export function useRestoreBackup() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<RestoreResult, Error, BackupPayload>({
    mutationFn: async (payload) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.restoreBackup(payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries();
    },
  });
}

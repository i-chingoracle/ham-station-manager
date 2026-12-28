import { LoadingState } from "@/components/LoadingState";
import { PageHeader } from "@/components/PageHeader";
import { Panel } from "@/components/Panel";
import { AwardCreditPanel } from "@/components/awards/AwardCreditPanel";
import { ChallengeMatrixPanel } from "@/components/awards/ChallengeMatrixPanel";
import { DxccEntityList } from "@/components/awards/DxccEntityList";
import { GapAnalysisPanel } from "@/components/awards/GapAnalysisPanel";
import { StatTile } from "@/components/awards/StatTile";
import { WasPanel } from "@/components/awards/WasPanel";
import { formatCount } from "@/components/awards/awardUtils";
import {
  useAwardCredits,
  useChallengeMatrix,
  useDeletedDxccEntities,
  useDxccEntities,
  useDxccSource,
  useQSOs,
  useWasSummary,
} from "@/hooks/useQueries";
import { Trophy } from "lucide-react";
import { useMemo } from "react";

/**
 * Award tracking: DXCC entity reference, worked/confirmed/credited status,
 * awarded credit, gap analysis, the DXCC Challenge matrix and WAS progress.
 */
export function AwardTrackingPage() {
  const { data: entities, isLoading: entitiesLoading } = useDxccEntities();
  const { data: deletedEntities } = useDeletedDxccEntities();
  const { data: source } = useDxccSource();
  const { data: credits } = useAwardCredits();
  const { data: matrix } = useChallengeMatrix();
  const { data: was } = useWasSummary();
  const { data: qsos } = useQSOs();

  const currentEntities = entities ?? [];
  const deleted = deletedEntities ?? [];
  const creditList = credits ?? [];

  const workedCodes = useMemo(() => {
    const set = new Set<string>();
    for (const q of qsos ?? []) {
      if (q.dxccEntityCode !== undefined) {
        set.add(q.dxccEntityCode.toString());
      }
    }
    return set;
  }, [qsos]);

  const workedEntities = workedCodes.size;
  const confirmedEntities = useMemo(() => {
    const set = new Set<string>();
    for (const q of qsos ?? []) {
      if (q.dxccEntityCode === undefined) continue;
      const confirmed =
        q.lotwReceived ||
        q.qslReceivedStatus === "Received" ||
        q.qslReceivedStatus === "Confirmed";
      if (confirmed) set.add(q.dxccEntityCode.toString());
    }
    return set.size;
  }, [qsos]);

  const creditedEntities = useMemo(() => {
    const set = new Set<string>();
    for (const c of creditList) {
      if (c.awardType === "DXCC" && c.entityCode !== undefined) {
        set.add(c.entityCode.toString());
      }
    }
    return set.size;
  }, [creditList]);

  return (
    <div className="p-4 sm:p-6" data-ocid="awards.page">
      <PageHeader
        title="Awards"
        icon={Trophy}
        subtitle="DXCC, WAS and Challenge progress with worked, confirmed and credited status."
      />

      {entitiesLoading ? (
        <Panel className="mt-6" label="Award progress">
          <LoadingState rows={6} data-ocid="awards.loading_state" />
        </Panel>
      ) : (
        <div className="mt-6 space-y-6">
          {/* DXCC totals */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatTile
              label="DXCC entities"
              value={formatCount(currentEntities.length)}
              hint="Current entities"
              tone="neutral"
              data-ocid="awards.total.entities.tile"
            />
            <StatTile
              label="Worked"
              value={formatCount(workedEntities)}
              hint={`of ${currentEntities.length}`}
              tone="worked"
              data-ocid="awards.total.worked.tile"
            />
            <StatTile
              label="Confirmed"
              value={formatCount(confirmedEntities)}
              hint={`of ${currentEntities.length}`}
              tone="confirmed"
              data-ocid="awards.total.confirmed.tile"
            />
            <StatTile
              label="Credited"
              value={formatCount(creditedEntities)}
              hint={`of ${currentEntities.length}`}
              tone="credited"
              data-ocid="awards.total.credited.tile"
            />
          </div>

          <AwardCreditPanel credits={creditList} entities={currentEntities} />

          <GapAnalysisPanel />

          <ChallengeMatrixPanel matrix={matrix} entities={currentEntities} />

          <WasPanel summary={was} />

          <DxccEntityList
            entities={currentEntities}
            deletedEntities={deleted}
            source={source ?? null}
            workedCodes={workedCodes}
          />
        </div>
      )}
    </div>
  );
}

import React, { Profiler, useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { Experiment } from '../engine/calls';
import { ToneBlock } from '../lesson/feed/Bubbles';
import { probe } from '../perf/probe';
import type {
  ComponentEvent,
  ComponentHandle,
  ComponentMode,
  ComponentName,
  ComponentResult,
  ComponentSpec,
  JsonObject,
} from './contract';
import type { RenderInner, ViewProps } from './host';
import { FoldSymmetry } from './analysis/FoldSymmetry';
import { FunctionPlot } from './analysis/FunctionPlot';
import { LimitExplorer } from './analysis/LimitExplorer';
import { PointOnCurve } from './analysis/PointOnCurve';
import { SecantToTangent } from './analysis/SecantToTangent';
import { TangentSlope } from './analysis/TangentSlope';
import { VariationTableBuilder } from './analysis/VariationTableBuilder';
import { GridPlacer } from './analysis/GridPlacer';
import { AreaUnderCurve } from './analysis/AreaUnderCurve';
import { PointPlacer } from './geometry/PointPlacer';
import { GeometryCanvas } from './geometry/GeometryCanvas';
import { IntervalBuilder } from './algebra/IntervalBuilder';
import { TrigCircle } from './trig/TrigCircle';
import { TableBuilder } from './algebra/TableBuilder';
import { ComplexPlane } from './complex/ComplexPlane';
import { SolidViewer } from './space/SolidViewer';
import { StatsDistribution } from './stats/StatsDistribution';
import { ArithBoards } from './arith/ArithBoards';
import { LocusTracer } from './geometry/LocusTracer';
import { ComplementView } from './probability/ComplementView';
import { EventPicker } from './probability/EventPicker';
import { LawBuilder } from './probability/LawBuilder';
import { LawChart } from './probability/LawChart';
import { OutcomeSpace } from './probability/OutcomeSpace';
import { Urn } from './probability/Urn';
import { BinomialExplorer } from './probability2/BinomialExplorer';
import { ChoiceProduct } from './probability2/ChoiceProduct';
import { EventAreaModel } from './probability2/EventAreaModel';
import { GroupBoxes } from './probability2/GroupBoxes';
import { PartWholeBar } from './probability2/PartWholeBar';
import { ProbabilityTree } from './probability2/ProbabilityTree';
import { RepeatedRuns } from './probability2/RepeatedRuns';
import { SlotsPattern } from './probability2/SlotsPattern';
import { SpreadSlider } from './probability2/SpreadSlider';
import { UrnTemplate } from './probability2/UrnTemplate';
import { VariableTable } from './probability2/VariableTable';
import { resolveSpec } from './registry';
import { CompareTwo } from './shared/CompareTwo';
import { ExampleGenerator } from './shared/ExampleGenerator';
import { NumericTwin } from './shared/NumericTwin';
import { PredictReveal } from './shared/PredictReveal';
import { StepThrough } from './shared/StepThrough';

type AnyView = (p: ViewProps<never>) => React.ReactNode;

/** Registered names -> views. Must list exactly the names in REGISTRY (tested). */
export const VIEWS: Partial<Record<ComponentName, AnyView>> = {
  Urn: Urn as AnyView,
  OutcomeSpace: OutcomeSpace as AnyView,
  EventPicker: EventPicker as AnyView,
  ComplementView: ComplementView as AnyView,
  LawBuilder: LawBuilder as AnyView,
  LawChart: LawChart as AnyView,
  GroupBoxes: GroupBoxes as AnyView,
  ChoiceProduct: ChoiceProduct as AnyView,
  SlotsPattern: SlotsPattern as AnyView,
  PartWholeBar: PartWholeBar as AnyView,
  SpreadSlider: SpreadSlider as AnyView,
  RepeatedRuns: RepeatedRuns as AnyView,
  VariableTable: VariableTable as AnyView,
  BinomialExplorer: BinomialExplorer as AnyView,
  EventAreaModel: EventAreaModel as AnyView,
  UrnTemplate: UrnTemplate as AnyView,
  ProbabilityTree: ProbabilityTree as AnyView,
  FunctionPlot: FunctionPlot as AnyView,
  PointOnCurve: PointOnCurve as AnyView,
  FoldSymmetry: FoldSymmetry as AnyView,
  LimitExplorer: LimitExplorer as AnyView,
  SecantToTangent: SecantToTangent as AnyView,
  TangentSlope: TangentSlope as AnyView,
  VariationTableBuilder: VariationTableBuilder as AnyView,
  GridPlacer: GridPlacer as AnyView,
  AreaUnderCurve: AreaUnderCurve as AnyView,
  PointPlacer: PointPlacer as AnyView,
  GeometryCanvas: GeometryCanvas as AnyView,
  IntervalBuilder: IntervalBuilder as AnyView,
  TrigCircle: TrigCircle as AnyView,
  TableBuilder: TableBuilder as AnyView,
  ComplexPlane: ComplexPlane as AnyView,
  SolidViewer: SolidViewer as AnyView,
  StatsDistribution: StatsDistribution as AnyView,
  ArithBoards: ArithBoards as AnyView,
  LocusTracer: LocusTracer as AnyView,
  PredictReveal: PredictReveal as AnyView,
  CompareTwo: CompareTwo as AnyView,
  ExampleGenerator: ExampleGenerator as AnyView,
  NumericTwin: NumericTwin as AnyView,
  StepThrough: StepThrough as AnyView,
};

export type ComponentErrorReason =
  | 'unknown_component'
  | 'invalid_props'
  | 'runtime_error';

export interface ComponentHostProps {
  spec: ComponentSpec;
  /** Used when the spec has no instanceId (e.g. the content blockId). */
  defaultInstanceId: string;
  mode: ComponentMode;
  experiment?: Experiment;
  onEvent: (e: ComponentEvent) => void;
  onResult?: (r: ComponentResult) => void;
  onError: (
    component: string,
    reason: ComponentErrorReason,
    detail: string,
  ) => void;
  snapshot?: JsonObject;
  showSolution?: boolean;
  lessonState?: JsonObject;
  handleRef?: React.Ref<ComponentHandle>;
}

/**
 * Validates a spec against the registry and renders its view (contract rule 2):
 * unknown component, invalid props or a render error -> neutral fallback +
 * `component_error`, never a crash. Each view is profiled (perf probe).
 */
export function ComponentHost(p: ComponentHostProps) {
  const { i18n } = useTranslation();
  const { spec, experiment, onError } = p;
  const resolved = useMemo(
    () => resolveSpec(spec, experiment),
    [spec, experiment],
  );
  const View = resolved.ok ? VIEWS[resolved.name] : undefined;
  const instanceId = spec.instanceId ?? p.defaultInstanceId;
  const { mode, onEvent } = p;
  const renderInner = useCallback<RenderInner>(
    (inner, slot, opts) => (
      <ComponentHost
        spec={inner}
        defaultInstanceId={`${instanceId}:${slot}`}
        mode={mode}
        {...(experiment && { experiment })}
        onEvent={onEvent}
        onError={onError}
        {...(opts.snapshot && { snapshot: opts.snapshot })}
        {...(opts.ref && { handleRef: opts.ref })}
      />
    ),
    [experiment, instanceId, mode, onError, onEvent],
  );

  useEffect(() => {
    if (!resolved.ok) {
      onError(spec.component, resolved.reason, resolved.detail);
    } else if (!View) {
      onError(spec.component, 'unknown_component', 'no view registered');
    }
    // Report once per spec.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolved]);

  if (!resolved.ok || !View) {
    return <Fallback />;
  }
  const locale = i18n.language === 'fr' ? 'fr' : 'ar-TN';
  return (
    <ErrorBoundary
      onError={detail => onError(spec.component, 'runtime_error', detail)}
    >
      <Profiler id={resolved.name} onRender={probe.onRender}>
        <View
          props={resolved.props as never}
          mode={p.mode}
          locale={locale}
          instanceId={instanceId}
          onEvent={p.onEvent}
          renderInner={renderInner}
          {...(p.onResult && { onResult: p.onResult })}
          {...(p.snapshot && { snapshot: p.snapshot })}
          {...(p.showSolution !== undefined && {
            showSolution: p.showSolution,
          })}
          {...(p.lessonState && { lessonState: p.lessonState })}
          {...(p.handleRef && { ref: p.handleRef })}
        />
      </Profiler>
    </ErrorBoundary>
  );
}

function Fallback() {
  return (
    <ToneBlock
      tone="info"
      message="componentFallback"
      testID="component-fallback"
    />
  );
}

interface BoundaryProps {
  onError: (detail: string) => void;
  children: React.ReactNode;
}

class ErrorBoundary extends React.Component<
  BoundaryProps,
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: Error) {
    this.props.onError(String(error.message).slice(0, 480));
  }

  override render() {
    return this.state.failed ? <Fallback /> : this.props.children;
  }
}

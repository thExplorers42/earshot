import { scenariosIndex } from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator";
import { ScenarioMetadata } from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata";
import { OnboardingScenario } from "./OnboardingScenario";
import { OffViewCueScenario } from "./OffViewCueScenario";
import { TranslateScenario } from "./TranslateScenario";
import { RecallScenario } from "./RecallScenario";
import { CompleteScenario } from "./CompleteScenario";
import { GuideScenario } from "./GuideScenario";

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    { id: "across_onboarding", typename: OnboardingScenario.getTypeName() },
    { id: "across_offview_cue", typename: OffViewCueScenario.getTypeName() },
    { id: "across_translate", typename: TranslateScenario.getTypeName() },
    { id: "across_recall", typename: RecallScenario.getTypeName() },
    { id: "across_complete_replay", typename: CompleteScenario.getTypeName() },
    { id: "across_audio_guide", typename: GuideScenario.getTypeName() },
  ];
}

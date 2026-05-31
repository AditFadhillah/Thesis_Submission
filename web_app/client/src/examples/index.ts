// FEDT Example Experiments
// Export all example experiments from individual files

import { printShrinkage } from './printShrinkage.js';
import { forceAtBreak } from './forceAtBreak.js';
import { paintLayers } from './paintLayers.js';
import { paintLayersOriginal } from './paintLayersOriginal.js';
import { paintLayersDOE } from './paintLayersDOE.js';
import { userAssemblyTime } from './userAssemblyTime.js';
import { simpleLaserCut } from './simpleLaserCut.js';
import { doePrintShrinkage } from './doePrintShrinkage.js';
import { printShrinkageDOE } from './printShrinkageDOE.js';
import { forceAtBreakDOE } from './forceAtBreakDOE.js';
import { userAssemblyTimeDOE } from './userAssemblyTimeDOE.js';
import { humanCenteredDemo } from './humanCenteredDemo.js';
import { separationOfConcernsDemo } from './separationOfConcernsDemo.js';
import { airlogicBendRadius } from './airlogicBendRadius.js';
import { airlogicGateTypes } from './airlogicGateTypes.js';
import { circwoodGrainDirection } from './circwoodGrainDirection.js';
import { circwoodMaterials } from './circwoodMaterials.js';
import { circwoodFocalHeight } from './circwoodFocalHeight.js';
import { fabhydroPneumaticVsHydraulic } from './fabhydroPneumaticVsHydraulic.js';
import { electripopPhysicalInflation } from './electripopPhysicalInflation.js';
import { blowfabIncisionNumber } from './blowfabIncisionNumber.js';
import { fabhydroResinTypes } from './fabhydroResinTypes.js';
import { blowfabInterplateDistance } from './blowfabInterplateDistance.js';
import { fabhydroMinWallSpacing } from './fabhydroMinWallSpacing.js';
import { alineCrossSectionRatios } from './alineCrossSectionRatios.js';
import { metamaterialsDensityMaterials } from './metamaterialsDensityMaterials.js';
import { knitpickingTextureComparison } from './knitpickingTextureComparison.js';
import { gidMaterialsLighting } from './gidMaterialsLighting.js';
import { speerloomWeavingQuality } from './speerloomWeavingQuality.js';
import { trilateratePlacementResponse } from './trilateratePlacementResponse.js';
import { designmouldgrowGeometricFeatures } from './designmouldgrowGeometricFeatures.js';
import { printConsistency } from './printConsistency.js';


// Export individual examples
export { 
  printShrinkage, 
  forceAtBreak, 
  paintLayers,
  paintLayersOriginal,
  paintLayersDOE, 
  userAssemblyTime, 
  simpleLaserCut, 
  doePrintShrinkage,
  printShrinkageDOE,
  forceAtBreakDOE,
  userAssemblyTimeDOE,
  humanCenteredDemo,
  separationOfConcernsDemo,
  airlogicBendRadius,
  airlogicGateTypes,
  circwoodGrainDirection,
  circwoodMaterials,
  circwoodFocalHeight,
  fabhydroPneumaticVsHydraulic,
  electripopPhysicalInflation,
  blowfabIncisionNumber,
  fabhydroResinTypes,
  blowfabInterplateDistance,
  fabhydroMinWallSpacing,
  alineCrossSectionRatios,
  metamaterialsDensityMaterials,
  knitpickingTextureComparison,
  gidMaterialsLighting,
  speerloomWeavingQuality,
  trilateratePlacementResponse,
  designmouldgrowGeometricFeatures,
  printConsistency
};

// Export as a single EXAMPLES object for compatibility with existing code
export const EXAMPLES = {
  test_print_shrinkage: printShrinkage,
  test_force_at_break: forceAtBreak,
  test_paint_layers: paintLayers,
  test_paint_layers_original: paintLayersOriginal,
  test_user_assembly_time: userAssemblyTime,
  test_simple_laser_cut: simpleLaserCut,
  doe_print_shrinkage: doePrintShrinkage,
  doe_print_shrinkage_v2: printShrinkageDOE,
  doe_force_at_break: forceAtBreakDOE,
  doe_paint_layers: paintLayersDOE,
  doe_user_assembly_time: userAssemblyTimeDOE,
  human_centered_demo: humanCenteredDemo,
  separation_of_concerns: separationOfConcernsDemo,
  airlogic_bend_radius: airlogicBendRadius,
  airlogic_gate_types: airlogicGateTypes,
  circwood_grain_direction: circwoodGrainDirection,
  electripop_physical_inflation: electripopPhysicalInflation,
  blowfab_incision_number: blowfabIncisionNumber,
  fabhydro_resin_types: fabhydroResinTypes,
  circwood_materials: circwoodMaterials,
  circwood_focal_height: circwoodFocalHeight,
  aline_cross_section_ratios: alineCrossSectionRatios,
  metamaterials_density_materials: metamaterialsDensityMaterials,
  knitpicking_texture_comparison: knitpickingTextureComparison,
  fabhydro_pneumatic_vs_hydraulic: fabhydroPneumaticVsHydraulic,
  blowfab_interplate_distance: blowfabInterplateDistance,
  fabhydro_min_wall_spacing: fabhydroMinWallSpacing,
  gid_materials_lighting: gidMaterialsLighting,
  speerloom_weaving_quality: speerloomWeavingQuality,
  trilaterate_placement_response: trilateratePlacementResponse,
  designmouldgrow_geometric_features: designmouldgrowGeometricFeatures,
  print_consistency: printConsistency,
};

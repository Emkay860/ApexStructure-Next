import type { ProjectModel, StructuralMember } from "./model";
import { getConcreteMethod } from "./design-basis";

export type ModelFinding = { severity: "error" | "warning" | "info"; title: string; detail: string };

function axisLabel(axes: ProjectModel["xAxes"], id: string) {
  return axes.find((axis) => axis.id === id)?.label;
}

export function validateModel(project: ProjectModel): ModelFinding[] {
  const findings: ModelFinding[] = [];
  if (!project.name.trim()) findings.push({ severity: "error", title: "Project name is missing", detail: "Enter a project name before saving the model." });
  const basis = project.designBasis;
  if (!basis.stateOrTerritory.trim()) findings.push({ severity: "warning", title: "Project state or territory is missing", detail: "Confirm the project location and applicable building-control jurisdiction." });
  if (!basis.approvingAuthority.trim()) findings.push({ severity: "warning", title: "Approving authority is not recorded", detail: "Record the authority responsible for this project's plan approval." });
  if (basis.buildingRegulation === "unconfirmed") findings.push({ severity: "warning", title: "Building regulation is not selected", detail: "Confirm the applicable federal, state, or local regulatory basis for this project." });
  if (basis.regulationAdoption !== "confirmed-by-project-team") findings.push({ severity: "warning", title: "State adoption of the building regulation is unconfirmed", detail: "The National Building Code states that application is subject to state adoption. Confirm applicable state and local requirements with the project team." });
  else if (!basis.regulationConfirmedBy.trim() || !basis.regulationConfirmationNote.trim()) findings.push({ severity: "warning", title: "Adoption confirmation needs a reviewer and source note", detail: "Record who confirmed the state adoption and the authority reference or decision note used." });
  if (basis.concreteMethodId === "unselected") findings.push({ severity: "warning", title: "Concrete design method is not selected", detail: "Record the exact concrete standard and edition accepted for this project." });
  const method = getConcreteMethod(basis.concreteMethodId);
  if (method.verification !== "unverified" && !basis.reviewerName.trim()) findings.push({ severity: "warning", title: "Design-basis review is not recorded", detail: "Enter the engineer who confirmed the selected standard, edition, loading basis, and authority requirements." });
  if (!basis.loadingStandard.trim()) findings.push({ severity: "warning", title: "Loading standard is not recorded", detail: "Confirm the applicable imposed, wind, and other action standards and editions." });
  if (!basis.concreteProductStandard.trim()) findings.push({ severity: "warning", title: "Concrete material specification is not recorded", detail: "Record the applicable concrete material specification, strength classes, and project sources." });
  if (!basis.reinforcementProductStandard.trim()) findings.push({ severity: "warning", title: "Reinforcement product standard is not recorded", detail: "Record the accepted reinforcement product specification and grade basis." });
  if (!basis.geotechnicalStandard.trim()) findings.push({ severity: "warning", title: "Geotechnical basis is not recorded", detail: "Record the site investigation and foundation design basis before foundation calculations are available." });
  if (!project.location.trim()) findings.push({ severity: "warning", title: "Project location is missing", detail: "Location and approving authority have not been recorded." });
  if (project.xAxes.length < 2 || project.yAxes.length < 2) findings.push({ severity: "error", title: "Model needs at least two axes in each direction", detail: "Add grid axes before defining structural members." });
  if (project.members.length === 0) findings.push({ severity: "info", title: "No structural members yet", detail: "Add columns and beams to begin the physical model." });

  const ids = new Set<string>();
  project.members.forEach((member: StructuralMember, index) => {
    if (ids.has(member.id)) findings.push({ severity: "error", title: `Duplicate member ID at row ${index + 1}`, detail: "Member identifiers must be unique." });
    ids.add(member.id);
    const xStart = axisLabel(project.xAxes, member.startX);
    const yStart = axisLabel(project.yAxes, member.startY);
    const xEnd = axisLabel(project.xAxes, member.endX);
    const yEnd = axisLabel(project.yAxes, member.endY);
    if (!xStart || !yStart || !xEnd || !yEnd) findings.push({ severity: "error", title: `Member ${index + 1} references a missing grid axis`, detail: "Reconnect the member to valid grid axes." });
    else if (member.kind !== "column" && member.startX === member.endX && member.startY === member.endY) findings.push({ severity: "error", title: `Member ${index + 1} has zero length`, detail: "Select two different grid intersections." });
    if (!project.levels.some((level) => level.id === member.levelId)) findings.push({ severity: "error", title: `Member ${index + 1} references a missing level`, detail: "Assign the member to an existing storey." });
  });

  findings.push({ severity: "info", title: "Geometry checks only", detail: "No standard profile or calculation engine is implemented in this build. A selected standard records project intent; it does not establish code compliance." });
  return findings;
}

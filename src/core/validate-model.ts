import type { ProjectModel, StructuralMember } from "./model";

export type ModelFinding = { severity: "error" | "warning" | "info"; title: string; detail: string };

function axisLabel(axes: ProjectModel["xAxes"], id: string) {
  return axes.find((axis) => axis.id === id)?.label;
}

export function validateModel(project: ProjectModel): ModelFinding[] {
  const findings: ModelFinding[] = [];
  if (!project.name.trim()) findings.push({ severity: "error", title: "Project name is missing", detail: "Enter a project name before saving the model." });
  if (project.codeProfile === "Not selected") findings.push({ severity: "warning", title: "Design basis is not selected", detail: "Choose and confirm the applicable standards and authority before engineering calculations are enabled." });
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

  if (!findings.some((finding) => finding.severity === "error")) findings.push({ severity: "info", title: "Geometry checks only", detail: "These checks validate basic model references. Structural analysis and member design are not implemented in this build." });
  return findings;
}

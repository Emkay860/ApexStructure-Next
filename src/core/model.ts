import { createUnconfirmedNigeriaBasis, migrateLegacyCodeProfile, type DesignBasisRecord } from "./design-basis";

export type MemberKind = "column" | "beam" | "slab";

export interface GridAxis {
  id: string;
  label: string;
  coordinate: number;
}

export interface StructuralMember {
  id: string;
  kind: MemberKind;
  levelId: string;
  startX: string;
  startY: string;
  endX: string;
  endY: string;
  section?: string;
}

export interface ProjectModel {
  schemaVersion: 2;
  id: string;
  name: string;
  location: string;
  client: string;
  designBasis: DesignBasisRecord;
  levels: { id: string; name: string; elevation: number; height: number }[];
  xAxes: GridAxis[];
  yAxes: GridAxis[];
  members: StructuralMember[];
  updatedAt: string;
}

export const STORAGE_KEY = "apexstructure-next-draft-v2";
const LEGACY_STORAGE_KEY = "apexstructure-next-draft-v1";
export const MAX_STOREYS = 5;

export function createBlankProject(): ProjectModel {
  return {
    schemaVersion: 2,
    id: crypto.randomUUID(),
    name: "Untitled concrete frame",
    location: "",
    client: "",
    designBasis: createUnconfirmedNigeriaBasis(),
    levels: [{ id: "ground", name: "Ground floor", elevation: 0, height: 3.3 }],
    xAxes: [
      { id: "x-a", label: "A", coordinate: 0 },
      { id: "x-b", label: "B", coordinate: 4 },
      { id: "x-c", label: "C", coordinate: 8 },
    ],
    yAxes: [
      { id: "y-1", label: "1", coordinate: 0 },
      { id: "y-2", label: "2", coordinate: 4 },
      { id: "y-3", label: "3", coordinate: 8 },
    ],
    members: [],
    updatedAt: new Date().toISOString(),
  };
}

export function createTrainingFrame(): ProjectModel {
  const project = createBlankProject();
  project.name = "Training frame · 5 storeys · 3 × 3 bay";
  project.location = "Sample location, Nigeria";
  const floorMembers: StructuralMember[] = [
    ...project.xAxes.flatMap((x) => project.yAxes.map((y) => ({
      id: crypto.randomUUID(), kind: "column" as const, levelId: "ground",
      startX: x.id, startY: y.id, endX: x.id, endY: y.id, section: "225 × 225 mm (sample)",
    }))),
    ...project.yAxes.flatMap((y) => project.xAxes.slice(0, -1).map((x, i) => ({
      id: crypto.randomUUID(), kind: "beam" as const, levelId: "ground",
      startX: x.id, startY: y.id, endX: project.xAxes[i + 1].id, endY: y.id, section: "225 × 450 mm (sample)",
    }))),
    ...project.xAxes.flatMap((x) => project.yAxes.slice(0, -1).map((y, i) => ({
      id: crypto.randomUUID(), kind: "beam" as const, levelId: "ground",
      startX: x.id, startY: y.id, endX: x.id, endY: project.yAxes[i + 1].id, section: "225 × 450 mm (sample)",
    }))),
  ];
  project.levels = [
    { id: "ground", name: "Ground floor", elevation: 0, height: 3.3 },
    { id: "first", name: "First floor", elevation: 3.3, height: 3.3 },
    { id: "second", name: "Second floor", elevation: 6.6, height: 3.3 },
    { id: "third", name: "Third floor", elevation: 9.9, height: 3.3 },
    { id: "fourth", name: "Fourth floor", elevation: 13.2, height: 3.3 },
  ];
  project.members = project.levels.flatMap((level) => floorMembers.map((member) => ({
    ...member,
    id: crypto.randomUUID(),
    levelId: level.id,
  })));
  return project;
}

export function loadProject(): ProjectModel {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const candidate = JSON.parse(stored) as ProjectModel;
      if (candidate.schemaVersion === 2 && candidate.designBasis && Array.isArray(candidate.members) && Array.isArray(candidate.levels)) return candidate;
    }
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const oldProject = JSON.parse(legacy) as ProjectModel & { codeProfile?: string };
      if (Array.isArray(oldProject.members) && Array.isArray(oldProject.levels)) {
        const migrated: ProjectModel = {
          ...oldProject,
          schemaVersion: 2,
          designBasis: migrateLegacyCodeProfile(oldProject.codeProfile),
          updatedAt: new Date().toISOString(),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    }
  } catch {
    // A corrupt browser draft should not prevent starting a new project.
  }
  return createTrainingFrame();
}

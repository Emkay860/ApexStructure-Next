export const CONCRETE_DESIGN_METHODS = [
  {
    id: "unselected",
    label: "Not selected",
    reference: "No concrete design method has been recorded.",
    verification: "unverified",
  },
  {
    id: "bs-8110-1-1997",
    label: "BS 8110-1:1997",
    reference: "Legacy British concrete design standard; BSI lists this edition as withdrawn in 2010.",
    verification: "requires-project-acceptance",
  },
  {
    id: "ncp-1-1973",
    label: "NCP 1:1973",
    reference: "SON catalogue listing: The structural use of concrete in building; current applicability and authorized text must be confirmed.",
    verification: "requires-project-acceptance",
  },
  {
    id: "project-defined",
    label: "Other / project-defined",
    reference: "Record the exact document, edition, amendments, and approval basis with the project engineer.",
    verification: "requires-project-acceptance",
  },
] as const;

export type ConcreteDesignMethodId = (typeof CONCRETE_DESIGN_METHODS)[number]["id"];
export type AdoptionConfirmation = "unconfirmed" | "confirmed-by-project-team";

export interface DesignBasisRecord {
  schemaVersion: 1;
  jurisdiction: "NG" | "other";
  stateOrTerritory: string;
  approvingAuthority: string;
  buildingRegulation: "nigeria-national-building-code-2006" | "other" | "unconfirmed";
  regulationAdoption: AdoptionConfirmation;
  regulationConfirmedBy: string;
  regulationConfirmationNote: string;
  concreteMethodId: ConcreteDesignMethodId;
  concreteMethodEditionOrAmendments: string;
  loadingStandard: string;
  concreteProductStandard: string;
  reinforcementProductStandard: string;
  geotechnicalStandard: string;
  reviewerName: string;
  reviewedOn: string;
  revision: number;
}

export function createUnconfirmedNigeriaBasis(): DesignBasisRecord {
  return {
    schemaVersion: 1,
    jurisdiction: "NG",
    stateOrTerritory: "",
    approvingAuthority: "",
    buildingRegulation: "nigeria-national-building-code-2006",
    regulationAdoption: "unconfirmed",
    regulationConfirmedBy: "",
    regulationConfirmationNote: "",
    concreteMethodId: "unselected",
    concreteMethodEditionOrAmendments: "",
    loadingStandard: "",
    concreteProductStandard: "",
    reinforcementProductStandard: "",
    geotechnicalStandard: "",
    reviewerName: "",
    reviewedOn: "",
    revision: 1,
  };
}

export function migrateLegacyCodeProfile(profile?: string): DesignBasisRecord {
  const basis = createUnconfirmedNigeriaBasis();
  if (!profile || profile === "Not selected") return basis;
  if (profile.toLowerCase().includes("bs 8110")) {
    basis.concreteMethodId = "bs-8110-1-1997";
    basis.concreteMethodEditionOrAmendments = "1997";
  } else if (profile.toLowerCase().includes("ncp 1")) {
    basis.concreteMethodId = "ncp-1-1973";
    basis.concreteMethodEditionOrAmendments = "1973";
  } else {
    basis.concreteMethodId = "project-defined";
    basis.concreteMethodEditionOrAmendments = profile;
  }
  return basis;
}

export function getConcreteMethod(methodId: string) {
  return CONCRETE_DESIGN_METHODS.find((method) => method.id === methodId) ?? CONCRETE_DESIGN_METHODS[0];
}

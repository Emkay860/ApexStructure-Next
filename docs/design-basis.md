# Initial Nigerian design-basis record

This document defines what the project setup currently records. It is **not** a statement that any profile is implemented, approved, or suitable for design use.

## What V1 currently does

The preceding ApexStructure-CAD code labels formulas in `src/utils/engineering.ts` as BS 8110-1:1997 and combines those formulas with default assumptions described in comments as Nigerian practice (for example, sandcrete wall unit weights, reinforcement grades, and default material settings). The project model does not have distinct, versioned design-code profiles for BS and Nigerian standards. Its method logic is therefore not equivalent to two verified design engines or to a reviewed Nigerian code implementation.

This project keeps those concepts separate:

1. **Regulatory basis:** which building regulation and state/local authority apply to the project.
2. **Concrete design method:** exact concrete standard, part, edition, amendments, and project acceptance.
3. **Actions/loading basis:** exact standards, editions, and parameters for permanent, imposed, wind, seismic, and other actions as required.
4. **Materials/product basis:** exact concrete and reinforcement specifications, grades, and evidence of supply conformity.
5. **Geotechnical basis:** site investigation provenance, soil/water parameters, and applicable foundation requirements.

## Initial records in the UI

- **Nigeria National Building Code, 2006:** recorded as a possible regulatory reference. The code itself says its provisions apply subject to adoption by states. The user must record the state/territory and approving authority and confirm adoption/applicability for that project.
- **BS 8110-1:1997:** selectable only as a declared concrete-method reference. BSI identifies this edition as withdrawn on 16 April 2010. Its use requires project-specific agreement and authority confirmation; selection in ApexStructure does not make it current or compliant.
- **NCP 1:1973:** listed in SON's online civil/building catalogue as “The structural use of concrete in building.” Its current edition, text, relationship to other Nigerian provisions, applicability, and acceptance for a project must be verified from authoritative sources.
- **Other/project-defined:** records a reference pending entry of its exact document and edition. This is not an implemented method.

## Release restrictions

- Selecting a reference only records project intent; every calculation workflow remains disabled.
- No default materials, load factors, reinforcement grades, wind data, or geotechnical values should be described as “Nigerian standard” until their source and applicability are verified.
- The standards must be reviewed by a Nigerian structural engineer for an identified project type and by the relevant approving authority where required.
- Each supported profile will need a separate method specification, licensed/authoritative source text, independent benchmark cases, regression checks, and a reviewer record before its calculations are enabled.
- Every future analysis and drawing must carry the exact project basis revision used to generate it.

## Authoritative references

- Federal Ministry of Housing and Urban Development, [National Building Code of Nigeria](https://fmhud.gov.ng/themes/front_end_themes_01/images/download/25080529456.pdf), including clause 1.2.3 on state adoption.
- BSI, [BS 8110-1:1997 product record](https://knowledge.bsigroup.com/products/structural-use-of-concrete-code-of-practice-for-design-and-construction), status and withdrawal date.
- Standards Organisation of Nigeria, [civil/building standards catalogue](https://www.library.son.gov.ng/index.php?g=civil&s=2&t=groups-opac), including the NCP 1:1973 catalogue entry.
- COREN, [Regulations for Structural Engineering Practice in Nigeria](https://coren.gov.ng/download/regulations-for-structural-engineering-practice-in-nigeria/).

Sources checked 10 December 2026. Confirm current requirements with the relevant project authority before design work.

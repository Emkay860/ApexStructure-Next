import { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, Boxes, Check, ChevronDown, CircleHelp, ClipboardCheck, Columns3, FileText, Grid2X2, HardHat, Layers3, Moon, Plus, Save, Settings2, Sun, Trash2, Upload, Waypoints } from "lucide-react";
import { createBlankProject, loadProject, MAX_STOREYS, STORAGE_KEY, type ProjectModel, type StructuralMember } from "./core/model";
import { validateModel } from "./core/validate-model";
import { CONCRETE_DESIGN_METHODS } from "./core/design-basis";

type Section = "model" | "analysis" | "design" | "drawings";
type Placement = "select" | "column" | "beam";
type GridPoint = { x: string; y: string };

const NAV: { id: Section; label: string; icon: typeof Grid2X2; status: string }[] = [
  { id: "model", label: "Model", icon: Grid2X2, status: "Active" },
  { id: "analysis", label: "Analysis", icon: Activity, status: "In development" },
  { id: "design", label: "Design checks", icon: ClipboardCheck, status: "In development" },
  { id: "drawings", label: "Drawings", icon: FileText, status: "In development" },
];

function newId() { return crypto.randomUUID(); }

export default function App() {
  const [project, setProject] = useState<ProjectModel>(loadProject);
  const [section, setSection] = useState<Section>("model");
  const [placement, setPlacement] = useState<Placement>("select");
  const [pendingBeam, setPendingBeam] = useState<GridPoint | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [mode, setMode] = useState<"beginner" | "expert">("beginner");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeLevelId, setActiveLevelId] = useState("ground");
  const [saveState, setSaveState] = useState("Saved on this device");
  const findings = useMemo(() => validateModel(project), [project]);
  const activeLevel = project.levels.find((level) => level.id === activeLevelId) ?? project.levels[0];
  const activeMembers = project.members.filter((member) => member.levelId === activeLevel?.id);
  const selectedMember = project.members.find((member) => member.id === selectedMemberId) ?? null;

  useEffect(() => {
    if (project.levels.length > 0 && !project.levels.some((level) => level.id === activeLevelId)) setActiveLevelId(project.levels[0].id);
  }, [project.levels, activeLevelId]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    setSaveState("Saving…");
    const timer = window.setTimeout(() => {
      try {
        const next = { ...project, updatedAt: new Date().toISOString() };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setSaveState("Saved on this device");
      } catch {
        setSaveState("Could not save local draft");
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [project]);

  function updateProject(patch: Partial<ProjectModel>) {
    setProject((current) => ({ ...current, ...patch, updatedAt: new Date().toISOString() }));
  }

  function updateDesignBasis(patch: Partial<ProjectModel["designBasis"]>) {
    setProject((current) => ({
      ...current,
      designBasis: { ...current.designBasis, ...patch, revision: current.designBasis.revision + 1 },
      updatedAt: new Date().toISOString(),
    }));
  }

  function createProject() {
    setProject(createBlankProject());
    setActiveLevelId("ground");
    setSelectedMemberId(null);
    setPendingBeam(null);
    setPlacement("select");
    setSection("model");
  }

  function addStorey(copyCurrentLayout = false) {
    if (project.levels.length >= MAX_STOREYS) return;
    const lastLevel = project.levels[project.levels.length - 1];
    const index = project.levels.length;
    const newLevel = {
      id: newId(),
      name: index === 1 ? "First floor" : index === 2 ? "Second floor" : index === 3 ? "Third floor" : "Fourth floor",
      elevation: (lastLevel?.elevation ?? 0) + (lastLevel?.height ?? 3.3),
      height: lastLevel?.height ?? 3.3,
    };
    const copiedMembers = copyCurrentLayout && activeLevel
      ? activeMembers.map((member) => ({ ...member, id: newId(), levelId: newLevel.id }))
      : [];
    updateProject({ levels: [...project.levels, newLevel], members: [...project.members, ...copiedMembers] });
    setActiveLevelId(newLevel.id);
    setSelectedMemberId(null);
    setPendingBeam(null);
    setPlacement("select");
  }

  function placeAt(point: GridPoint) {
    if (placement === "column") {
      const existing = project.members.some((member) => member.kind === "column" && member.startX === point.x && member.startY === point.y && member.levelId === activeLevel?.id);
      if (existing) return;
      const member: StructuralMember = { id: newId(), kind: "column", levelId: activeLevel?.id ?? "ground", startX: point.x, startY: point.y, endX: point.x, endY: point.y, section: "300 × 300 mm · concept" };
      updateProject({ members: [...project.members, member] });
      setSelectedMemberId(member.id);
      setPlacement("select");
      return;
    }
    if (placement === "beam") {
      if (!pendingBeam) { setPendingBeam(point); return; }
      if (pendingBeam.x === point.x && pendingBeam.y === point.y) return;
      const horizontal = pendingBeam.y === point.y;
      const vertical = pendingBeam.x === point.x;
      if (!horizontal && !vertical) { setPendingBeam(point); return; }
      const member: StructuralMember = { id: newId(), kind: "beam", levelId: activeLevel?.id ?? "ground", startX: pendingBeam.x, startY: pendingBeam.y, endX: point.x, endY: point.y, section: "300 × 450 mm · concept" };
      updateProject({ members: [...project.members, member] });
      setSelectedMemberId(member.id);
      setPendingBeam(null);
      setPlacement("select");
    }
  }

  const sortedX = [...project.xAxes].sort((a, b) => a.coordinate - b.coordinate);
  const sortedY = [...project.yAxes].sort((a, b) => a.coordinate - b.coordinate);
  const xMax = Math.max(...sortedX.map((axis) => axis.coordinate), 1);
  const yMax = Math.max(...sortedY.map((axis) => axis.coordinate), 1);
  const pointXY = (xId: string, yId: string) => {
    const x = sortedX.find((axis) => axis.id === xId)?.coordinate ?? 0;
    const y = sortedY.find((axis) => axis.id === yId)?.coordinate ?? 0;
    return { x: 100 + x / xMax * 500, y: 420 - y / yMax * 360 };
  };
  const pointLabel = (xId: string, yId: string) => `${sortedX.find((axis) => axis.id === xId)?.label ?? "?"}${sortedY.find((axis) => axis.id === yId)?.label ?? "?"}`;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><Waypoints size={20} /></div><div><strong>ApexStructure</strong><span>ENGINEERING WORKBENCH <i>PREVIEW</i></span></div></div>
        <div className="project-crumb"><span className="crumb-label">PROJECT</span><strong>{project.name}</strong><ChevronDown size={15} /></div>
        <div className="top-actions"><span className="save-state"><span className="status-dot" />{saveState}</span><button className="icon-button" aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"} onClick={() => setTheme(theme === "light" ? "dark" : "light")}>{theme === "light" ? <Moon size={17} /> : <Sun size={17} />}</button><button className="avatar" title="Local draft workspace">MK</button></div>
      </header>

      <div className="main-layout">
        <aside className="sidebar">
          <div className="workspace-label">WORKSPACE</div>
          <nav aria-label="Project workflow">
            {NAV.map(({ id, label, icon: Icon, status }) => <button key={id} className={`nav-item ${section === id ? "active" : ""}`} onClick={() => setSection(id)}><Icon size={17} /><span>{label}</span>{id !== "model" && <span className="nav-lock" title={status}>Soon</span>}</button>)}
          </nav>
          <div className="sidebar-divider" />
          <div className="workspace-label">PROJECT TOOLS</div>
          <button className="nav-item" onClick={createProject}><Plus size={17} /><span>New project</span></button>
          <button className="nav-item disabled" title="DXF import is not enabled in this preview"><Upload size={17} /><span>Import drawing</span><span className="nav-lock">Soon</span></button>
          <div className="sidebar-spacer" />
          <div className="sidebar-help"><div className="help-icon"><CircleHelp size={17} /></div><strong>Building this with engineers</strong><p>Calculation methods and drawing outputs are gated on independent verification.</p><a href="https://github.com/Emkay860/ApexStructure-Next/issues" target="_blank" rel="noreferrer">View project issues ↗</a></div>
          <button className="nav-item settings-link" onClick={() => setSection("model")}><Settings2 size={17} /><span>Workspace settings</span></button>
        </aside>

        <main className="content">
          <div className="page-heading"><div><div className="eyebrow">{section === "model" ? "PROJECT SETUP · PHYSICAL MODEL" : "ENGINEERING WORKFLOW"}</div><h1>{section === "model" ? "Build your structural model" : NAV.find((item) => item.id === section)?.label}</h1><p>{section === "model" ? "Set the project basis, define grids and place structural elements." : "This workflow will open when its calculation and verification requirements are met."}</p></div><div className="mode-switch" aria-label="Workspace guidance mode"><button className={mode === "beginner" ? "selected" : ""} onClick={() => setMode("beginner")}><HardHat size={15} /> Guided</button><button className={mode === "expert" ? "selected" : ""} onClick={() => setMode("expert")}><Boxes size={15} /> Expert</button></div></div>

          <div className="safety-banner"><div className="safety-icon"><AlertTriangle size={17} /></div><div><strong>Model authoring preview — no structural calculations are available</strong><p>Geometry checks below do not establish structural capacity. Do not use this preview for design decisions or construction documents.</p></div><span className="preview-pill">NOT FOR CONSTRUCTION</span></div>

          {section !== "model" ? <section className="coming-card"><div className="coming-icon"><Activity size={22} /></div><span className="eyebrow">VERIFICATION GATE</span><h2>{NAV.find((item) => item.id === section)?.label} is not enabled yet</h2><p>The roadmap requires verified analysis methods, calculation provenance, and model-to-output consistency before this workflow is presented as available.</p><button className="primary-button" onClick={() => setSection("model")}>Return to model</button></section> : <>
            {mode === "beginner" && <div className="guided-tip"><div className="step-number">01</div><div><strong>Start with the project basis</strong><p>Name the job and record its location. Choose a design standard only after confirming it with your project engineer and approving authority.</p></div><span className="tip-step">STEP 1 OF 4</span></div>}

            <section className="setup-card card">
              <div className="section-head"><div><span className="section-kicker">01 / PROJECT BASIS</span><h2>Project information</h2></div><span className="draft-tag"><Save size={13} /> Local draft</span></div>
              <div className="form-grid">
                <label className="field wide"><span>Project name</span><input value={project.name} onChange={(event) => updateProject({ name: event.target.value })} placeholder="e.g. Proposed two-storey residence" /></label>
                <label className="field"><span>Location <em>Required for design basis</em></span><input value={project.location} onChange={(event) => updateProject({ location: event.target.value })} placeholder="City, state, Nigeria" /></label>
                <label className="field"><span>Client <em>Optional</em></span><input value={project.client} onChange={(event) => updateProject({ client: event.target.value })} placeholder="Client or organisation" /></label>
              </div>
              <div className="basis-divider" />
              <div className="basis-heading"><div><span className="section-kicker">DESIGN BASIS RECORD</span><h3>Standards and authority</h3></div><span className="draft-tag">Revision {project.designBasis.revision} · unverified</span></div>
              <div className="form-grid">
                <label className="field"><span>Country / jurisdiction</span><select value={project.designBasis.jurisdiction} onChange={(event) => updateDesignBasis({ jurisdiction: event.target.value as "NG" | "other" })}><option value="NG">Nigeria</option><option value="other">Other jurisdiction</option></select></label>
                <label className="field"><span>State or territory <em>Required</em></span><input value={project.designBasis.stateOrTerritory} onChange={(event) => updateDesignBasis({ stateOrTerritory: event.target.value })} placeholder="e.g. Lagos State" /></label>
                <label className="field wide"><span>Approving authority <em>Confirm for project location</em></span><input value={project.designBasis.approvingAuthority} onChange={(event) => updateDesignBasis({ approvingAuthority: event.target.value })} placeholder="State / local building control authority" /></label>
                <label className="field"><span>Building regulation record</span><select value={project.designBasis.buildingRegulation} onChange={(event) => updateDesignBasis({ buildingRegulation: event.target.value as ProjectModel["designBasis"]["buildingRegulation"] })}><option value="nigeria-national-building-code-2006">Nigeria National Building Code · 2006</option><option value="other">Other / state-specific regulation</option><option value="unconfirmed">Not confirmed</option></select></label>
                <label className="field"><span>State adoption confirmation</span><select value={project.designBasis.regulationAdoption} onChange={(event) => updateDesignBasis({ regulationAdoption: event.target.value as ProjectModel["designBasis"]["regulationAdoption"] })}><option value="unconfirmed">Unconfirmed</option><option value="confirmed-by-project-team">Confirmed by project team</option></select></label>
                {project.designBasis.regulationAdoption === "confirmed-by-project-team" && <><label className="field"><span>Confirmed by</span><input value={project.designBasis.regulationConfirmedBy} onChange={(event) => updateDesignBasis({ regulationConfirmedBy: event.target.value })} placeholder="Project team reviewer" /></label><label className="field"><span>Confirmation source / note</span><input value={project.designBasis.regulationConfirmationNote} onChange={(event) => updateDesignBasis({ regulationConfirmationNote: event.target.value })} placeholder="Authority reference, correspondence, or decision note" /></label></>}
                <label className="field"><span>Concrete design method</span><select value={project.designBasis.concreteMethodId} onChange={(event) => { const method = CONCRETE_DESIGN_METHODS.find((item) => item.id === event.target.value); updateDesignBasis({ concreteMethodId: event.target.value as ProjectModel["designBasis"]["concreteMethodId"], concreteMethodEditionOrAmendments: method?.id === "bs-8110-1-1997" ? "1997" : method?.id === "ncp-1-1973" ? "1973" : "" }); }} aria-describedby="concrete-method-note">{CONCRETE_DESIGN_METHODS.map((method) => <option value={method.id} key={method.id}>{method.label}</option>)}</select><small id="concrete-method-note">Records project intent. None of these calculation profiles is implemented or validated in this preview.</small></label>
                <label className="field"><span>Edition / amendments</span><input value={project.designBasis.concreteMethodEditionOrAmendments} onChange={(event) => updateDesignBasis({ concreteMethodEditionOrAmendments: event.target.value })} placeholder="Enter exact edition and amendments" /></label>
                {project.designBasis.concreteMethodId !== "unselected" && <div className="basis-caution field wide"><AlertTriangle size={15} /><p>{CONCRETE_DESIGN_METHODS.find((method) => method.id === project.designBasis.concreteMethodId)?.reference} This selection is not a compliance claim. Confirm accepted use with the project engineer and approving authority.</p></div>}
                <label className="field"><span>Loading standard and edition</span><input value={project.designBasis.loadingStandard} onChange={(event) => updateDesignBasis({ loadingStandard: event.target.value })} placeholder="Dead, imposed, wind and other actions" /></label>
                <label className="field"><span>Concrete material specification</span><input value={project.designBasis.concreteProductStandard} onChange={(event) => updateDesignBasis({ concreteProductStandard: event.target.value })} placeholder="Concrete specification and strength classes" /></label>
                <label className="field"><span>Reinforcement product standard</span><input value={project.designBasis.reinforcementProductStandard} onChange={(event) => updateDesignBasis({ reinforcementProductStandard: event.target.value })} placeholder="Exact product specification / grade" /></label>
                <label className="field wide"><span>Geotechnical / foundation basis</span><input value={project.designBasis.geotechnicalStandard} onChange={(event) => updateDesignBasis({ geotechnicalStandard: event.target.value })} placeholder="Site investigation report and applicable foundation standard" /></label>
                <label className="field"><span>Design-basis reviewer</span><input value={project.designBasis.reviewerName} onChange={(event) => updateDesignBasis({ reviewerName: event.target.value })} placeholder="Engineer who confirmed the basis" /></label>
                <label className="field"><span>Review date</span><input type="date" value={project.designBasis.reviewedOn} onChange={(event) => updateDesignBasis({ reviewedOn: event.target.value })} /></label>
              </div>
            </section>

            <div className="model-row">
              <section className="model-card card">
                <div className="section-head model-head"><div><span className="section-kicker">02 / PHYSICAL MODEL</span><h2>Grid and members <span className="count-chip">{activeMembers.length} elements</span></h2></div><div className="level-select"><Layers3 size={15} /><select aria-label="Active storey" value={activeLevel?.id ?? ""} onChange={(event) => { setActiveLevelId(event.target.value); setSelectedMemberId(null); setPendingBeam(null); setPlacement("select"); }}>{project.levels.map((level) => <option key={level.id} value={level.id}>{level.name} · {level.elevation.toFixed(2)} m</option>)}</select><span className="count-chip">{project.levels.length}/{MAX_STOREYS}</span></div></div>
                <div className="model-toolbar"><div className="tool-group"><button className={`tool-button ${placement === "select" ? "tool-active" : ""}`} onClick={() => { setPlacement("select"); setPendingBeam(null); }}>Select</button><button className={`tool-button ${placement === "column" ? "tool-active" : ""}`} onClick={() => { setPlacement("column"); setPendingBeam(null); }}>+ Column</button><button className={`tool-button ${placement === "beam" ? "tool-active" : ""}`} onClick={() => { setPlacement("beam"); setPendingBeam(null); }}>+ Beam</button><button className="tool-button" disabled={project.levels.length >= MAX_STOREYS} onClick={() => addStorey(false)}>+ Storey</button><button className="tool-button" disabled={project.levels.length >= MAX_STOREYS || activeMembers.length === 0} title="Add the next storey and copy this storey's columns and beams" onClick={() => addStorey(true)}>Copy to next</button></div><span className="canvas-hint">{placement === "column" ? "Choose a grid intersection" : placement === "beam" ? pendingBeam ? "Choose the second point on this line" : "Choose a start point" : `Editing ${activeLevel?.name ?? "storey"} · ${placement === "select" ? "select or add members" : ""}`}</span></div>
                <div className="canvas-wrap"><svg viewBox="0 0 700 500" role="img" aria-label="Structural grid and member model">
                  <defs><pattern id="minorGrid" width="25" height="25" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="var(--canvas-dot)" /></pattern></defs><rect x="0" y="0" width="700" height="500" fill="url(#minorGrid)" />
                  {sortedX.map((axis) => { const x = pointXY(axis.id, sortedY[0]?.id ?? "").x; return <g key={axis.id}><line x1={x} y1="60" x2={x} y2="440" className="axis-line" /><text x={x} y="38" textAnchor="middle" className="axis-label">{axis.label}</text><text x={x} y="465" textAnchor="middle" className="axis-distance">{axis.coordinate.toFixed(2)} m</text></g>; })}
                  {sortedY.map((axis) => { const y = pointXY(sortedX[0]?.id ?? "", axis.id).y; return <g key={axis.id}><line x1="78" y1={y} x2="622" y2={y} className="axis-line" /><text x="55" y={y + 4} textAnchor="middle" className="axis-label">{axis.label}</text><text x="652" y={y + 4} textAnchor="middle" className="axis-distance">{axis.coordinate.toFixed(2)} m</text></g>; })}
                  {activeMembers.filter((member) => member.kind === "beam").map((member) => { const p1 = pointXY(member.startX, member.startY); const p2 = pointXY(member.endX, member.endY); return <line key={member.id} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} className={`member-beam ${selectedMemberId === member.id ? "selected-member" : ""}`} onClick={() => placement === "select" && setSelectedMemberId(member.id)} />; })}
                  {activeMembers.filter((member) => member.kind === "column").map((member) => { const p = pointXY(member.startX, member.startY); return <g key={member.id} className="member-column" onClick={() => placement === "select" && setSelectedMemberId(member.id)}><rect x={p.x - 8} y={p.y - 8} width="16" height="16" rx="3" className={selectedMemberId === member.id ? "selected-member" : ""} /><title>{`Column ${pointLabel(member.startX, member.startY)}`}</title></g>; })}
                  {sortedX.flatMap((x) => sortedY.map((y) => { const p = pointXY(x.id, y.id); const isPending = pendingBeam?.x === x.id && pendingBeam?.y === y.id; return <g key={`${x.id}-${y.id}`} role="button" tabIndex={0} aria-label={`Grid intersection ${x.label}${y.label}`} onClick={() => placeAt({ x: x.id, y: y.id })} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); placeAt({ x: x.id, y: y.id }); } }} className={`grid-node ${placement !== "select" ? "node-clickable" : ""}`}><circle cx={p.x} cy={p.y} r={isPending ? 12 : 6} className={isPending ? "node-pending" : "node-hit"} /><circle cx={p.x} cy={p.y} r="18" className="node-focus-ring" /></g>; }))}
                </svg></div>
                <div className="canvas-footer"><span><i className="legend-column" /> Column</span><span><i className="legend-beam" /> Beam</span><span className="dimension-note"><Waypoints size={13} /> Grid dimensions shown in metres</span><button onClick={createProject} className="text-button">Clear model</button></div>
              </section>

              <aside className="inspector card"><div className="section-head"><div><span className="section-kicker">MODEL REVIEW</span><h2>{selectedMember ? "Element properties" : "Model status"}</h2></div></div>
                {selectedMember ? <><div className="element-title"><div className={`element-icon ${selectedMember.kind}`}><Columns3 size={17} /></div><div><strong>{selectedMember.kind === "column" ? "Column" : "Beam"} {pointLabel(selectedMember.startX, selectedMember.startY)}</strong><span>{selectedMember.kind === "beam" ? `${pointLabel(selectedMember.startX, selectedMember.startY)} → ${pointLabel(selectedMember.endX, selectedMember.endY)}` : project.levels.find((level) => level.id === selectedMember.levelId)?.name}</span></div></div><label className="field"><span>Section label</span><input value={selectedMember.section ?? ""} onChange={(event) => updateProject({ members: project.members.map((member) => member.id === selectedMember.id ? { ...member, section: event.target.value } : member) })} /></label><div className="notice-box"><AlertTriangle size={15} /><p>Concept label only. This value has not been checked for structural adequacy.</p></div><button className="danger-button" onClick={() => { updateProject({ members: project.members.filter((member) => member.id !== selectedMember.id) }); setSelectedMemberId(null); }}><Trash2 size={15} /> Remove element</button></> : <>
                  <div className="status-summary"><div className="status-symbol"><Grid2X2 size={19} /></div><div><strong>Geometry review</strong><span>{project.members.length} structural elements</span></div></div><div className="finding-list">{findings.map((finding, index) => <div className={`finding ${finding.severity}`} key={`${finding.title}-${index}`}><span className="finding-bullet">{finding.severity === "info" ? <Check size={13} /> : <AlertTriangle size={13} />}</span><div><strong>{finding.title}</strong><p>{finding.detail}</p></div></div>)}</div><button className="primary-button full-button" onClick={() => setSection("analysis")} disabled><Activity size={15} /> Run analysis <span>Unavailable</span></button><small className="offline-note"><Save size={12} /> Draft is stored only in this browser.</small>
                </>}
              </aside>
            </div>

            <section className="member-table card"><div className="section-head"><div><span className="section-kicker">MODEL INVENTORY · {activeLevel?.name.toUpperCase()}</span><h2>Structural elements</h2></div><span className="count-chip">{activeMembers.length}</span></div>{activeMembers.length === 0 ? <div className="empty-state"><div className="empty-icon"><Grid2X2 size={20} /></div><strong>This storey has no members yet</strong><span>Choose “+ Column” or “+ Beam”, then place members on grid intersections.</span></div> : <div className="table-scroll"><table><thead><tr><th>Element</th><th>Grid / span</th><th>Level</th><th>Section label</th><th /></tr></thead><tbody>{activeMembers.map((member) => <tr key={member.id} className={selectedMemberId === member.id ? "row-selected" : ""} onClick={() => setSelectedMemberId(member.id)}><td><span className={`table-kind ${member.kind}`} /><strong>{member.kind === "column" ? "Column" : "Beam"} {member.id.slice(0, 6).toUpperCase()}</strong></td><td className="mono">{member.kind === "column" ? pointLabel(member.startX, member.startY) : `${pointLabel(member.startX, member.startY)} — ${pointLabel(member.endX, member.endY)}`}</td><td>{activeLevel?.name ?? "Unknown level"}</td><td>{member.section}</td><td><button className="row-delete" aria-label={`Remove ${member.kind} ${member.id.slice(0, 6)}`} onClick={(event) => { event.stopPropagation(); updateProject({ members: project.members.filter((item) => item.id !== member.id) }); if (selectedMemberId === member.id) setSelectedMemberId(null); }}><Trash2 size={14} /></button></td></tr>)}</tbody></table></div>}</section>
          </>}

          <footer className="app-footer"><span>APEXSTRUCTURE NEXT <b>·</b> MODEL AUTHORING PREVIEW</span><span><span className="footer-dot" /> Calculation engine disabled pending validation</span></footer>
        </main>
      </div>
    </div>
  );
}

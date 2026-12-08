import { useEffect, useRef, useState } from "react";
import { professors } from "./professors";
import { buildArchitectureSchedule, overlaps } from "./autoBuild";

import { courses, extraSections, sectionsFor, catalogResults, type Course } from "./catalog";

type Personal = { id: string; name: string; days: number[]; start: number; end: number };
type Plan = { name: string; courses: string[]; personal: Personal[] };
type BuildReview = {
  before: Plan;
  beforeSections: Record<string, number>;
  added: string[];
  removed: string[];
};
const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const initialPersonal: Personal[] = [
  { id: "work", name: "Work shift", days: [0, 2], start: 13, end: 15 },
];
function Stars({ rating }: { rating: number }) {
  return (
    <span className="stars fractional-stars" role="img" aria-label={`${rating} out of 5 stars`}>
      <span aria-hidden="true">☆☆☆☆☆</span>
      <span aria-hidden="true" className="stars-filled" style={{ width: `${(rating / 5) * 100}%` }}>
        ★★★★★
      </span>
    </span>
  );
}
const timeLabel = (hour: number) => `${hour > 12 ? hour - 12 : hour}${hour >= 12 ? "pm" : "am"}`;

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "arrow" ? (
        <path d="M5 12h14m-5-5 5 5-5 5" />
      ) : name === "close" ? (
        <path d="m6 6 12 12M6 18 18 6" />
      ) : name === "check" ? (
        <path d="m5 12 4 4L19 6" />
      ) : name === "plus" ? (
        <path d="M12 5v14M5 12h14" />
      ) : name === "bolt" ? (
        <path d="m13 2-9 12h7l-1 8 10-13h-8l1-7Z" />
      ) : name === "chat" ? (
        <>
          <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-1 1V11.5a9 9 0 0 1 18 0Z" />
          <path d="M8 10h8M8 14h5" />
        </>
      ) : name === "search" ? (
        <>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 4 4" />
        </>
      ) : name === "calendar" ? (
        <>
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M7 3v4m10-4v4M3 11h18m-12 4h2" />
        </>
      ) : name === "info" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v6m0-10v.1" />
        </>
      ) : (
        <>
          <path d="m3 8 9-5 9 5-9 5-9-5Zm4 3v6c3 3 7 3 10 0v-6M21 8v8" />
        </>
      )}
    </svg>
  );
}

export default function App() {
  const [screen, setScreen] = useState<"welcome" | "planner" | "success">("welcome");
  const [tab, setTab] = useState("search");
  const [plans, setPlans] = useState<Plan[]>([
    { name: "Plan A", courses: ["span", "arth"], personal: initialPersonal },
    { name: "Plan B", courses: [], personal: [] },
  ]);
  const [active, setActive] = useState(0);
  const [sectionChoices, setSectionChoices] = useState<Record<number, Record<string, number>>>({});
  const [buildReviews, setBuildReviews] = useState<Record<number, BuildReview>>({});
  const [detail, setDetail] = useState<string | null>(null);
  const [professor, setProfessor] = useState<string | null>(null);
  const [modal, setModal] = useState<"register" | "personal" | "appointment" | null>(null);
  const [chat, setChat] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([]);
  const [courseQuery, setCourseQuery] = useState("");
  const [profQuery, setProfQuery] = useState("");
  const [attribute, setAttribute] = useState("");
  const [filter, setFilter] = useState({ course: "", professor: "", attribute: "" });
  const [requirement, setRequirement] = useState("");
  const [banner, setBanner] = useState("");
  const [personalName, setPersonalName] = useState("Work shift");
  const [personalDays, setPersonalDays] = useState<number[]>([0, 2]);
  const [personalStart, setPersonalStart] = useState("13");
  const [personalEnd, setPersonalEnd] = useState("15");
  const [appointment, setAppointment] = useState("Tuesday, January 12 · 10:00 am");
  const [booked, setBooked] = useState(false);
  const advisorRef = useRef<HTMLElement>(null);
  const plan = plans[active];
  const buildReview = buildReviews[active];
  const getCourse = (id: string): Course => {
    const found = courses.find((c) => c.id === id)!;
    return { ...found, ...sectionsFor(found)[sectionChoices[active]?.[id] ?? 0] };
  };
  const selected = plan.courses.map(getCourse);
  const credits = selected.reduce((sum, c) => sum + c.credits, 0);
  const currentDetail = detail ? getCourse(detail) : null;
  const currentProfessor = professor ? professors[professor] : null;
  const chooseSection = (id: string, index: number) => {
    setSectionChoices((prev) => ({ ...prev, [active]: { ...prev[active], [id]: index } }));
    setBanner("Section selected. Your schedule has been checked for conflicts.");
  };
  const conflicts = selected.filter(
    (c, i) =>
      plan.personal.some((p) => overlaps(c, p)) ||
      selected.some((b, j) => j !== i && overlaps(c, b)),
  );
  const updatePlan = (update: Partial<Plan>) =>
    setPlans((prev) => prev.map((p, i) => (i === active ? { ...p, ...update } : p)));
  const openPlanner = (nextTab = "search", index = active) => {
    setTab(nextTab);
    setActive(index);
    setScreen("planner");
    setBanner("");
  };
  const addPlan = () => {
    setPlans((prev) => [
      ...prev,
      { name: `Plan ${String.fromCharCode(65 + prev.length)}`, courses: [], personal: [] },
    ]);
    openPlanner("search", plans.length);
  };
  const addCourse = (id: string) => {
    if (!plan.courses.includes(id)) updatePlan({ courses: [...plan.courses, id] });
    setDetail(null);
    setBanner(`${getCourse(id).name} added to ${plan.name}.`);
  };
  const build = () => {
    if (buildReview) return;
    const draft = buildArchitectureSchedule(
      plan.courses,
      sectionChoices[active] ?? {},
      plan.personal,
    );
    if (!draft) {
      setBanner(
        "No conflict-free 15.5-credit Architecture schedule fits your personal time. Nothing was changed. Adjust your personal blocks and try again.",
      );
      return;
    }
    setBuildReviews((prev) => ({
      ...prev,
      [active]: {
        before: plan,
        beforeSections: { ...sectionChoices[active] },
        added: draft.courses.filter((id) => !plan.courses.includes(id)),
        removed: plan.courses.filter((id) => !draft.courses.includes(id)),
      },
    }));
    updatePlan({ courses: draft.courses });
    setSectionChoices((prev) => ({ ...prev, [active]: draft.sections }));
    setBanner("");
  };
  const dismissBuildReview = () =>
    setBuildReviews((prev) => {
      const next = { ...prev };
      delete next[active];
      return next;
    });
  const undoBuild = () => {
    if (!buildReview) return;
    setPlans((prev) => prev.map((p, i) => (i === active ? buildReview.before : p)));
    setSectionChoices((prev) => ({ ...prev, [active]: buildReview.beforeSections }));
    dismissBuildReview();
    setBanner(`Auto-build undone. ${plan.name} restored to its previous schedule.`);
  };
  const visibleCourses = catalogResults(filter, requirement);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModal(null);
        setDetail(null);
        setProfessor(null);
        setChat(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="app">
      <header className="header">
        <button className="brand" onClick={() => setScreen("welcome")}>
          Torero Planner
          <span className="brand-divider" />
          <span className="brand-sub">UNIVERSITY OF SAN DIEGO</span>
        </button>
        <div className="header-right">
          <span>Spring 2027</span>
          <span className="header-dot" />
          <span className="student-profile">
            <span>Chad Thompson</span>
            <span>Architecture · Second year</span>
          </span>
          <span className="avatar">CT</span>
        </div>
      </header>

      {screen === "welcome" && (
        <main className="welcome-layout">
          <aside className="advisor-card card" ref={advisorRef} tabIndex={-1}>
            <div className="eyebrow">MY ADVISOR</div>
            <div className="advisor-person">
              <span className="advisor-avatar">
                <Icon name="graduate" size={23} />
              </span>
              <div>
                <h3>Dr. Laura Bennett</h3>
                <span className="muted small advisor-role">Academic advisor</span>
                <span className="muted small advisor-role">School of Architecture</span>
              </div>
            </div>
            <a className="advisor-email" href="mailto:lbennett@sandiego.edu">
              lbennett@sandiego.edu
            </a>
            <p className="muted small">Office hours: Tue &amp; Thu, 1:00–3:00 PM</p>
            <button className="btn primary full" onClick={() => setModal("appointment")}>
              Schedule an appointment
              <Icon name="arrow" size={16} />
            </button>
          </aside>
          <section className="welcome-card card">
            <div className="eyebrow welcome-eyebrow">YOUR NEXT SEMESTER STARTS HERE</div>
            <h1>Welcome!</h1>
            <img
              className="usd-seal"
              src="/assets/usd-seal.png"
              alt="University of San Diego seal"
              width={220}
              height={220}
            />
            <p>
              Plan your Spring 2027 classes, check your degree
              <br className="desktop-break" /> progress, or get help from your advisor.
            </p>
            <div className="welcome-actions">
              <button
                className="btn btn-outline"
                onClick={() => {
                  advisorRef.current?.focus();
                  advisorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                }}
              >
                Advisor
              </button>
              <button className="btn btn-outline" onClick={() => openPlanner("degree")}>
                DegreeWorks
              </button>
              <button className="btn primary" onClick={() => openPlanner()}>
                View plans
                <Icon name="arrow" size={16} />
              </button>
            </div>
          </section>
          <aside className="my-plans">
            <div className="eyebrow plans-heading">
              MY PLANS <span>SPRING 2027</span>
            </div>
            {plans.map((p, i) => (
              <div key={p.name} className={`card mini-plan ${i === 0 ? "featured" : ""}`}>
                <div className="mini-plan-heading">
                  <h3>{p.name}</h3>
                  <button className="text-link" onClick={() => openPlanner("search", i)}>
                    Open <Icon name="arrow" size={14} />
                  </button>
                </div>
                {i === 0 && (
                  <>
                    <div className="mini-week">
                      {days.map((day, d) => (
                        <div key={day}>
                          <span>{day.slice(0, 1)}</span>
                          <div className={`mini-day ${d % 2 === 0 ? "priority-day" : ""}`}>
                            <i />
                            <i />
                            <i />
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="muted small">
                      15.5 credits <span className="middot">·</span> no conflicts
                    </p>
                  </>
                )}
              </div>
            ))}
            <button className="add-plan-card" onClick={addPlan}>
              <Icon name="plus" size={17} />
              Add a plan
            </button>
            <div className="private-note">
              <Icon name="info" size={14} />
              Your plans are drafts until you register.
            </div>
          </aside>
          <div className="welcome-footer">
            <span>Less juggling. More possibilities.</span>
            <span>Your semester, thoughtfully planned.</span>
          </div>
        </main>
      )}

      {screen === "planner" && (
        <main className="planner">
          <div className="planner-breadcrumb">
            <button onClick={() => setScreen("welcome")}>Home</button>
            <span>/</span>
            <strong>Spring 2027 planner</strong>
            <span className="prototype-label">PLANNING WORKSPACE</span>
          </div>
          <section className="card workspace">
            <div className="workspace-tabs" role="tablist" aria-label="Planner tools">
              <button
                role="tab"
                aria-selected={tab === "search"}
                className={tab === "search" ? "active" : ""}
                onClick={() => setTab("search")}
              >
                <Icon name="search" size={20} />
                AI assistance / Search
              </button>
              <button
                role="tab"
                aria-selected={tab === "degree"}
                className={tab === "degree" ? "active" : ""}
                onClick={() => setTab("degree")}
              >
                <Icon name="graduate" size={22} />
                DegreeWorks (in app)
              </button>
            </div>
            {tab === "search" ? (
              <div className="search-layout">
                <form
                  className="class-picker"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setRequirement("");
                    setFilter({ course: courseQuery, professor: profQuery, attribute });
                  }}
                >
                  <div className="eyebrow">CLASS PICKER</div>
                  <label>
                    Course
                    <input
                      value={courseQuery}
                      onChange={(e) => setCourseQuery(e.target.value)}
                      placeholder="e.g. SPAN 101 or Art History"
                    />
                  </label>
                  <label>
                    Professor
                    <input
                      value={profQuery}
                      onChange={(e) => setProfQuery(e.target.value)}
                      placeholder="Search by professor name"
                    />
                  </label>
                  <label>
                    Attribute, time, etc.
                    <input
                      value={attribute}
                      onChange={(e) => setAttribute(e.target.value)}
                      placeholder="e.g. CULT, MWF, or ethics"
                    />
                  </label>
                  <div className="search-actions">
                    <button className="btn primary" type="submit">
                      <Icon name="search" size={16} />
                      Search
                    </button>
                    {(filter.course || filter.professor || filter.attribute || requirement) && (
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => {
                          setCourseQuery("");
                          setProfQuery("");
                          setAttribute("");
                          setRequirement("");
                          setFilter({ course: "", professor: "", attribute: "" });
                        }}
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                  <p className="picker-note">
                    <Icon name="info" size={15} />
                    Suggestions are based on your remaining degree requirements.
                  </p>
                </form>
                <section className="suggestions">
                  <div className="suggestions-heading">
                    <div className="eyebrow">
                      SUGGESTED CLASSES{requirement && ` · ${requirement}`}
                    </div>
                    <span className="muted small">{visibleCourses.length} matches</span>
                  </div>
                  <div className="course-list">
                    {visibleCourses.map((course) => (
                      <article
                        className={`course-card ${course.required ? "required" : ""}`}
                        key={course.id}
                        tabIndex={0}
                        role="button"
                        aria-label={`View ${course.name} details`}
                        onClick={() => setDetail(course.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") setDetail(course.id);
                        }}
                      >
                        {course.required && (
                          <div className="priority-line">
                            <span className="priority-badge">REQUIRED / PRIORITY</span>
                            <span>Pinned to the top of the list</span>
                          </div>
                        )}
                        <div className="course-heading">
                          <h3>{course.name}</h3>
                          <span className="muted small">CRN {getCourse(course.id).crn}</span>
                        </div>
                        <p className="course-title">{course.title}</p>
                        <div className="course-meta">
                          <span>
                            Prof.{" "}
                            <button
                              className="text-link professor-link"
                              onKeyDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                setProfessor(getCourse(course.id).professorId);
                              }}
                            >
                              {professors[getCourse(course.id).professorId].name}
                            </button>{" "}
                            <Stars rating={professors[getCourse(course.id).professorId].rating} />{" "}
                            <span>{professors[getCourse(course.id).professorId].rating}/5</span>
                          </span>
                          <span>{getCourse(course.id).time}</span>
                          <span>
                            Difficulty <strong>{getCourse(course.id).difficulty}/5</strong>
                          </span>
                        </div>
                        {extraSections[course.id] && (
                          <div className="course-section-note">
                            <span>
                              {sectionsFor(course).length} sections · Compare instructors:
                            </span>
                            {Array.from(new Set(sectionsFor(course).map((s) => s.professorId))).map(
                              (id) => (
                                <button
                                  key={id}
                                  className="text-link"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setProfessor(id);
                                  }}
                                  onKeyDown={(e) => e.stopPropagation()}
                                >
                                  Prof. {professors[id].name}
                                </button>
                              ),
                            )}
                          </div>
                        )}
                        <div className="course-tags">
                          {course.tags.map((tag) => (
                            <span className="tag" key={tag}>
                              {tag}
                            </span>
                          ))}
                          {course.requirements.length > 1 && (
                            <span className="double-dip">
                              Fills {course.requirements.length} requirements
                            </span>
                          )}
                          <span className="course-credits">
                            {course.credits} credits <Icon name="arrow" size={14} />
                          </span>
                        </div>
                        <p className="course-requirements">
                          {course.requirements.length
                            ? `Fills: ${course.requirements.join(" · ")}`
                            : "No remaining requirements filled · General elective only"}
                        </p>
                      </article>
                    ))}
                    {!visibleCourses.length && (
                      <div className="empty-results">
                        <Icon name="search" size={28} />
                        <h3>No matching classes</h3>
                        <p>Try a course code or a broader attribute.</p>
                      </div>
                    )}
                  </div>
                  <p className="list-note">
                    <Icon name="info" size={14} />
                    Required classes first, then most requirements filled. Compare times before
                    adding.
                  </p>
                </section>
              </div>
            ) : (
              <div className="degree-layout">
                <section className="degree-summary">
                  <div className="eyebrow">YOUR DEGREE AT A GLANCE</div>
                  <h2>A little closer to your next chapter.</h2>
                  <p className="muted">
                    Your progress toward a Bachelor of Arts.
                    <br />
                    Updated for Spring 2027 planning.
                  </p>
                  <div className="rings">
                    {[
                      { label: "Requirements", value: 94 },
                      { label: "Credits", value: 97 },
                    ].map((r) => (
                      <div className="ring-item" key={r.label}>
                        <div
                          className="ring"
                          style={{
                            background: `conic-gradient(var(--blue) ${r.value}%, #e9edf4 0)`,
                          }}
                        >
                          <div>
                            {r.value}
                            <span>%</span>
                          </div>
                        </div>
                        <strong>{r.label}</strong>
                      </div>
                    ))}
                  </div>
                  <p className="small muted">Sample degree audit · Not an official transcript</p>
                </section>
                <section className="requirement-list">
                  <div className="suggestions-heading">
                    <div className="eyebrow">REQUIREMENT CHECKLIST</div>
                    <span className="small muted">Your path to graduation</span>
                  </div>
                  {[
                    {
                      title: "Core Curriculum",
                      status: "Still needed",
                      text: "Language, cultural diversity, and artistic inquiry",
                      tag: "CULT",
                    },
                    {
                      title: "Major Requirements",
                      status: "In progress",
                      text: "Calculus I · 4 credits remaining",
                      tag: "MAJOR",
                    },
                    {
                      title: "Upper-Division Units",
                      status: "Still needed",
                      text: "Ethics · 3 upper-division credits remaining",
                      tag: "ETHICS",
                    },
                    {
                      title: "GPA",
                      status: "Complete",
                      text: "Minimum 2.0 cumulative GPA met",
                      tag: "",
                    },
                  ].map((r) => (
                    <div className="requirement-row" key={r.title}>
                      <span className={`status-icon ${r.status === "Complete" ? "complete" : ""}`}>
                        <Icon
                          name={
                            r.status === "Complete"
                              ? "check"
                              : r.status === "In progress"
                                ? "calendar"
                                : "info"
                          }
                          size={17}
                        />
                      </span>
                      <div>
                        <div className="requirement-title">
                          <h3>{r.title}</h3>
                          <span className="status-label">{r.status}</span>
                        </div>
                        <p className="muted small">{r.text}</p>
                        {r.tag && (
                          <button
                            className="text-link small"
                            onClick={() => {
                              setRequirement(r.tag);
                              setFilter({ course: "", professor: "", attribute: "" });
                              setTab("search");
                            }}
                          >
                            See classes that fill this
                            <Icon name="arrow" size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </section>
              </div>
            )}
          </section>

          <section className="card schedule-card">
            <div className="schedule-toolbar">
              <div className="plan-tabs">
                {plans.map((p, i) => (
                  <button
                    key={p.name}
                    className={active === i ? "active" : ""}
                    onClick={() => {
                      setActive(i);
                      setBanner("");
                    }}
                  >
                    {p.name}
                  </button>
                ))}
                <button className="add-plan-tab" onClick={addPlan}>
                  + Add plan
                </button>
              </div>
              <div className="schedule-actions">
                <span className="credit-total">
                  {credits} credits <span>· {selected.length} classes</span>
                </span>
                <button
                  className="btn finalize"
                  disabled={!selected.length || conflicts.length > 0}
                  onClick={() => setModal("register")}
                >
                  Finalize & register
                  <Icon name="arrow" size={16} />
                </button>
              </div>
            </div>
            {buildReview && (
              <div className="build-review" role="status">
                <Icon name="bolt" size={20} />
                <div className="build-review-copy">
                  <strong>
                    Architecture draft built for {plan.name} · 15.5 credits · no conflicts at build
                    time
                  </strong>
                  <p>
                    Added:{" "}
                    {buildReview.added.length
                      ? buildReview.added
                          .map((id) => {
                            const c = courses.find((course) => course.id === id)!;
                            return `${c.name} — ${c.title} (${c.credits} cr)`;
                          })
                          .join("; ")
                      : "No new classes; existing classes already fit the draft."}
                  </p>
                  {buildReview.before.courses.some((id) => !buildReview.removed.includes(id)) && (
                    <p>
                      Kept:{" "}
                      {buildReview.before.courses
                        .filter((id) => !buildReview.removed.includes(id))
                        .map((id) => courses.find((c) => c.id === id)!.name)
                        .join(", ")}
                      .
                    </p>
                  )}
                  {buildReview.removed.length > 0 && (
                    <p>
                      Replaced to meet the target:{" "}
                      {buildReview.removed
                        .map((id) => courses.find((c) => c.id === id)!.name)
                        .join(", ")}
                      . Undo restores your original plan.
                    </p>
                  )}
                  <p>Personal time preserved. Review and edit before registering.</p>
                </div>
                <div className="build-review-actions">
                  <button
                    className="btn primary"
                    onClick={() => {
                      dismissBuildReview();
                      setBanner(`${plan.name} draft kept. You can still edit before registering.`);
                    }}
                  >
                    Keep
                  </button>
                  <button
                    className="btn btn-outline"
                    onClick={() => {
                      setTab("search");
                      setDetail(buildReview.added[0] ?? plan.courses[0]);
                    }}
                  >
                    Edit
                  </button>
                  <button className="text-link" onClick={undoBuild}>
                    Undo
                  </button>
                </div>
              </div>
            )}
            {banner && (
              <div className="notice" role="status">
                <Icon name="check" size={17} />
                <span>{banner}</span>
                <button
                  className="icon-btn"
                  aria-label="Dismiss notification"
                  onClick={() => setBanner("")}
                >
                  <Icon name="close" size={15} />
                </button>
              </div>
            )}
            {conflicts.length > 0 && (
              <div className="conflict-warning" role="alert">
                <Icon name="info" size={19} />
                <div>
                  <strong>Schedule conflict</strong>
                  <span>
                    {conflicts.map((c) => c.name).join(", ")} overlaps another class or personal
                    time.
                  </span>
                </div>
                <button
                  onClick={() => {
                    const c = conflicts[0];
                    setDetail(c.id);
                  }}
                  className="btn conflict-btn"
                >
                  Find another section
                </button>
              </div>
            )}
            {selected.some((c) => !c.requirements.length) && (
              <div className="warning">
                <Icon name="info" size={17} />
                This class doesn't fill any of your remaining requirements.
              </div>
            )}
            <div className="calendar-scroll">
              <div className="calendar">
                <div className="day-head">
                  <span className="timezone">PST</span>
                  {days.map((day) => (
                    <strong key={day}>{day}</strong>
                  ))}
                </div>
                <div className="calendar-main">
                  <div className="time-axis">
                    {Array.from({ length: 10 }, (_, i) => (
                      <span key={i} style={{ top: `${(i / 9) * 100}%` }}>
                        {timeLabel(i + 8)}
                      </span>
                    ))}
                  </div>
                  <div className="calendar-grid">
                    {days.map((day, index) => (
                      <div className="day-column" key={day}>
                        {selected
                          .filter((c) => c.days.includes(index))
                          .map((c) => (
                            <button
                              className={`schedule-block ${c.required ? "required-block" : ""} ${conflicts.some((f) => f.id === c.id) ? "conflicted-block" : ""}`}
                              key={c.id}
                              style={{
                                top: `${((c.start - 8) / 9) * 100}%`,
                                height: `${((c.end - c.start) / 9) * 100}%`,
                              }}
                              onClick={() => setDetail(c.id)}
                            >
                              <strong>{c.name}</strong>
                              <span>{c.time.split(" ").slice(1).join(" ")}</span>
                            </button>
                          ))}
                        {plan.personal
                          .filter((p) => p.days.includes(index))
                          .map((p) => (
                            <button
                              className="schedule-block personal-block"
                              key={p.id}
                              style={{
                                top: `${((p.start - 8) / 9) * 100}%`,
                                height: `${((p.end - p.start) / 9) * 100}%`,
                              }}
                              title="Click to remove personal time"
                              onClick={() => {
                                if (window.confirm(`Remove ${p.name} from ${plan.name}?`))
                                  updatePlan({
                                    personal: plan.personal.filter((item) => item.id !== p.id),
                                  });
                              }}
                            >
                              <strong>{p.name}</strong>
                              <span>Personal time</span>
                              <Icon name="close" size={12} />
                            </button>
                          ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="schedule-bottom">
              <button
                className="auto-build"
                onClick={build}
                disabled={!!buildReview}
                title={
                  buildReview
                    ? "Keep or undo this draft before building another"
                    : `Build a 15.5-credit Architecture schedule in ${plan.name}`
                }
              >
                <span>
                  <Icon name="bolt" size={21} />
                </span>
                Auto-build
              </button>
              <button className="text-link personal-add" onClick={() => setModal("personal")}>
                <Icon name="plus" size={16} />
                Add personal time
              </button>
              <div className="calendar-legend">
                <span>
                  <i className="required-dot" />
                  Required
                </span>
                <span>
                  <i />
                  Class
                </span>
                <span>
                  <i className="personal-dot" />
                  Personal
                </span>
              </div>
              <button className="ask-button" onClick={() => setChat(!chat)}>
                <Icon name="chat" size={19} />
                Ask AI
              </button>
            </div>
          </section>
          <p className="planner-footer">
            Built around your requirements. Designed around your life.
            <span>All times Pacific · Spring 2027</span>
          </p>
        </main>
      )}

      {screen === "success" && (
        <main className="success-page">
          <div className="card success-card">
            <span className="success-icon">
              <Icon name="check" size={38} />
            </span>
            <div className="eyebrow">YOU'RE ALL SET</div>
            <h1>
              You're registered
              <br />
              for Spring 2027.
            </h1>
            <p>
              {selected.length} classes. {credits} credits. A new semester of possibilities.
            </p>
            <div className="success-summary">
              <Icon name="calendar" size={20} />
              <div>
                <strong>{plan.name} · Spring 2027</strong>
                <span>Sample registration complete</span>
              </div>
              <span className="tag">Confirmed</span>
            </div>
            <p className="muted small">
              This is a prototype. No real registration has been submitted.
            </p>
            <button
              className="btn primary"
              onClick={() => {
                setScreen("planner");
                setBanner("Your sample registration is confirmed.");
              }}
            >
              Back to my schedule
              <Icon name="arrow" size={16} />
            </button>
            <button className="text-link" onClick={() => setScreen("welcome")}>
              Return home
            </button>
          </div>
        </main>
      )}

      {currentProfessor && (
        <div className="overlay" onClick={() => setProfessor(null)}>
          <section
            className="professor-popover card"
            role="dialog"
            aria-modal="true"
            aria-label="Rate my professor"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-button icon-btn"
              aria-label="Close professor rating"
              onClick={() => setProfessor(null)}
            >
              <Icon name="close" />
            </button>
            <div className="eyebrow">RATE MY PROFESSOR</div>
            <h2>Prof. {currentProfessor.name}</h2>
            <p className="muted small">{currentProfessor.subject} · Fictional student ratings</p>
            <div className="rating-summary">
              <span className="rating-number">
                {currentProfessor.rating.toFixed(1)}
                <span>/5</span>
              </span>
              <div>
                <Stars rating={currentProfessor.rating} />
                <p className="small muted">Class difficulty {currentProfessor.difficulty} / 5</p>
              </div>
            </div>
            <div className="take-again">
              <strong>{currentProfessor.wouldTakeAgain}%</strong>
              <span>would take again</span>
            </div>
            <div className="eyebrow reviews-heading">STUDENT REVIEWS · 2</div>
            {currentProfessor.reviews.map((review, i) => (
              <div className="review" key={review}>
                <div className="eyebrow">FICTIONAL STUDENT {i + 1}</div>
                <p>“{review}”</p>
              </div>
            ))}
            <p className="muted small">
              All professors, ratings, and reviews are fictional sample data, not real Rate My
              Professors records.
            </p>
          </section>
        </div>
      )}

      {currentDetail && (
        <div className="overlay detail-overlay" onClick={() => setDetail(null)}>
          <aside
            className="detail-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`${currentDetail.name} class details`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="panel-header">
              <div className="eyebrow">CLASS DETAILS</div>
              <button
                className="icon-btn"
                aria-label="Close class details"
                onClick={() => setDetail(null)}
              >
                <Icon name="close" />
              </button>
            </div>
            {currentDetail.required && <span className="priority-badge">REQUIRED / PRIORITY</span>}
            <h1>{currentDetail.name}</h1>
            <h2 className="detail-course-title">{currentDetail.title}</h2>
            <p className="muted">
              CRN {currentDetail.crn} · {currentDetail.credits} credits
            </p>
            <p className="detail-description">{currentDetail.description}</p>
            <div className="detail-facts">
              <div>
                <span>Professor</span>
                <button
                  className="text-link detail-professor"
                  onClick={() => setProfessor(currentDetail.professorId)}
                >
                  Prof. {professors[currentDetail.professorId].name}{" "}
                  <Stars rating={professors[currentDetail.professorId].rating} />
                </button>
              </div>
              <div>
                <span>Meeting times</span>
                <strong>{currentDetail.time}</strong>
              </div>
              <div>
                <span>Class difficulty</span>
                <strong>{currentDetail.difficulty} / 5</strong>
              </div>
              <div>
                <span>Availability</span>
                <strong>12 of 30 seats available</strong>
              </div>
            </div>
            <div className="eyebrow">ATTRIBUTES</div>
            <div className="detail-tags">
              {currentDetail.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <div className="eyebrow requirement-detail-heading">
              REMAINING REQUIREMENTS THIS FILLS
            </div>
            {currentDetail.requirements.length > 0 && (
              <ul className="filled-requirements">
                {currentDetail.requirements.map((r) => (
                  <li key={r}>
                    <Icon name="check" size={15} />
                    {r}
                  </li>
                ))}
              </ul>
            )}
            {!currentDetail.requirements.length && (
              <div className="warning">
                This class doesn't fill any of your remaining requirements.
              </div>
            )}
            {currentDetail.requirements.length > 1 && (
              <p className="double-dip detail-dip">
                <Icon name="check" size={16} />
                Fills {currentDetail.requirements.length} requirements
              </p>
            )}
            {conflicts.some((c) => c.id === currentDetail.id) && (
              <div className="conflict-warning detail-conflict">
                <Icon name="info" />
                <span>This section conflicts with your schedule.</span>
              </div>
            )}
            {extraSections[currentDetail.id] && (
              <div className="alternate-section">
                <div className="eyebrow">COMPARE SECTIONS</div>
                {sectionsFor(currentDetail).map((section, index) => {
                  const instructor = professors[section.professorId];
                  const isSelected = currentDetail.crn === section.crn;
                  return (
                    <div
                      className={`section-option ${isSelected ? "selected-section" : ""}`}
                      key={section.crn}
                    >
                      <div className="section-option-heading">
                        <h3>CRN {section.crn}</h3>
                        {isSelected && <span className="tag">Selected</span>}
                      </div>
                      <button
                        className="text-link"
                        onClick={() => setProfessor(section.professorId)}
                      >
                        Prof. {instructor.name}
                      </button>
                      <p className="muted small">{section.time}</p>
                      <div className="section-rating">
                        <Stars rating={instructor.rating} />
                        <strong>{instructor.rating}/5</strong>
                        <span>{instructor.wouldTakeAgain}% would take again</span>
                      </div>
                      <p className="muted small">Difficulty {section.difficulty}/5</p>
                      <button
                        className="text-link"
                        onClick={() => setProfessor(section.professorId)}
                      >
                        Read 2 fictional reviews
                        <Icon name="arrow" size={14} />
                      </button>
                      {!isSelected && (
                        <button
                          className="btn btn-outline full section-select"
                          onClick={() => chooseSection(currentDetail.id, index)}
                        >
                          Use this section
                          <Icon name="arrow" size={15} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <div className="detail-footer">
              {plan.courses.includes(currentDetail.id) ? (
                <>
                  <div className="added-indicator">
                    <Icon name="check" size={17} />
                    Added to {plan.name}
                  </div>
                  <button
                    className="btn btn-outline full"
                    onClick={() => {
                      updatePlan({ courses: plan.courses.filter((id) => id !== currentDetail.id) });
                      setDetail(null);
                    }}
                  >
                    Remove from {plan.name}
                  </button>
                </>
              ) : (
                <button className="btn primary full" onClick={() => addCourse(currentDetail.id)}>
                  <Icon name="plus" size={17} />
                  Add to {plan.name}
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {modal && (
        <div className="overlay modal-overlay" onClick={() => setModal(null)}>
          <section
            className="modal card"
            role="dialog"
            aria-modal="true"
            aria-label={
              modal === "register"
                ? "Confirm registration"
                : modal === "personal"
                  ? "Add personal time"
                  : "Schedule an appointment"
            }
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-button icon-btn"
              aria-label="Close modal"
              onClick={() => setModal(null)}
            >
              <Icon name="close" />
            </button>
            {modal === "register" ? (
              <>
                <div className="eyebrow">ONE LAST LOOK</div>
                <h2>Ready for Spring 2027?</h2>
                <p className="muted">Review {plan.name} before confirming your registration.</p>
                <div className="register-list">
                  {selected.map((c) => (
                    <div key={c.id}>
                      <span>
                        <strong>{c.name}</strong>
                        <small>
                          {c.time} · CRN {c.crn}
                        </small>
                      </span>
                      <strong>{c.credits} credits</strong>
                    </div>
                  ))}
                </div>
                <div className="register-total">
                  <strong>Total credits</strong>
                  <strong>{credits}</strong>
                </div>
                <div className="notice">
                  <Icon name="check" size={17} />
                  No schedule conflicts. You're good to go.
                </div>
                <p className="small muted modal-disclaimer">
                  Demo only. This will not register you in USD's student system.
                </p>
                <div className="modal-actions">
                  <button className="btn btn-outline" onClick={() => setModal(null)}>
                    Keep editing
                  </button>
                  <button
                    className="btn finalize"
                    onClick={() => {
                      setModal(null);
                      setChat(false);
                      setScreen("success");
                    }}
                  >
                    Register
                    <Icon name="arrow" size={17} />
                  </button>
                </div>
              </>
            ) : modal === "personal" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updatePlan({
                    personal: [
                      ...plan.personal,
                      {
                        id: `personal-${Date.now()}`,
                        name: personalName,
                        days: personalDays,
                        start: +personalStart,
                        end: +personalEnd,
                      },
                    ],
                  });
                  setModal(null);
                  setBanner("Personal time added. We’ll help you plan around it.");
                }}
              >
                <div className="eyebrow">MAKE ROOM FOR LIFE</div>
                <h2>Add personal time</h2>
                <p className="muted">Block off work, study time, or anything else.</p>
                <label className="form-label">
                  Name
                  <input
                    required
                    value={personalName}
                    onChange={(e) => setPersonalName(e.target.value)}
                  />
                </label>
                <div className="form-label">
                  Days
                  <div className="day-picker">
                    {days.map((d, i) => (
                      <button
                        type="button"
                        aria-pressed={personalDays.includes(i)}
                        className={personalDays.includes(i) ? "selected" : ""}
                        key={d}
                        onClick={() =>
                          setPersonalDays((prev) =>
                            prev.includes(i) ? prev.filter((n) => n !== i) : [...prev, i],
                          )
                        }
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="time-selects">
                  <label className="form-label">
                    Starts
                    <select
                      value={personalStart}
                      onChange={(e) => setPersonalStart(e.target.value)}
                    >
                      {Array.from({ length: 9 }, (_, i) => (
                        <option key={i} value={i + 8}>
                          {timeLabel(i + 8)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="form-label">
                    Ends
                    <select value={personalEnd} onChange={(e) => setPersonalEnd(e.target.value)}>
                      {Array.from({ length: 9 }, (_, i) => (
                        <option key={i} value={i + 9}>
                          {timeLabel(i + 9)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {+personalStart >= +personalEnd && (
                  <p className="error-text">End time must be after start time.</p>
                )}
                <button
                  className="btn primary full"
                  disabled={!personalDays.length || +personalStart >= +personalEnd}
                >
                  Add to {plan.name}
                </button>
              </form>
            ) : (
              <>
                <div className="eyebrow">MY ADVISOR</div>
                <h2>{booked ? "You’re on the calendar." : "Let’s find a time."}</h2>
                <p className="muted">Meet with Dr. Laura Bennett · 30 minutes</p>
                {booked ? (
                  <>
                    <div className="notice">
                      <Icon name="check" />
                      <span>
                        {appointment}
                        <br />
                        Sample appointment confirmed.
                      </span>
                    </div>
                    <p className="small muted">
                      Prototype only. No real appointment has been booked.
                    </p>
                    <button className="btn primary full" onClick={() => setModal(null)}>
                      Done
                    </button>
                  </>
                ) : (
                  <>
                    <label className="form-label">
                      Available appointments
                      <select value={appointment} onChange={(e) => setAppointment(e.target.value)}>
                        <option>Tuesday, January 12 · 10:00 am</option>
                        <option>Wednesday, January 13 · 2:00 pm</option>
                        <option>Thursday, January 14 · 11:00 am</option>
                      </select>
                    </label>
                    <div className="review">
                      <p className="small muted">
                        Bring your draft plan and any questions about your degree requirements.
                      </p>
                    </div>
                    <button className="btn primary full" onClick={() => setBooked(true)}>
                      Confirm sample appointment
                      <Icon name="arrow" size={16} />
                    </button>
                  </>
                )}
              </>
            )}
          </section>
        </div>
      )}

      {chat && screen === "planner" && (
        <aside className="chat-panel" aria-label="Ask AI chat">
          <div className="chat-header">
            <span className="chat-icon">
              <Icon name="chat" size={21} />
            </span>
            <div>
              <h3>Ask AI</h3>
              <span>YOUR PLANNING ASSISTANT</span>
            </div>
            <button className="icon-btn" aria-label="Close AI chat" onClick={() => setChat(false)}>
              <Icon name="close" />
            </button>
          </div>
          <div className="chat-messages">
            <div className="chat-date">SPRING 2027 · {plan.name.toUpperCase()}</div>
            <div className="chat-message user-message">
              Does this schedule keep me on track to graduate?
            </div>
            <div className="chat-message ai-message">
              <span className="eyebrow">TORERO ASSISTANT</span>
              <p>You're making good progress. Here's a quick look at {plan.name}:</p>
              <ul>
                <li>
                  <strong>Requirements:</strong> SPAN 101 advances your language requirement. ARTH
                  133 double-dips for CULT and ARTS.
                </li>
                <li>
                  <strong>Course load:</strong> {credits} credits currently planned. Aim for about
                  15.5 credits for a full schedule.
                </li>
                <li>
                  <strong>Difficulty:</strong> A balanced mix overall. Calculus is the most
                  demanding course at 4/5.
                </li>
              </ul>
              <p>
                {conflicts.length
                  ? "There’s a time conflict to resolve before registering."
                  : "No conflicts in your current schedule."}{" "}
                Confirm your graduation timeline with your advisor.
              </p>
            </div>
            {messages.map((m, i) => (
              <div
                key={i}
                className={`chat-message ${m.role === "user" ? "user-message" : "ai-message"}`}
              >
                {m.text}
              </div>
            ))}
          </div>
          <form
            className="chat-input"
            onSubmit={(e) => {
              e.preventDefault();
              if (!chatInput.trim()) return;
              setMessages((prev) => [
                ...prev,
                { role: "user", text: chatInput },
                {
                  role: "ai",
                  text: `Your ${plan.name} currently has ${selected.length} classes and ${credits} credits. ${conflicts.length ? "Resolve your highlighted schedule conflict first." : "Your selected meeting times do not conflict."} Use DegreeWorks to review remaining requirements, or try Auto-build for a 15.5-credit draft. This is a sample response, not live academic advice.`,
                },
              ]);
              setChatInput("");
            }}
          >
            <input
              placeholder="Ask about your plan…"
              aria-label="Message the planning assistant"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button className="send-button" aria-label="Send message" disabled={!chatInput.trim()}>
              <Icon name="arrow" size={20} />
            </button>
          </form>
          <p className="ai-disclaimer">Sample AI guidance. Always confirm with your advisor.</p>
        </aside>
      )}
    </div>
  );
}

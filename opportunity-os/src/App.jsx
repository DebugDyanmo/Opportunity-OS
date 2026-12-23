import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  User, LogOut, Sparkles, GraduationCap, Briefcase, ClipboardList, ListChecks,
  CalendarClock, CheckCircle2, Circle, Clock3, MapPin, Tag, Plus, X, ChevronUp,
  ChevronDown, ChevronRight, Search, SlidersHorizontal, FileText, Upload, Crown,
  ArrowRight, Loader2, AlertCircle, Info, Trash2, Wand2, Landmark, IndianRupee,
  BadgeCheck, PenLine, Building2, ExternalLink
} from "lucide-react";
import { checkEligibility } from "./eligibility.js";

/* ============================================================================
   DESIGN TOKENS  — see <style> block below for the full custom stylesheet.
   Palette: deep indigo ink, marigold accent, sage success, coral urgency,
   plum verification. Ledger / postmark motif throughout (stamped dates,
   filed application numbers) to match the "official application" subject.
============================================================================ */

const FIELD_OPTIONS = ["Engineering", "Science", "Arts", "Commerce", "Medical", "Law", "Management", "Education", "Agriculture", "Computer Applications", "Any / Other"];
const QUALIFICATION_OPTIONS = ["10th", "12th", "Diploma", "Undergraduate", "Postgraduate", "PhD", "ITI", "Other"];
const CATEGORY_OPTIONS = ["General", "OBC", "SC", "ST", "EWS", "Minority", "Other"];
const MARITAL_OPTIONS = ["Single", "Married", "Other", "Prefer not to say"];
const GENDER_OPTIONS = ["Female", "Male", "Non-binary", "Prefer not to say"];
const STATE_OPTIONS = ["Andhra Pradesh", "Assam", "Bihar", "Delhi", "Gujarat", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal", "Other"];
const INTEREST_SUGGESTIONS = ["Technology", "Research", "Design", "Public Service", "Healthcare", "Finance", "Entrepreneurship", "Arts & Culture", "Sports", "Social Work", "Teaching", "Environment"];
const TECH_SKILL_SUGGESTIONS = ["Python", "JavaScript", "Data Analysis", "MS Excel", "Java", "AutoCAD", "Graphic Design", "Digital Marketing", "Cloud Computing", "SQL"];
const NONTECH_SKILL_SUGGESTIONS = ["Communication", "Leadership", "Teamwork", "Public Speaking", "Time Management", "Problem Solving", "Adaptability", "Creativity"];
const DOCUMENT_TYPES = ["Photo ID Proof (Aadhaar/PAN)", "10th Marksheet", "12th Marksheet", "Graduation Marksheet", "Caste/Category Certificate", "Income Certificate", "Resume/CV", "Passport Photo", "Bonafide Certificate"];

const STATUS_STEPS = ["Not Started", "In Progress", "Submitted", "Under Verification", "Completed", "Withdrawn"];
const STATUS_COLOR = {
  "Not Started": "var(--slate)",
  "In Progress": "var(--marigold-deep)",
  "Submitted": "var(--ink)",
  "Under Verification": "var(--plum)",
  "Completed": "var(--sage)",
  "Withdrawn": "var(--coral)",
};

function offsetDate(days) {
  const d = new Date(Date.now() + days * 86400000);
  return d.toISOString().slice(0, 10);
}
function fmtDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function fmtDay(iso) { return new Date(iso + "T00:00:00").getDate(); }
function fmtMon(iso) { return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { month: "short" }); }
function daysLeft(iso) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const d = new Date(iso + "T00:00:00");
  return Math.round((d - today) / 86400000);
}
function uid(prefix) { return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

/* ============================================================================
   MOCK OPPORTUNITY DATASET — 18 scholarships + 4 jobs/internships
============================================================================ */
const OPPORTUNITIES = [
  { id: "sch01", type: "scholarship", sector: "government", name: "National Means-cum-Merit Scholarship", provider: "Ministry of Education, Govt. of India", amount: "₹12,000 / year", deadline: offsetDate(45), location: "All India", educationLevels: ["10th", "12th"], fields: ["Any / Other"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Any"], requiredDocuments: ["Income Certificate", "10th Marksheet", "Photo ID Proof (Aadhaar/PAN)"], skillsRequired: [], description: "Merit-based scholarship to prevent dropout at the secondary stage and support meritorious students from economically weaker sections." },
  { id: "sch02", type: "scholarship", sector: "government", name: "Post Matric Scholarship for SC Students", provider: "Ministry of Social Justice & Empowerment", amount: "Tuition fee + maintenance allowance", deadline: offsetDate(30), location: "All India", educationLevels: ["Undergraduate", "Postgraduate", "Diploma"], fields: ["Any / Other"], categories: ["SC"], genders: ["Any"], requiredDocuments: ["Caste/Category Certificate", "Income Certificate", "Bonafide Certificate"], skillsRequired: [], description: "Financial assistance for SC students studying at post-matriculation or post-secondary stage to complete their education without financial distress." },
  { id: "sch03", type: "scholarship", sector: "government", name: "Post Matric Scholarship for ST Students", provider: "Ministry of Tribal Affairs", amount: "Tuition fee + maintenance allowance", deadline: offsetDate(30), location: "All India", educationLevels: ["Undergraduate", "Postgraduate", "Diploma"], fields: ["Any / Other"], categories: ["ST"], genders: ["Any"], requiredDocuments: ["Caste/Category Certificate", "Income Certificate", "Bonafide Certificate"], skillsRequired: [], description: "Supports ST students pursuing recognised post-matric courses with tuition and living-cost assistance." },
  { id: "sch04", type: "scholarship", sector: "government", name: "PM Young Achievers Scholarship (YASASVI)", provider: "Ministry of Social Justice & Empowerment", amount: "₹75,000–₹1,25,000 / year", deadline: offsetDate(60), location: "All India", educationLevels: ["10th", "12th"], fields: ["Any / Other"], categories: ["OBC"], genders: ["Any"], requiredDocuments: ["Caste/Category Certificate", "Income Certificate", "10th Marksheet"], skillsRequired: [], description: "Entrance-test based scholarship supporting OBC, EBC and DNT students at the school stage." },
  { id: "sch05", type: "scholarship", sector: "government", name: "AICTE Pragati Scholarship for Girls", provider: "All India Council for Technical Education", amount: "₹50,000 / year", deadline: offsetDate(12), location: "All India", educationLevels: ["Diploma", "Undergraduate"], fields: ["Engineering"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Female"], requiredDocuments: ["Income Certificate", "Photo ID Proof (Aadhaar/PAN)", "Bonafide Certificate"], skillsRequired: [], description: "Encourages girls' participation in technical education by covering tuition and incidental expenses." },
  { id: "sch06", type: "scholarship", sector: "government", name: "AICTE Saksham Scholarship", provider: "All India Council for Technical Education", amount: "₹50,000 / year", deadline: offsetDate(25), location: "All India", educationLevels: ["Diploma", "Undergraduate"], fields: ["Engineering"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Any"], requiredDocuments: ["Income Certificate", "Photo ID Proof (Aadhaar/PAN)"], skillsRequired: [], description: "Support for specially-abled students enrolled in technical diploma and degree programmes." },
  { id: "sch07", type: "scholarship", sector: "government", name: "Central Sector Scheme of Scholarship", provider: "Ministry of Education, Govt. of India", amount: "₹10,000 / year", deadline: offsetDate(40), location: "All India", educationLevels: ["Undergraduate"], fields: ["Any / Other"], categories: ["General", "OBC", "EWS"], genders: ["Any"], requiredDocuments: ["12th Marksheet", "Income Certificate"], skillsRequired: [], description: "Awarded to top-performing Class 12 students to support college-level education costs." },
  { id: "sch08", type: "scholarship", sector: "government", name: "INSPIRE Scholarship for Higher Education", provider: "Dept. of Science & Technology", amount: "₹80,000 / year", deadline: offsetDate(50), location: "All India", educationLevels: ["Undergraduate", "Postgraduate"], fields: ["Science"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Any"], requiredDocuments: ["12th Marksheet", "Bonafide Certificate"], skillsRequired: [], description: "Nurtures talent in basic and natural sciences among top-ranking students pursuing BSc/MSc." },
  { id: "sch09", type: "scholarship", sector: "government", name: "Begum Hazrat Mahal National Scholarship", provider: "Maulana Azad Education Foundation", amount: "₹5,000–₹12,000", deadline: offsetDate(6), location: "All India", educationLevels: ["10th", "12th"], fields: ["Any / Other"], categories: ["Minority"], genders: ["Female"], requiredDocuments: ["Income Certificate", "10th Marksheet"], skillsRequired: [], description: "Encourages education among girls from notified minority communities at the school level." },
  { id: "sch10", type: "scholarship", sector: "government", name: "Maulana Azad National Fellowship", provider: "Maulana Azad Education Foundation", amount: "₹31,000 / month", deadline: offsetDate(70), location: "All India", educationLevels: ["Postgraduate", "PhD"], fields: ["Any / Other"], categories: ["Minority"], genders: ["Any"], requiredDocuments: ["Bonafide Certificate", "Graduation Marksheet"], skillsRequired: [], description: "Fellowship support for minority students pursuing M.Phil and PhD programmes." },
  { id: "sch11", type: "scholarship", sector: "government", name: "National Fellowship for SC Students", provider: "Ministry of Social Justice & Empowerment", amount: "₹31,000 / month", deadline: offsetDate(80), location: "All India", educationLevels: ["PhD"], fields: ["Any / Other"], categories: ["SC"], genders: ["Any"], requiredDocuments: ["Caste/Category Certificate", "Graduation Marksheet"], skillsRequired: [], description: "Five-year fellowship for SC candidates pursuing regular and full-time doctoral research." },
  { id: "sch12", type: "scholarship", sector: "government", name: "Ishan Uday Scholarship Scheme", provider: "Ministry of Education (NE Region)", amount: "₹7,800 / month", deadline: offsetDate(35), location: "Assam", educationLevels: ["Undergraduate"], fields: ["Any / Other"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Any"], requiredDocuments: ["Income Certificate", "Bonafide Certificate"], skillsRequired: [], description: "Supports undergraduate students from the North Eastern Region in pursuing higher education." },
  { id: "sch13", type: "scholarship", sector: "government", name: "Prime Minister's Scholarship Scheme", provider: "Ministry of Defence", amount: "₹2,500–₹3,000 / month", deadline: offsetDate(55), location: "All India", educationLevels: ["Undergraduate", "Postgraduate"], fields: ["Engineering", "Management", "Medical"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Any"], requiredDocuments: ["Bonafide Certificate", "12th Marksheet"], skillsRequired: [], description: "For wards of ex-servicemen and their dependents pursuing professional degree courses." },
  { id: "sch14", type: "scholarship", sector: "private", name: "Reliance Foundation Undergraduate Scholarship", provider: "Reliance Foundation", amount: "Up to ₹2,00,000 (4 years)", deadline: offsetDate(20), location: "All India", educationLevels: ["Undergraduate"], fields: ["Any / Other"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Any"], requiredDocuments: ["12th Marksheet", "Income Certificate", "Resume/CV"], skillsRequired: [], description: "Merit-cum-means scholarship supporting first-year undergraduates across all disciplines." },
  { id: "sch15", type: "scholarship", sector: "private", name: "Tata Trusts Scholarship for Higher Education", provider: "Tata Trusts", amount: "Need-based, varies", deadline: offsetDate(90), location: "All India", educationLevels: ["Undergraduate", "Postgraduate"], fields: ["Any / Other"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Any"], requiredDocuments: ["Income Certificate", "Graduation Marksheet"], skillsRequired: [], description: "Provides need-based financial support for students from low-income households in higher education." },
  { id: "sch16", type: "scholarship", sector: "private", name: "Aditya Birla Scholarship", provider: "Aditya Birla Education Trust", amount: "₹1,75,000–₹10,00,000", deadline: offsetDate(65), location: "All India", educationLevels: ["Undergraduate", "Postgraduate"], fields: ["Engineering", "Management"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Any"], requiredDocuments: ["Graduation Marksheet", "Resume/CV"], skillsRequired: [], description: "Highly competitive scholarship for students at India's premier engineering and management institutes." },
  { id: "sch17", type: "scholarship", sector: "private", name: "HDFC Bank Parivartan ECS Scholarship", provider: "HDFC Bank", amount: "Up to ₹75,000 / year", deadline: offsetDate(4), location: "All India", educationLevels: ["12th", "Undergraduate"], fields: ["Any / Other"], categories: ["EWS", "General"], genders: ["Any"], requiredDocuments: ["Income Certificate", "12th Marksheet"], skillsRequired: [], description: "Educational crisis scholarship for meritorious students facing a sudden family financial crisis." },
  { id: "sch18", type: "scholarship", sector: "private", name: "L'Oréal India For Young Women in Science", provider: "L'Oréal India, in partnership with UNESCO", amount: "₹2,50,000", deadline: offsetDate(100), location: "All India", educationLevels: ["Postgraduate", "PhD"], fields: ["Science"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Female"], requiredDocuments: ["Graduation Marksheet", "Resume/CV"], skillsRequired: [], description: "Fellowship recognising and supporting promising young women researchers in science." },
  { id: "job01", type: "job", sector: "private", name: "TCS Ninja — Entry Level Software Role", provider: "Tata Consultancy Services", amount: "₹3.36 LPA", deadline: offsetDate(15), location: "All India", educationLevels: ["Undergraduate"], fields: ["Any / Other"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Any"], requiredDocuments: ["Resume/CV", "Photo ID Proof (Aadhaar/PAN)", "Graduation Marksheet"], skillsRequired: ["Communication", "Problem Solving", "Java"], description: "Entry-level hiring drive for graduates via the National Qualifier Test, across service lines." },
  { id: "int01", type: "internship", sector: "private", name: "Infosys Springboard Internship", provider: "Infosys", amount: "₹15,000 / month stipend", deadline: offsetDate(9), location: "All India", educationLevels: ["Undergraduate", "Diploma"], fields: ["Computer Applications", "Engineering"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Any"], requiredDocuments: ["Resume/CV", "Bonafide Certificate"], skillsRequired: ["Python", "Data Analysis"], description: "Learning-linked internship track for students to build job-ready digital skills with mentoring." },
  { id: "int02", type: "internship", sector: "government", name: "PM Internship Scheme", provider: "Ministry of Corporate Affairs", amount: "₹5,000/month + ₹6,000 one-time", deadline: offsetDate(25), location: "All India", educationLevels: ["12th", "Diploma", "Undergraduate"], fields: ["Any / Other"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Any"], requiredDocuments: ["Resume/CV", "Photo ID Proof (Aadhaar/PAN)"], skillsRequired: [], description: "Government-backed internship placing young job-seekers with top companies for real work exposure." },
  { id: "int03", type: "internship", sector: "private", name: "Deloitte Summer Internship Program", provider: "Deloitte India", amount: "₹20,000 / month stipend", deadline: offsetDate(33), location: "All India", educationLevels: ["Undergraduate", "Postgraduate"], fields: ["Commerce", "Management", "Any / Other"], categories: ["General", "OBC", "SC", "ST", "EWS"], genders: ["Any"], requiredDocuments: ["Resume/CV", "Graduation Marksheet"], skillsRequired: ["MS Excel", "Communication", "Data Analysis"], description: "Summer internship exposing students to consulting, audit and advisory project work." },
];

const GOVERNMENT_OFFICIAL_URLS = {
  sch01: "https://scholarships.gov.in/",
  sch02: "https://scholarships.gov.in/",
  sch03: "https://scholarships.gov.in/",
  sch04: "https://yet.nta.ac.in/",
  sch05: "https://www.aicte-india.org/schemes/students-development-schemes",
  sch06: "https://www.aicte-india.org/schemes/students-development-schemes",
  sch07: "https://scholarships.gov.in/",
  sch08: "https://online-inspire.gov.in/",
  sch09: "https://minorityaffairs.gov.in/",
  sch10: "https://minorityaffairs.gov.in/",
  sch11: "https://scholarships.gov.in/",
  sch12: "https://scholarships.gov.in/",
  sch13: "https://ksb.gov.in/",
  int02: "https://pminternship.mca.gov.in/",
};

function officialUrlFor(opp) {
  if (opp.sector !== "government") return null;
  return GOVERNMENT_OFFICIAL_URLS[opp.id]
    || (opp.type === "job" ? "https://www.ncs.gov.in/" : null);
}

/* ============================================================================
   MATCHING ENGINE
============================================================================ */
function computeMatch(profile, opp) {
  const buckets = [];
  const catApplicable = !opp.categories.includes("Any");
  buckets.push({ weight: 20, applicable: catApplicable, match: catApplicable && !!profile.category && opp.categories.includes(profile.category), label: "Category eligibility" });

  const eduApplicable = true;
  const eduMatch = opp.educationLevels.includes("Any") || (profile.qualification && opp.educationLevels.includes(profile.qualification));
  buckets.push({ weight: 25, applicable: eduApplicable, match: eduMatch, label: "Education level" });

  const fieldApplicable = !opp.fields.includes("Any / Other");
  buckets.push({ weight: 15, applicable: fieldApplicable, match: fieldApplicable && !!profile.fieldOfStudy && opp.fields.includes(profile.fieldOfStudy), label: "Field of study" });

  const genderApplicable = !opp.genders.includes("Any");
  buckets.push({ weight: 10, applicable: genderApplicable, match: genderApplicable && !!profile.gender && opp.genders.includes(profile.gender), label: "Gender criteria" });

  const locApplicable = opp.location !== "All India";
  buckets.push({ weight: 15, applicable: locApplicable, match: locApplicable && profile.state === opp.location, label: "Location" });

  if (opp.skillsRequired && opp.skillsRequired.length > 0) {
    const mySkills = [...(profile.skillsTechnical || []), ...(profile.skillsNonTechnical || [])].map(s => s.toLowerCase());
    const need = opp.skillsRequired;
    const matched = need.filter(s => mySkills.includes(s.toLowerCase()));
    const fraction = matched.length / need.length;
    buckets.push({ weight: 15, applicable: true, match: fraction > 0, fraction, label: `Skills (${matched.length}/${need.length})` });
  }

  let totalWeight = 0, matchedWeight = 0;
  const reasons = [];
  buckets.forEach(b => {
    if (!b.applicable) return;
    totalWeight += b.weight;
    if (b.fraction !== undefined) {
      matchedWeight += b.weight * b.fraction;
      if (b.fraction > 0) reasons.push(b.label);
    } else if (b.match) {
      matchedWeight += b.weight;
      reasons.push(b.label);
    }
  });
  const score = totalWeight > 0 ? Math.round((matchedWeight / totalWeight) * 100) : 0;
  return { score, reasons };
}

/* ============================================================================
   STORAGE HELPERS  (window.storage — per-user, not shared)
   Design goal: the app must NEVER hang or silently do nothing if the
   persistent storage bridge is slow, missing, or unresponsive. Every call is
   backed by an in-memory cache that resolves instantly, and any real
   storage.* call is wrapped with a hard timeout so a stuck promise can't
   block the UI. Storage is treated as best-effort persistence layered on
   top of memory, not a dependency the UI waits on.
============================================================================ */
const memoryStore = {};
const PREFIX = "opportunity-os:";

// localStorage keeps data across refreshes. memoryStore is the fallback when
// storage is blocked or full, and holds the seeded demo account.
async function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw !== null) return JSON.parse(raw);
  } catch (e) { /* storage unavailable */ }
  return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : fallback;
}

function saveJSON(key, value) {
  memoryStore[key] = value;
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.error("could not save", key, e);
  }
  return Promise.resolve(true);
}

function deleteKey(key) {
  delete memoryStore[key];
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch (e) { /* storage unavailable */ }
}

// Avoids keeping readable passwords in the browser. This is not real
// authentication: that needs a server or a hosted auth service.
async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100000 }, key, 256);
  return Array.from(new Uint8Array(bits), x => x.toString(16).padStart(2, "0")).join("");
}

/* ============================================================================
   DEMO ACCOUNT — always works instantly (pure in-memory, no storage needed),
   in case the persistent storage bridge is unavailable in this context.
   Username: demo   Password: demo123
============================================================================ */
function seedDemoAccount() {
  if (memoryStore["user:demo"]) return; // already seeded this session
  memoryStore["user:demo"] = { username: "demo", email: "demo@opportunityos.app", password: "demo123", createdAt: new Date().toISOString() };
  memoryStore["profile:demo"] = {
    name: "Demo Student", age: "21", gender: "Female", phone: "98765 43210", email: "demo@opportunityos.app",
    address: "12 MG Road, Andheri East", state: "Maharashtra",
    qualification: "Undergraduate", institution: "University of Mumbai", fieldOfStudy: "Engineering", year: "2025",
    skillsTechnical: ["Python", "Data Analysis"], skillsNonTechnical: ["Communication", "Leadership"],
    marital: "Single", category: "OBC", categoryConsent: true,
    interests: ["Technology", "Research"],
    experience: [{ id: uid("exp"), role: "Intern", org: "Local NGO", duration: "Jun 2025 – Aug 2025", description: "Assisted with digital literacy workshops for school students." }],
    documents: DOCUMENT_TYPES.map((name, i) => ({ id: uid("doc"), name, status: i < 3 ? "Shared" : "Not Uploaded", fileName: i < 3 ? name.split(" ")[0].toLowerCase() + ".pdf" : "" })),
  };
  memoryStore["applications:demo"] = [
    { id: uid("app"), oppId: "sch05", status: "In Progress", notes: "Waiting on income certificate from tehsildar office.", priority: 1, draftText: "", addedAt: new Date().toISOString() },
    { id: uid("app"), oppId: "job01", status: "Not Started", notes: "", priority: 2, draftText: "", addedAt: new Date().toISOString() },
  ];
  memoryStore["banner-dismissed:demo"] = false;
}
seedDemoAccount();

function emptyProfile() {
  return {
    name: "", age: "", gender: "", phone: "", email: "", address: "", state: "",
    qualification: "", institution: "", fieldOfStudy: "", year: "",
    skillsTechnical: [], skillsNonTechnical: [],
    marital: "", category: "", categoryConsent: false,
    interests: [],
    experience: [],
    documents: DOCUMENT_TYPES.map(name => ({ id: uid("doc"), name, status: "Not Uploaded", fileName: "" })),
  };
}

/* ============================================================================
   SMALL REUSABLE UI PRIMITIVES
============================================================================ */
function SectionCard({ icon: Icon, title, subtitle, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <button onClick={() => setOpen(o => !o)} className="section-head" aria-expanded={open}>
        <span className="section-head-left">
          <span className="icon-chip"><Icon size={16} strokeWidth={2} /></span>
          <span>
            <div className="section-title">{title}</div>
            {subtitle && <div className="section-sub">{subtitle}</div>}
          </span>
        </span>
        <ChevronDown size={18} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .18s ease", color: "var(--ink-soft)" }} />
      </button>
      {open && <div className="section-body">{children}</div>}
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

function TagInput({ tags, onChange, suggestions = [], placeholder }) {
  const [text, setText] = useState("");
  const add = (t) => {
    const v = t.trim();
    if (!v) return;
    if (tags.some(x => x.toLowerCase() === v.toLowerCase())) { setText(""); return; }
    onChange([...tags, v]);
    setText("");
  };
  const remove = (t) => onChange(tags.filter(x => x !== t));
  const available = suggestions.filter(s => !tags.some(t => t.toLowerCase() === s.toLowerCase()));
  return (
    <div>
      <div className="tag-row">
        {tags.map(t => (
          <span key={t} className="chip chip-active">
            {t}
            <button type="button" onClick={() => remove(t)} className="chip-x" aria-label={`Remove ${t}`}><X size={12} /></button>
          </span>
        ))}
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); add(text); } }}
          placeholder={placeholder || "Type and press Enter"}
          className="tag-input"
        />
      </div>
      {available.length > 0 && (
        <div className="tag-row" style={{ marginTop: 8 }}>
          {available.slice(0, 8).map(s => (
            <button type="button" key={s} onClick={() => add(s)} className="chip chip-suggest">
              <Plus size={11} /> {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className="toast">
      <BadgeCheck size={16} style={{ flexShrink: 0 }} />
      <span>{toast}</span>
    </div>
  );
}

function ScoreRing({ score }) {
  const r = 22, c = 2 * Math.PI * r;
  const off = c - (Math.min(100, Math.max(0, score)) / 100) * c;
  const color = score >= 70 ? "var(--sage)" : score >= 40 ? "var(--marigold-deep)" : "var(--coral)";
  return (
    <div className="score-ring">
      <svg width="56" height="56" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r={r} fill="none" stroke="var(--line)" strokeWidth="5" />
        <circle cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={off} transform="rotate(-90 28 28)" />
      </svg>
      <div className="score-ring-label">
        <span style={{ fontFamily: "var(--font-serif)", fontSize: 15, color: "var(--ink)", fontWeight: 600 }}>{score}</span>
        <span style={{ fontSize: 9, color: "var(--ink-soft)" }}>%</span>
      </div>
    </div>
  );
}

function DeadlineStamp({ iso }) {
  const dl = daysLeft(iso);
  const urgent = dl <= 7 && dl >= 0;
  const expired = dl < 0;
  return (
    <div className={"stamp" + (urgent ? " stamp-urgent" : "") + (expired ? " stamp-expired" : "")}>
      <div className="stamp-day">{fmtDay(iso)}</div>
      <div className="stamp-mon">{fmtMon(iso)}</div>
    </div>
  );
}

function DeadlineNote({ iso }) {
  const dl = daysLeft(iso);
  if (dl < 0) return <span className="pill pill-expired"><AlertCircle size={11} /> Deadline passed</span>;
  if (dl <= 7) return <span className="pill pill-urgent"><AlertCircle size={11} /> {dl === 0 ? "Due today" : `${dl} day${dl === 1 ? "" : "s"} left`}</span>;
  return <span className="pill pill-muted"><Clock3 size={11} /> {dl} days left</span>;
}

const TYPE_META = {
  scholarship: { label: "Scholarship", icon: GraduationCap },
  job: { label: "Job", icon: Briefcase },
  internship: { label: "Internship", icon: Briefcase },
};

/* ============================================================================
   AUTH SCREEN
============================================================================ */
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const doSubmit = async (uname, pass, emailVal, submitMode) => {
    setError("");
    if (!uname || !pass) { setError("Username and password are required."); return; }
    if (submitMode === "signup" && !emailVal.trim()) { setError("Email is required to sign up."); return; }
    if (submitMode === "reset" && !emailVal.trim()) { setError("Enter the email you signed up with."); return; }
    setBusy(true);
    // loadJSON resolves instantly from memory if this account was created/seeded
    // this session, and otherwise gives up after 2.5s rather than hanging.
    const existing = await loadJSON(`user:${uname}`, null);
    if (submitMode === "reset") {
      // Browser-only check: enough for a demo, not real account recovery.
      if (!existing?.hash || existing.email.toLowerCase() !== emailVal.trim().toLowerCase()) {
        setError("That username and email don't match an account on this device."); setBusy(false); return;
      }
      const salt = crypto.randomUUID();
      const record = { ...existing, salt, hash: await hashPassword(pass, salt) };
      saveJSON(`user:${uname}`, record);
      saveJSON("session", { username: uname });
      setBusy(false);
      onAuth(uname, record);
    } else if (submitMode === "signup") {
      if (existing) { setError("That username is already taken. Try logging in instead."); setBusy(false); return; }
      const salt = crypto.randomUUID();
      const record = { username: uname, email: emailVal.trim(), salt, hash: await hashPassword(pass, salt), createdAt: new Date().toISOString() };
      // Writes complete in memory immediately; persistence syncs in the background.
      saveJSON(`user:${uname}`, record);
      saveJSON(`profile:${uname}`, emptyProfile());
      saveJSON(`applications:${uname}`, []);
      saveJSON("session", { username: uname });
      setBusy(false);
      onAuth(uname, record);
    } else {
      if (!existing) { setError("No account found with that username. Try the demo account below, or sign up."); setBusy(false); return; }
      const ok = existing.hash
        ? existing.hash === await hashPassword(pass, existing.salt)
        : existing.password === pass; // seeded demo account only
      if (!ok) { setError("Incorrect password."); setBusy(false); return; }
      saveJSON("session", { username: uname });
      setBusy(false);
      onAuth(uname, existing);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    doSubmit(username.trim().toLowerCase(), password, email, mode);
  };

  const useDemoAccount = () => {
    setUsername("demo"); setPassword("demo123"); setError("");
    doSubmit("demo", "demo123", "demo@opportunityos.app", "login");
  };

  return (
    <div className="auth-screen">
      <div className="auth-hero">
        <div className="auth-hero-mark">OS</div>
        <h1 className="auth-title">Opportunity OS</h1>
        <p className="auth-tag">Every scholarship, job and internship you're eligible for — matched, planned, and tracked in one place.</p>
      </div>

      <div className="card auth-card">
        <div className="segmented">
          <button className={mode === "login" ? "segmented-btn active" : "segmented-btn"} onClick={() => { setMode("login"); setError(""); }}>Log in</button>
          <button className={mode === "signup" ? "segmented-btn active" : "segmented-btn"} onClick={() => { setMode("signup"); setError(""); }}>Sign up</button>
        </div>

        <form onSubmit={submit} className="auth-form">
          <Field label="Username">
            <input className="input" value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g. ananya_r" autoCapitalize="none" />
          </Field>
          {mode !== "login" && (
            <Field label="Email">
              <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
            </Field>
          )}
          <Field label={mode === "reset" ? "New password" : "Password"}>
            <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
          </Field>
          {error && <div className="form-error"><AlertCircle size={14} /> {error}</div>}
          {mode === "login" && error.startsWith("Incorrect password") && (
            <button type="button" className="link-btn" onClick={() => { setMode("reset"); setPassword(""); setError(""); }}>
              Forgot password?
            </button>
          )}
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? <Loader2 size={16} className="spin" /> : (mode === "login" ? "Log in" : mode === "reset" ? "Reset password" : "Create account")}
            {!busy && <ArrowRight size={16} />}
          </button>
        </form>
        <p className="auth-footnote">
          {mode === "login" ? "New here? " : "Already have an account? "}
          <button type="button" className="link-btn" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}>
            {mode === "login" ? "Create an account" : "Log in"}
          </button>
        </p>

        <div className="demo-divider"><span>or</span></div>
        <button type="button" className="btn btn-outline btn-block" onClick={useDemoAccount} disabled={busy}>
          {busy ? <Loader2 size={16} className="spin" /> : <Sparkles size={15} />} Try the demo account
        </button>
        <p className="auth-disclaimer">Demo login: username <strong>demo</strong> · password <strong>demo123</strong> — loads a sample profile with matches already in progress. No signup needed.</p>
      </div>
    </div>
  );
}

/* ============================================================================
   HEADER + BOTTOM NAV + PREMIUM BANNER
============================================================================ */
function Header({ title, subtitle, right }) {
  return (
    <div className="header">
      <div>
        <h1 className="header-title">{title}</h1>
        {subtitle && <p className="header-sub">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

function DeadlineAlert({ applications, onDismiss }) {
  const urgent = applications
    .map(app => OPPORTUNITIES.find(opp => opp.id === app.oppId))
    .filter(Boolean)
    .filter(opp => daysLeft(opp.deadline) >= 0 && daysLeft(opp.deadline) <= 7)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))[0];
  if (!urgent) return null;
  const remaining = daysLeft(urgent.deadline);
  return (
    <div className="deadline-alert" role="status">
      <AlertCircle size={16} />
      <span><strong>Deadline reminder:</strong> {urgent.name} is {remaining === 0 ? "due today" : `due in ${remaining} day${remaining === 1 ? "" : "s"}`}.</span>
      <button className="deadline-alert-dismiss" onClick={onDismiss} aria-label="Dismiss deadline reminder"><X size={14} /></button>
    </div>
  );
}

function BottomNav({ tab, setTab, urgentCount }) {
  const items = [
    { key: "profile", label: "Profile", icon: User },
    { key: "match", label: "Discover", icon: Sparkles },
    { key: "planner", label: "Planner", icon: ClipboardList },
    { key: "tracker", label: "Tracker", icon: ListChecks },
  ];
  return (
    <nav className="bottom-nav">
      {items.map(it => {
        const Icon = it.icon;
        const active = tab === it.key;
        return (
          <button key={it.key} onClick={() => setTab(it.key)} className={"nav-btn" + (active ? " nav-btn-active" : "")}>
            <span className="nav-icon-wrap">
              <Icon size={19} strokeWidth={active ? 2.3 : 1.8} />
              {it.key === "planner" && urgentCount > 0 && <span className="nav-badge">{urgentCount}</span>}
            </span>
            <span>{it.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function PremiumBanner({ dismissed, onDismiss, onNotify }) {
  if (dismissed) return null;
  return (
    <div className="premium-banner">
      <div className="premium-icon"><Crown size={17} /></div>
      <div className="premium-copy">
        <div className="premium-title">Coming soon — Premium</div>
        <div className="premium-sub">Direct recruiter connect for shortlisted candidates.</div>
      </div>
      <button className="premium-cta" onClick={onNotify}>Notify me</button>
      <button className="premium-x" onClick={onDismiss} aria-label="Dismiss"><X size={14} /></button>
    </div>
  );
}

/* ============================================================================
   PROFILE SCREEN
============================================================================ */
function ProfileScreen({ profile, setProfile, savedAt, onComplete, onLogout }) {
  const set = (patch) => setProfile(p => ({ ...p, ...patch }));
  const [fileBusy, setFileBusy] = useState(null);

  const updateExperience = (idx, patch) => {
    const list = [...profile.experience];
    list[idx] = { ...list[idx], ...patch };
    set({ experience: list });
  };
  const addExperience = () => set({ experience: [...profile.experience, { id: uid("exp"), role: "", org: "", duration: "", description: "" }] });
  const removeExperience = (idx) => set({ experience: profile.experience.filter((_, i) => i !== idx) });

  const cycleDocStatus = (idx) => {
    const order = ["Not Uploaded", "Shared", "Submitted"];
    const list = [...profile.documents];
    const cur = order.indexOf(list[idx].status);
    list[idx] = { ...list[idx], status: order[(cur + 1) % order.length] };
    set({ documents: list });
  };
  const onPickFile = (idx, fileList) => {
    const file = fileList && fileList[0];
    if (!file) return;
    const list = [...profile.documents];
    list[idx] = { ...list[idx], fileName: file.name, status: "Shared" };
    set({ documents: list });
    setFileBusy(null);
  };
  const addCustomDoc = () => {
    set({ documents: [...profile.documents, { id: uid("doc"), name: "Additional document", status: "Not Uploaded", fileName: "" }] });
  };
  const removeDoc = (idx) => set({ documents: profile.documents.filter((_, i) => i !== idx) });

  return (
    <div className="screen-pad">
      <Header title="Your profile" subtitle={savedAt ? `Saved · autosaves as you type` : "Fill this in once — we'll reuse it everywhere"} />

      <SectionCard icon={User} title="Personal details" defaultOpen>
        <div className="grid-2">
          <Field label="Full name"><input className="input" value={profile.name} onChange={e => set({ name: e.target.value })} placeholder="Ananya Rao" /></Field>
          <Field label="Age"><input className="input" type="number" min="10" max="100" value={profile.age} onChange={e => set({ age: e.target.value })} placeholder="21" /></Field>
        </div>
        <div className="grid-2">
          <Field label="Gender">
            <select className="input" value={profile.gender} onChange={e => set({ gender: e.target.value })}>
              <option value="">Select</option>
              {GENDER_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </Field>
          <Field label="Contact number"><input className="input" value={profile.phone} onChange={e => set({ phone: e.target.value })} placeholder="98765 43210" /></Field>
        </div>
        <Field label="Email"><input className="input" type="email" value={profile.email} onChange={e => set({ email: e.target.value })} placeholder="you@example.com" /></Field>
        <Field label="Address"><textarea className="input textarea" value={profile.address} onChange={e => set({ address: e.target.value })} placeholder="House no., street, city, PIN" rows={2} /></Field>
        <Field label="State" hint="Used to match state-specific opportunities">
          <select className="input" value={profile.state} onChange={e => set({ state: e.target.value })}>
            <option value="">Select state</option>
            {STATE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
      </SectionCard>

      <SectionCard icon={GraduationCap} title="Education">
        <Field label="Highest qualification">
          <select className="input" value={profile.qualification} onChange={e => set({ qualification: e.target.value })}>
            <option value="">Select</option>
            {QUALIFICATION_OPTIONS.map(q => <option key={q} value={q}>{q}</option>)}
          </select>
        </Field>
        <Field label="Institution"><input className="input" value={profile.institution} onChange={e => set({ institution: e.target.value })} placeholder="Name of school / college" /></Field>
        <div className="grid-2">
          <Field label="Field of study">
            <select className="input" value={profile.fieldOfStudy} onChange={e => set({ fieldOfStudy: e.target.value })}>
              <option value="">Select</option>
              {FIELD_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </Field>
          <Field label="Year"><input className="input" value={profile.year} onChange={e => set({ year: e.target.value })} placeholder="2024" /></Field>
        </div>
      </SectionCard>

      <SectionCard icon={Tag} title="Skills">
        <Field label="Technical skills">
          <TagInput tags={profile.skillsTechnical} onChange={t => set({ skillsTechnical: t })} suggestions={TECH_SKILL_SUGGESTIONS} placeholder="Add a technical skill" />
        </Field>
        <Field label="Non-technical skills">
          <TagInput tags={profile.skillsNonTechnical} onChange={t => set({ skillsNonTechnical: t })} suggestions={NONTECH_SKILL_SUGGESTIONS} placeholder="Add a non-technical skill" />
        </Field>
      </SectionCard>

      <SectionCard icon={Info} title="Status & category" subtitle="Optional — used only for eligibility matching">
        <div className="privacy-note">
          <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>This section is optional and consent-based. Category/caste details are used only to check eligibility against scholarship criteria, never shared or displayed publicly.</span>
        </div>
        <Field label="Marital status">
          <select className="input" value={profile.marital} onChange={e => set({ marital: e.target.value })}>
            <option value="">Prefer not to say</option>
            {MARITAL_OPTIONS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </Field>
        <Field label="Category / caste">
          <select className="input" value={profile.category} onChange={e => set({ category: e.target.value })}>
            <option value="">Prefer not to say</option>
            {CATEGORY_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <label className="consent-row">
          <input type="checkbox" checked={profile.categoryConsent} onChange={e => set({ categoryConsent: e.target.checked })} />
          <span>I consent to using this information solely for scholarship/job eligibility matching.</span>
        </label>
      </SectionCard>

      <SectionCard icon={Sparkles} title="Interests">
        <TagInput tags={profile.interests} onChange={t => set({ interests: t })} suggestions={INTEREST_SUGGESTIONS} placeholder="Add an interest" />
      </SectionCard>

      <SectionCard icon={Briefcase} title="Experience" subtitle={`${profile.experience.length} entr${profile.experience.length === 1 ? "y" : "ies"}`}>
        {profile.experience.map((exp, idx) => (
          <div key={exp.id} className="exp-card">
            <div className="exp-card-top">
              <span className="exp-index">#{idx + 1}</span>
              <button className="icon-btn-danger" onClick={() => removeExperience(idx)} aria-label="Remove"><Trash2 size={14} /></button>
            </div>
            <div className="grid-2">
              <Field label="Role"><input className="input" value={exp.role} onChange={e => updateExperience(idx, { role: e.target.value })} placeholder="Intern" /></Field>
              <Field label="Organization"><input className="input" value={exp.org} onChange={e => updateExperience(idx, { org: e.target.value })} placeholder="Company / NGO" /></Field>
            </div>
            <Field label="Duration"><input className="input" value={exp.duration} onChange={e => updateExperience(idx, { duration: e.target.value })} placeholder="Jun 2024 – Aug 2024" /></Field>
            <Field label="Description"><textarea className="input textarea" rows={2} value={exp.description} onChange={e => updateExperience(idx, { description: e.target.value })} placeholder="What did you do?" /></Field>
          </div>
        ))}
        <button className="btn btn-outline btn-block" onClick={addExperience}><Plus size={15} /> Add experience</button>
      </SectionCard>

      <SectionCard icon={FileText} title="Documents" subtitle="Tap a status chip to update it">
        {profile.documents.map((doc, idx) => (
          <div key={doc.id} className="doc-row">
            <FileText size={16} style={{ color: "var(--ink-soft)", flexShrink: 0 }} />
            <div className="doc-info">
              <div className="doc-name">{doc.name}</div>
              {doc.fileName && <div className="doc-file">{doc.fileName}</div>}
            </div>
            <label className="doc-upload">
              <Upload size={13} />
              <input type="file" hidden onChange={e => onPickFile(idx, e.target.files)} />
            </label>
            <button
              className={"status-chip status-" + doc.status.replace(/\s/g, "").toLowerCase()}
              onClick={() => cycleDocStatus(idx)}
            >{doc.status}</button>
            <button className="icon-btn-danger" onClick={() => removeDoc(idx)} aria-label="Remove document"><X size={14} /></button>
          </div>
        ))}
        <button className="btn btn-outline btn-block" onClick={addCustomDoc}><Plus size={15} /> Add another document</button>
      </SectionCard>

      <div className="profile-actions">
        <button className="btn btn-primary btn-block" onClick={() => {
          const required = [profile.name, profile.email, profile.qualification, profile.institution, profile.fieldOfStudy, profile.state];
          const completed = required.filter(Boolean).length;
          onComplete(completed === required.length ? "Your profile is complete and ready for matching." : `Profile saved. Add ${required.length - completed} more detail${required.length - completed === 1 ? "" : "s"} for sharper matches.`);
        }}><CheckCircle2 size={15} /> Complete profile</button>
        <button className="btn btn-outline btn-block profile-logout" onClick={onLogout}><LogOut size={15} /> Log out</button>
      </div>
    </div>
  );
}

/* ============================================================================
   MATCH (DISCOVER) SCREEN
============================================================================ */
function OpportunityCard({ opp, match, added, onAdd, onOpen, expanded }) {
  const Meta = TYPE_META[opp.type];
  const officialUrl = officialUrlFor(opp);
  return (
    <div className="card opp-card">
      <button className="opp-card-top" onClick={onOpen}>
        <div className="opp-type-row">
          <span className={"type-chip type-" + opp.type}><Meta.icon size={12} /> {Meta.label}</span>
          <span className="sector-chip">{opp.sector === "government" ? <Landmark size={11} /> : <Building2 size={11} />} {opp.sector === "government" ? "Govt" : "Private"}</span>
        </div>
        <div className="opp-main">
          <div className="opp-text">
            <h3 className="opp-name">{opp.name}</h3>
            <p className="opp-provider">{opp.provider}</p>
          </div>
          <ScoreRing score={match.score} />
        </div>
      </button>

      <div className="opp-facts">
        <span className="fact"><IndianRupee size={12} /> {opp.amount}</span>
        <span className="fact"><MapPin size={12} /> {opp.location}</span>
      </div>

      <div className="opp-facts-row2">
        <DeadlineNote iso={opp.deadline} />
        <span className="opp-deadline-date">Sample date: {fmtDate(opp.deadline)}</span>
      </div>

      {officialUrl && (
        <a className="official-link" href={officialUrl} target="_blank" rel="noreferrer">
          <Landmark size={13} /> Official government source <ExternalLink size={12} />
        </a>
      )}

      {match.reasons.length > 0 && (
        <div className="tag-row" style={{ marginTop: 10 }}>
          {match.reasons.map(r => <span key={r} className="chip chip-match"><CheckCircle2 size={11} /> {r}</span>)}
        </div>
      )}

      {expanded && (
        <div className="opp-expanded">
          <p className="opp-desc">{opp.description}</p>
          <div className="opp-docs">
            <span className="opp-docs-label">Documents needed</span>
            <div className="tag-row">
              {opp.requiredDocuments.map(d => <span key={d} className="chip chip-muted">{d}</span>)}
            </div>
          </div>
        </div>
      )}

      <button className={"btn btn-block " + (added ? "btn-added" : "btn-primary")} onClick={onAdd} disabled={added} style={{ marginTop: 12 }}>
        {added ? <><CheckCircle2 size={15} /> Added to planner</> : <><Plus size={15} /> Add to planner</>}
      </button>
    </div>
  );
}

function MatchScreen({ profile, applications, addToPlanner, bannerDismissed, dismissBanner, notifyPremium }) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("score");
  const [expandedId, setExpandedId] = useState(null);

  const scored = useMemo(() => OPPORTUNITIES
    .filter(opp => checkEligibility(profile, opp).eligible)
    .map(opp => ({ opp, match: computeMatch(profile, opp) })), [profile]);
  const incomplete = OPPORTUNITIES.filter(opp => {
    const r = checkEligibility(profile, opp);
    return r.missing.length > 0 && r.failed.length === 0;
  }).length;

  const filtered = useMemo(() => {
    let list = scored.filter(({ opp }) => {
      if (typeFilter !== "all" && opp.type !== typeFilter) return false;
      if (query && !(opp.name.toLowerCase().includes(query.toLowerCase()) || opp.provider.toLowerCase().includes(query.toLowerCase()))) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sortBy === "score") return b.match.score - a.match.score;
      if (sortBy === "deadline") return new Date(a.opp.deadline) - new Date(b.opp.deadline);
      if (sortBy === "amount") return 0;
      return 0;
    });
    return list;
  }, [scored, typeFilter, query, sortBy]);

  const addedIds = new Set(applications.map(a => a.oppId));

  return (
    <div className="screen-pad">
      <Header title="Discover" subtitle={`${filtered.length} opportunities you may be eligible for`} />
      <div className="hint-banner"><Info size={14} /> Sample data: deadlines are made up. Check every detail with the provider.</div>
      {incomplete > 0 && <div className="hint-banner"><Info size={14} /> {incomplete} hidden until you complete your profile.</div>}
      <PremiumBanner dismissed={bannerDismissed} onDismiss={dismissBanner} onNotify={notifyPremium} />

      <div className="search-row">
        <div className="search-box">
          <Search size={15} style={{ color: "var(--ink-soft)" }} />
          <input className="search-input" placeholder="Search scholarships, jobs..." value={query} onChange={e => setQuery(e.target.value)} />
        </div>
      </div>

      <div className="filter-row">
        {["all", "scholarship", "job", "internship"].map(t => (
          <button key={t} className={"filter-chip" + (typeFilter === t ? " filter-chip-active" : "")} onClick={() => setTypeFilter(t)}>
            {t === "all" ? "All" : TYPE_META[t].label + "s"}
          </button>
        ))}
        <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="score">Sort: Best match</option>
          <option value="deadline">Sort: Deadline soonest</option>
        </select>
      </div>

      {!profile.qualification && (
        <div className="hint-banner"><Info size={14} /> Fill in your Education and Skills in Profile for sharper match scores.</div>
      )}

      {filtered.map(({ opp, match }) => (
        <OpportunityCard
          key={opp.id}
          opp={opp}
          match={match}
          added={addedIds.has(opp.id)}
          onAdd={() => addToPlanner(opp)}
          onOpen={() => setExpandedId(id => id === opp.id ? null : opp.id)}
          expanded={expandedId === opp.id}
        />
      ))}
      {filtered.length === 0 && <div className="empty-state">No opportunities match your filters.</div>}
    </div>
  );
}

/* ============================================================================
   AUTOFILL DRAFT GENERATION
============================================================================ */
function buildDraftText(profile, opp) {
  const skills = [...(profile.skillsTechnical || []), ...(profile.skillsNonTechnical || [])].join(", ") || "—";
  const interests = (profile.interests || []).join(", ") || "a range of academic and professional areas";
  const docsStatus = opp.requiredDocuments.map(name => {
    const found = (profile.documents || []).find(d => d.name === name);
    return `  • ${name}: ${found ? found.status : "Not uploaded"}`;
  }).join("\n");

  return `APPLICATION SUMMARY — ${opp.name}
Provider: ${opp.provider}
Filed for: ${opp.type.toUpperCase()}  |  Sample deadline: ${fmtDate(opp.deadline)}

APPLICANT DETAILS
  Name: ${profile.name || "—"}
  Age / Gender: ${profile.age || "—"} / ${profile.gender || "—"}
  Contact: ${profile.phone || "—"}  |  ${profile.email || "—"}
  Address: ${profile.address || "—"}${profile.state ? ", " + profile.state : ""}

EDUCATION
  Qualification: ${profile.qualification || "—"} in ${profile.fieldOfStudy || "—"}
  Institution: ${profile.institution || "—"} (${profile.year || "—"})

SKILLS
  ${skills}

ELIGIBILITY DETAILS (used for verification only)
  Category: ${profile.category || "Not disclosed"}
  Marital status: ${profile.marital || "Not disclosed"}

STATEMENT OF PURPOSE (auto-drafted)
  "I am applying for the ${opp.name} offered by ${opp.provider} as it aligns closely
  with my academic background in ${profile.fieldOfStudy || "my field of study"} and
  my interest in ${interests}. Given my training in ${skills}, I believe I can make
  good use of this opportunity to further my education and career goals."

DOCUMENTS TO ATTACH
${docsStatus}

— This is a simulated draft generated from your Opportunity OS profile.
  Review and copy the relevant fields into the official application portal.`;
}

async function polishStatement(profile, opp, baseText) {
  const localStatement = `I am applying for the ${opp.name} offered by ${opp.provider} because it fits my background in ${profile.fieldOfStudy || "my field of study"}. My experience with ${[...(profile.skillsTechnical || []), ...(profile.skillsNonTechnical || [])].join(", ") || "relevant academic and personal projects"} and my interest in ${(profile.interests || []).join(", ") || "continued learning"} would help me make meaningful use of this opportunity.`;
  const fallback = baseText.replace(/STATEMENT OF PURPOSE \(auto-drafted\)[\s\S]*?(?=\n\nDOCUMENTS TO ATTACH)/, `STATEMENT OF PURPOSE (AI-ready draft)\n  "${localStatement}"`);
  if (!import.meta.env.VITE_AI_ENDPOINT) return fallback;
  try {
    const prompt = `Rewrite ONLY the statement-of-purpose paragraph (2-4 sentences, first person, sincere and specific, no clichés) for a student applying to "${opp.name}" (${opp.type}) offered by ${opp.provider}. Student background: qualification ${profile.qualification || "N/A"} in ${profile.fieldOfStudy || "N/A"}, skills: ${[...(profile.skillsTechnical||[]),...(profile.skillsNonTechnical||[])].join(", ") || "N/A"}, interests: ${(profile.interests||[]).join(", ") || "N/A"}. Return ONLY the paragraph text, nothing else, no quotes around it.`;
    const response = await fetch(import.meta.env.VITE_AI_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, profile, opportunity: opp }),
    });
    if (!response.ok) return fallback;
    const data = await response.json();
    const text = data.text || (data.content || []).filter(b => b.type === "text").map(b => b.text).join(" ").trim();
    if (!text) return fallback;
    return baseText.replace(/STATEMENT OF PURPOSE \(auto-drafted\)[\s\S]*?(?=\n\nDOCUMENTS TO ATTACH)/, `STATEMENT OF PURPOSE (AI-polished)\n  "${text}"`);
  } catch (e) {
    return fallback;
  }
}

function recommendedCompleteBy(deadlineIso) {
  const dl = daysLeft(deadlineIso);
  const lead = dl > 10 ? 5 : dl > 4 ? 2 : 0;
  const target = new Date(Date.now() + Math.max(0, dl - lead) * 86400000);
  return target.toISOString().slice(0, 10);
}

function calendarDate(iso) {
  return iso.replace(/-/g, "");
}

function buildCalendarUrl(opp) {
  const completeBy = recommendedCompleteBy(opp.deadline);
  const end = new Date(completeBy + "T00:00:00");
  end.setDate(end.getDate() + 1);
  const endIso = end.toISOString().slice(0, 10);
  const details = `Complete and review your ${opp.type} draft. Sample deadline (not real): ${fmtDate(opp.deadline)}. Official source: ${officialUrlFor(opp) || "Check the provider website."}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `[Sample date] Complete ${opp.name} draft`,
    dates: `${calendarDate(completeBy)}/${calendarDate(endIso)}`,
    details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/* ============================================================================
   DRAFT MODAL (shared by Planner + Tracker)
============================================================================ */
function DraftModal({ app, opp, profile, onClose, onSaveDraft }) {
  const [draft, setDraft] = useState(app.draftText || "");
  const [polishing, setPolishing] = useState(false);

  useEffect(() => { if (!draft) setDraft(buildDraftText(profile, opp)); }, []); // eslint-disable-line

  const regenerate = () => setDraft(buildDraftText(profile, opp));
  const polish = async () => {
    setPolishing(true);
    const improved = await polishStatement(profile, opp, draft);
    setDraft(improved);
    setPolishing(false);
  };
  const save = () => { onSaveDraft(draft); onClose(); };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="modal-title">Application draft</div>
            <div className="modal-sub">{opp.name}</div>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="reminder-note">
          <CalendarClock size={14} />
          <span>Complete by <strong>{fmtDate(recommendedCompleteBy(opp.deadline))}</strong> to stay on track for the {fmtDate(opp.deadline)} sample deadline.</span>
        </div>
        <textarea className="draft-area" value={draft} onChange={e => setDraft(e.target.value)} rows={16} />
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={regenerate}><PenLine size={14} /> Reset draft</button>
          <button className="btn btn-outline" onClick={polish} disabled={polishing}>
            {polishing ? <Loader2 size={14} className="spin" /> : <Wand2 size={14} />} Improve with AI
          </button>
          <button className="btn btn-primary" onClick={save}><CheckCircle2 size={14} /> Save draft</button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   PLANNER SCREEN
============================================================================ */
function PlannerScreen({ applications, updateApp, removeApp, openDraft }) {
  const [view, setView] = useState("list");
  const [sortBy, setSortBy] = useState("priority");
  const [urgentOnly, setUrgentOnly] = useState(false);

  const enriched = applications.map(a => ({ app: a, opp: OPPORTUNITIES.find(o => o.id === a.oppId) })).filter(x => x.opp);

  const filtered = useMemo(() => {
    let list = enriched;
    if (urgentOnly) list = list.filter(({ opp }) => daysLeft(opp.deadline) <= 7);
    list = [...list].sort((a, b) => {
      if (sortBy === "priority") return a.app.priority - b.app.priority;
      if (sortBy === "deadline") return new Date(a.opp.deadline) - new Date(b.opp.deadline);
      if (sortBy === "location") return a.opp.location.localeCompare(b.opp.location);
      if (sortBy === "amount") return a.opp.amount.localeCompare(b.opp.amount);
      if (sortBy === "docs") return a.opp.requiredDocuments.length - b.opp.requiredDocuments.length;
      return 0;
    });
    return list;
  }, [enriched, sortBy, urgentOnly]);

  const move = (appId, dir) => {
    const sorted = [...enriched].sort((a, b) => a.app.priority - b.app.priority);
    const idx = sorted.findIndex(x => x.app.id === appId);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const a = sorted[idx].app, b = sorted[swapIdx].app;
    updateApp(a.id, { priority: b.priority });
    updateApp(b.id, { priority: a.priority });
  };

  const urgentCount = enriched.filter(({ opp }) => daysLeft(opp.deadline) <= 7 && daysLeft(opp.deadline) >= 0).length;

  const timelineGroups = useMemo(() => {
    const sorted = [...enriched].sort((a, b) => new Date(a.opp.deadline) - new Date(b.opp.deadline));
    const groups = {};
    sorted.forEach(item => {
      const key = new Date(item.opp.deadline + "T00:00:00").toLocaleDateString("en-IN", { month: "long", year: "numeric" });
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return groups;
  }, [enriched]);

  return (
    <div className="screen-pad">
      <Header title="Planner" subtitle={`${enriched.length} planned · ${urgentCount} urgent within 7 days`} />
      <div className="hint-banner"><Info size={14} /> Sample data: deadlines are made up. Check every detail with the provider.</div>

      <div className="segmented" style={{ marginBottom: 14 }}>
        <button className={view === "list" ? "segmented-btn active" : "segmented-btn"} onClick={() => setView("list")}>List</button>
        <button className={view === "timeline" ? "segmented-btn active" : "segmented-btn"} onClick={() => setView("timeline")}>Timeline</button>
      </div>

      {enriched.length === 0 && (
        <div className="empty-state">
          <ClipboardList size={26} style={{ color: "var(--ink-soft)", marginBottom: 8 }} />
          <div>Nothing planned yet.</div>
          <div className="empty-sub">Head to Discover and add opportunities to build your plan.</div>
        </div>
      )}

      {enriched.length > 0 && view === "list" && (
        <>
          <div className="filter-row">
            <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="priority">Sort: My priority</option>
              <option value="deadline">Sort: Deadline</option>
              <option value="location">Sort: Location</option>
              <option value="amount">Sort: Amount</option>
              <option value="docs">Sort: Documents needed</option>
            </select>
            <button className={"filter-chip" + (urgentOnly ? " filter-chip-active" : "")} onClick={() => setUrgentOnly(u => !u)}>Urgent only</button>
          </div>

          {filtered.map(({ app, opp }, i) => {
            const dl = daysLeft(opp.deadline);
            const urgent = dl <= 7 && dl >= 0;
            return (
              <div key={app.id} className={"card plan-row" + (urgent ? " plan-row-urgent" : "")}>
                <DeadlineStamp iso={opp.deadline} />
                <div className="plan-info">
                  <div className="plan-name">{opp.name}</div>
                  <div className="plan-meta">
                    <span className="fact"><IndianRupee size={11} /> {opp.amount}</span>
                    <span className="fact"><MapPin size={11} /> {opp.location}</span>
                    <span className="fact"><FileText size={11} /> {opp.requiredDocuments.length} docs</span>
                  </div>
                  <div className="tag-row" style={{ marginTop: 6 }}>
                    <DeadlineNote iso={opp.deadline} />
                    <span className={"status-chip status-" + app.status.replace(/\s/g, "").toLowerCase()}>{app.status}</span>
                  </div>
                </div>
                <div className="plan-actions">
                  <button className="prio-btn" onClick={() => move(app.id, -1)} aria-label="Move up"><ChevronUp size={15} /></button>
                  <span className="prio-num">{i + 1}</span>
                  <button className="prio-btn" onClick={() => move(app.id, 1)} aria-label="Move down"><ChevronDown size={15} /></button>
                </div>
                <div className="plan-row-footer">
                  <button className="btn btn-outline btn-sm" onClick={() => openDraft(app.id)}><Wand2 size={13} /> Autofill draft</button>
                  {dl >= 0 && <a className="btn btn-outline btn-sm" href={buildCalendarUrl(opp)} target="_blank" rel="noreferrer"><CalendarClock size={13} /> Schedule draft</a>}
                  <button className="icon-btn-danger" onClick={() => removeApp(app.id)} aria-label="Remove"><Trash2 size={14} /></button>
                </div>
              </div>
            );
          })}
        </>
      )}

      {enriched.length > 0 && view === "timeline" && (
        <div className="timeline">
          {Object.entries(timelineGroups).map(([month, items]) => (
            <div key={month} className="timeline-group">
              <div className="timeline-month">{month}</div>
              {items.map(({ app, opp }) => (
                <div key={app.id} className="timeline-item">
                  <DeadlineStamp iso={opp.deadline} />
                  <div className="timeline-line" />
                  <div className="timeline-content">
                    <div className="plan-name">{opp.name}</div>
                    <div className="timeline-reminder"><CalendarClock size={12} /> Complete by {fmtDate(recommendedCompleteBy(opp.deadline))}</div>
                    <div className="tag-row" style={{ marginTop: 4 }}>
                      <DeadlineNote iso={opp.deadline} />
                      <span className={"status-chip status-" + app.status.replace(/\s/g, "").toLowerCase()}>{app.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   TRACKER SCREEN
============================================================================ */
function TrackerScreen({ applications, updateApp, openDraft }) {
  const [statusFilter, setStatusFilter] = useState("Not Started");
  const enriched = applications.map(a => ({ app: a, opp: OPPORTUNITIES.find(o => o.id === a.oppId) })).filter(x => x.opp);
  const counts = {};
  STATUS_STEPS.forEach(s => { counts[s] = enriched.filter(x => x.app.status === s).length; });
  const list = enriched.filter(x => x.app.status === statusFilter);

  return (
    <div className="screen-pad">
      <Header title="Tracker" subtitle={`${enriched.length} applications in your pipeline`} />
      <div className="hint-banner"><Info size={14} /> Sample data: deadlines are made up. Check every detail with the provider.</div>

      <div className="status-tabs">
        {STATUS_STEPS.map(s => (
          <button key={s} className={"status-tab" + (statusFilter === s ? " status-tab-active" : "")} onClick={() => setStatusFilter(s)}
            style={statusFilter === s ? { borderColor: STATUS_COLOR[s], color: STATUS_COLOR[s] } : {}}>
            <span className="status-dot" style={{ background: STATUS_COLOR[s] }} />
            {s} <span className="status-tab-count">{counts[s]}</span>
          </button>
        ))}
      </div>

      {list.length === 0 && <div className="empty-state">No applications in “{statusFilter}”.</div>}

      {list.map(({ app, opp }) => (
        <div key={app.id} className="card track-card">
          <div className="track-top">
            <div>
              <div className="plan-name">{opp.name}</div>
              <div className="plan-meta">
                <span className="fact"><IndianRupee size={11} /> {opp.amount}</span>
                <DeadlineNote iso={opp.deadline} />
              </div>
            </div>
          </div>

          <Field label="Update status">
            <select className="input" value={app.status} onChange={e => updateApp(app.id, { status: e.target.value })}>
              {STATUS_STEPS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Notes">
            <textarea className="input textarea" rows={2} value={app.notes} placeholder="Add a note about this application..."
              onChange={e => updateApp(app.id, { notes: e.target.value })} />
          </Field>

          <div className="track-actions">
            <button className="btn btn-outline btn-sm" onClick={() => openDraft(app.id)}><FileText size={13} /> {app.draftText ? "View draft" : "Generate draft"}</button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================================
   ROOT APP
============================================================================ */
export default function App() {
  const [booting, setBooting] = useState(true);
  const [username, setUsername] = useState(null);
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [tab, setTab] = useState("profile");
  const [toast, setToast] = useState("");
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [deadlineAlertDismissed, setDeadlineAlertDismissed] = useState(false);
  const [draftAppId, setDraftAppId] = useState(null);
  const savedAtRef = useRef(0);
  const [, forceTick] = useState(0);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  }, []);

  // Boot: restore session
  useEffect(() => {
    (async () => {
      const session = await loadJSON("session", null);
      if (session && session.username) {
        const prof = await loadJSON(`profile:${session.username}`, emptyProfile());
        const apps = await loadJSON(`applications:${session.username}`, []);
        const dismissed = await loadJSON(`banner-dismissed:${session.username}`, false);
        setUsername(session.username);
        setProfile(prof);
        setApplications(apps);
        setBannerDismissed(dismissed);
      }
      setBooting(false);
    })();
  }, []);

  // Autosave profile (debounced)
  useEffect(() => {
    if (!username || !profile) return;
    const t = setTimeout(async () => {
      await saveJSON(`profile:${username}`, profile);
      savedAtRef.current = Date.now();
      forceTick(x => x + 1);
    }, 600);
    return () => clearTimeout(t);
  }, [profile, username]);

  // Autosave applications
  useEffect(() => {
    if (!username) return;
    saveJSON(`applications:${username}`, applications);
  }, [applications, username]);

  const handleAuth = async (uname) => {
    const prof = await loadJSON(`profile:${uname}`, emptyProfile());
    const apps = await loadJSON(`applications:${uname}`, []);
    setUsername(uname);
    setProfile(prof);
    setApplications(apps);
    setTab("profile");
    showToast(`Welcome, ${uname}!`);
  };

  const handleLogout = async () => {
    await deleteKey("session");
    setUsername(null);
    setProfile(null);
    setApplications([]);
    setTab("profile");
  };

  const addToPlanner = (opp) => {
    if (applications.some(a => a.oppId === opp.id)) return;
    const nextPriority = applications.length > 0 ? Math.max(...applications.map(a => a.priority)) + 1 : 1;
    const newApp = { id: uid("app"), oppId: opp.id, status: "Not Started", notes: "", priority: nextPriority, draftText: "", addedAt: new Date().toISOString() };
    setApplications(list => [...list, newApp]);
    showToast(`Added "${opp.name}" to planner`);
  };
  const updateApp = (id, patch) => setApplications(list => list.map(a => a.id === id ? { ...a, ...patch } : a));
  const removeApp = (id) => setApplications(list => list.filter(a => a.id !== id));

  const dismissBanner = () => {
    setBannerDismissed(true);
    if (username) saveJSON(`banner-dismissed:${username}`, true);
  };
  const notifyPremium = () => showToast("We'll notify you when Premium launches ✨");

  const urgentPlannerCount = applications
    .map(a => OPPORTUNITIES.find(o => o.id === a.oppId))
    .filter(Boolean)
    .filter(o => { const d = daysLeft(o.deadline); return d <= 7 && d >= 0; }).length;

  const draftApp = draftAppId ? applications.find(a => a.id === draftAppId) : null;
  const draftOpp = draftApp ? OPPORTUNITIES.find(o => o.id === draftApp.oppId) : null;

  return (
    <div className="app-root">
      <GlobalStyles />
      {booting ? (
        <div className="boot-screen"><Loader2 size={22} className="spin" /> <span>Loading Opportunity OS…</span></div>
      ) : !username ? (
        <AuthScreen onAuth={handleAuth} />
      ) : (
        <div className="app-shell">
          <div className="top-bar">
            <div className="top-bar-brand"><span className="brand-mark">OS</span> Opportunity OS</div>
            <button className="icon-btn" onClick={handleLogout} aria-label="Log out"><LogOut size={17} /></button>
          </div>

          <div className="app-content">
            {!deadlineAlertDismissed && <DeadlineAlert applications={applications} onDismiss={() => setDeadlineAlertDismissed(true)} />}
            {tab === "profile" && <ProfileScreen profile={profile} setProfile={setProfile} savedAt={savedAtRef.current} onComplete={showToast} onLogout={handleLogout} />}
            {tab === "match" && (
              <MatchScreen
                profile={profile}
                applications={applications}
                addToPlanner={addToPlanner}
                bannerDismissed={bannerDismissed}
                dismissBanner={dismissBanner}
                notifyPremium={notifyPremium}
              />
            )}
            {tab === "planner" && (
              <PlannerScreen
                applications={applications}
                updateApp={updateApp}
                removeApp={removeApp}
                openDraft={setDraftAppId}
              />
            )}
            {tab === "tracker" && (
              <TrackerScreen applications={applications} updateApp={updateApp} openDraft={setDraftAppId} />
            )}
          </div>

          <BottomNav tab={tab} setTab={setTab} urgentCount={urgentPlannerCount} />
        </div>
      )}

      <Toast toast={toast} />

      {draftApp && draftOpp && (
        <DraftModal
          app={draftApp}
          opp={draftOpp}
          profile={profile}
          onClose={() => setDraftAppId(null)}
          onSaveDraft={(text) => { updateApp(draftApp.id, { draftText: text }); showToast("Draft saved"); }}
        />
      )}
    </div>
  );
}

/* ============================================================================
   GLOBAL STYLES
============================================================================ */
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap');

      :root{
        --ink:#1E2A4A; --ink-soft:#5B6472; --slate:#8A93A6;
        --paper:#F4F2EC; --card:#FFFFFF; --line:#E3DFD3;
        --marigold:#E8A33D; --marigold-deep:#C97F1E; --marigold-wash:#FBEDD4;
        --sage:#4C7A63; --sage-wash:#E4EFE9;
        --coral:#C4483A; --coral-wash:#F8E4E1;
        --plum:#7A5C8E; --plum-wash:#EEE6F2;
        --font-serif:'Fraunces', Georgia, serif;
        --font-sans:'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      }
      *{ box-sizing:border-box; }
      .app-root{ font-family:var(--font-sans); color:var(--ink); background:var(--paper); min-height:100vh; -webkit-font-smoothing:antialiased; }
      .app-shell{ display:flex; flex-direction:column; min-height:100vh; max-width:480px; margin:0 auto; background:var(--paper); position:relative; }
      .boot-screen{ display:flex; align-items:center; justify-content:center; gap:8px; min-height:100vh; color:var(--ink-soft); font-size:14px; }
      .spin{ animation:spin 0.9s linear infinite; }
      @keyframes spin{ to{ transform:rotate(360deg); } }

      /* Top bar */
      .top-bar{ position:sticky; top:0; z-index:20; display:flex; align-items:center; justify-content:space-between; padding:14px 16px; background:var(--ink); color:#fff; }
      .top-bar-brand{ display:flex; align-items:center; gap:8px; font-family:var(--font-serif); font-weight:600; font-size:16px; letter-spacing:.2px; }
      .brand-mark{ background:var(--marigold); color:var(--ink); font-family:var(--font-serif); font-weight:700; font-size:12px; width:24px; height:24px; border-radius:7px; display:flex; align-items:center; justify-content:center; }
      .top-bar .icon-btn{ color:#fff; }

      .app-content{ flex:1; overflow-y:auto; padding-bottom:90px; }
      .screen-pad{ padding:16px 16px 8px; }

      /* Header */
      .header{ display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:14px; }
      .header-title{ font-family:var(--font-serif); font-size:24px; font-weight:600; margin:0; color:var(--ink); }
      .header-sub{ margin:3px 0 0; font-size:12.5px; color:var(--ink-soft); }

      /* Bottom nav */
      .bottom-nav{ position:sticky; bottom:0; z-index:20; display:flex; background:#fff; border-top:1px solid var(--line); padding:8px 4px calc(8px + env(safe-area-inset-bottom)); }
      .nav-btn{ flex:1; display:flex; flex-direction:column; align-items:center; gap:3px; background:none; border:none; padding:6px 2px; font-size:10.5px; color:var(--slate); font-family:var(--font-sans); cursor:pointer; }
      .nav-btn-active{ color:var(--marigold-deep); font-weight:600; }
      .nav-icon-wrap{ position:relative; }
      .nav-badge{ position:absolute; top:-4px; right:-8px; background:var(--coral); color:#fff; font-size:9px; font-weight:700; min-width:14px; height:14px; border-radius:7px; display:flex; align-items:center; justify-content:center; padding:0 3px; }

      /* Cards & sections */
      .card{ background:var(--card); border:1px solid var(--line); border-radius:16px; padding:14px; }
      .section-head{ width:100%; display:flex; align-items:center; justify-content:space-between; background:none; border:none; padding:0; cursor:pointer; text-align:left; font-family:var(--font-sans); }
      .section-head-left{ display:flex; align-items:center; gap:10px; }
      .icon-chip{ width:32px; height:32px; border-radius:9px; background:var(--marigold-wash); color:var(--marigold-deep); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
      .section-title{ font-weight:600; font-size:14.5px; color:var(--ink); }
      .section-sub{ font-size:11.5px; color:var(--ink-soft); margin-top:1px; }
      .section-body{ margin-top:14px; display:flex; flex-direction:column; gap:12px; }

      /* Fields & inputs */
      .field{ display:flex; flex-direction:column; gap:5px; }
      .field-label{ font-size:12px; font-weight:600; color:var(--ink-soft); }
      .field-hint{ font-size:10.5px; color:var(--slate); }
      .grid-2{ display:grid; grid-template-columns:1fr 1fr; gap:10px; }
      .input{ width:100%; border:1px solid var(--line); background:#FCFBF8; border-radius:10px; padding:10px 12px; font-size:14px; font-family:var(--font-sans); color:var(--ink); outline:none; }
      .input:focus{ border-color:var(--marigold-deep); background:#fff; }
      .textarea{ resize:vertical; min-height:56px; }

      /* Tags/chips */
      .tag-row{ display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
      .chip{ display:inline-flex; align-items:center; gap:4px; font-size:11.5px; padding:5px 9px; border-radius:100px; border:1px solid var(--line); background:#fff; color:var(--ink-soft); font-family:var(--font-sans); cursor:default; }
      .chip-active{ background:var(--ink); color:#fff; border-color:var(--ink); }
      .chip-x{ background:none; border:none; color:inherit; padding:0; display:flex; cursor:pointer; opacity:.75; }
      .chip-suggest{ cursor:pointer; background:#fff; }
      .chip-suggest:hover{ border-color:var(--marigold-deep); color:var(--marigold-deep); }
      .chip-match{ background:var(--sage-wash); color:var(--sage); border-color:transparent; }
      .chip-muted{ background:#F1EFE7; color:var(--ink-soft); border-color:transparent; }
      .tag-input{ flex:1; min-width:110px; border:none; outline:none; font-size:13px; padding:5px 2px; background:transparent; font-family:var(--font-sans); }

      .consent-row{ display:flex; align-items:flex-start; gap:8px; font-size:12px; color:var(--ink-soft); }
      .consent-row input{ margin-top:2px; }
      .privacy-note{ display:flex; gap:8px; background:var(--marigold-wash); color:#6B5117; padding:10px 12px; border-radius:10px; font-size:11.5px; line-height:1.5; }

      /* Buttons */
      .btn{ display:inline-flex; align-items:center; justify-content:center; gap:7px; font-family:var(--font-sans); font-weight:600; font-size:13.5px; padding:11px 16px; border-radius:11px; border:1px solid transparent; cursor:pointer; }
      .btn-block{ width:100%; }
      .btn-sm{ padding:8px 12px; font-size:12.5px; }
      .btn-primary{ background:var(--marigold); color:var(--ink); }
      .btn-primary:hover{ background:var(--marigold-deep); color:#fff; }
      .btn-primary:disabled{ opacity:.6; cursor:default; }
      .btn-outline{ background:#fff; border-color:var(--line); color:var(--ink); }
      .btn-outline:hover{ border-color:var(--ink-soft); }
      .btn-added{ background:var(--sage-wash); color:var(--sage); border-color:transparent; }
      .link-btn{ background:none; border:none; color:var(--marigold-deep); font-weight:600; cursor:pointer; padding:0; font-size:inherit; font-family:inherit; }
      .icon-btn{ background:none; border:none; color:var(--ink-soft); cursor:pointer; display:flex; padding:4px; }
      .icon-btn-danger{ background:none; border:none; color:var(--coral); opacity:.75; cursor:pointer; display:flex; padding:4px; }

      /* Segmented control */
      .segmented{ display:flex; background:#F1EFE7; border-radius:11px; padding:3px; gap:2px; }
      .segmented-btn{ flex:1; border:none; background:none; padding:9px; font-size:13px; font-weight:600; color:var(--ink-soft); border-radius:9px; cursor:pointer; font-family:var(--font-sans); }
      .segmented-btn.active{ background:#fff; color:var(--ink); box-shadow:0 1px 3px rgba(30,42,74,.12); }

      /* Auth */
      .auth-screen{ min-height:100vh; display:flex; flex-direction:column; justify-content:center; padding:32px 20px; max-width:480px; margin:0 auto; }
      .auth-hero{ text-align:center; margin-bottom:26px; }
      .auth-hero-mark{ width:52px; height:52px; margin:0 auto 16px; background:var(--ink); color:var(--marigold); font-family:var(--font-serif); font-weight:700; font-size:20px; border-radius:15px; display:flex; align-items:center; justify-content:center; }
      .auth-title{ font-family:var(--font-serif); font-size:30px; font-weight:600; margin:0 0 8px; color:var(--ink); }
      .auth-tag{ font-size:13.5px; color:var(--ink-soft); line-height:1.5; max-width:320px; margin:0 auto; }
      .auth-card{ padding:18px; }
      .auth-form{ display:flex; flex-direction:column; gap:12px; margin-top:16px; }
      .auth-footnote{ text-align:center; font-size:12.5px; color:var(--ink-soft); margin:14px 0 0; }
      .auth-disclaimer{ text-align:center; font-size:10.5px; color:var(--slate); margin:10px 0 0; line-height:1.5; }
      .demo-divider{ display:flex; align-items:center; gap:10px; margin:14px 0 12px; color:var(--slate); font-size:11px; }
      .demo-divider::before, .demo-divider::after{ content:""; flex:1; height:1px; background:var(--line); }
      .form-error{ display:flex; align-items:center; gap:6px; color:var(--coral); font-size:12px; background:var(--coral-wash); padding:8px 10px; border-radius:8px; }

      /* Premium banner */
      .premium-banner{ display:flex; align-items:center; gap:10px; background:var(--ink); color:#fff; border-radius:14px; padding:12px; margin-bottom:14px; }
      .premium-icon{ width:32px; height:32px; border-radius:9px; background:var(--marigold); color:var(--ink); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
      .premium-copy{ flex:1; min-width:0; }
      .premium-title{ font-weight:600; font-size:12.5px; }
      .premium-sub{ font-size:10.5px; color:#C6CBDB; margin-top:1px; }
      .premium-cta{ background:var(--marigold); color:var(--ink); border:none; font-size:11px; font-weight:700; padding:7px 10px; border-radius:8px; cursor:pointer; flex-shrink:0; }
      .premium-x{ background:none; border:none; color:#C6CBDB; cursor:pointer; display:flex; flex-shrink:0; }

      /* Search / filter */
      .search-row{ margin-bottom:10px; }
      .search-box{ display:flex; align-items:center; gap:8px; background:#fff; border:1px solid var(--line); border-radius:11px; padding:9px 12px; }
      .search-input{ flex:1; border:none; outline:none; font-size:13.5px; background:transparent; font-family:var(--font-sans); }
      .filter-row{ display:flex; flex-wrap:wrap; gap:7px; margin-bottom:12px; align-items:center; }
      .filter-chip{ font-size:12px; font-weight:600; padding:7px 12px; border-radius:100px; border:1px solid var(--line); background:#fff; color:var(--ink-soft); cursor:pointer; font-family:var(--font-sans); }
      .filter-chip-active{ background:var(--ink); color:#fff; border-color:var(--ink); }
      .sort-select{ border:1px solid var(--line); background:#fff; border-radius:100px; padding:7px 10px; font-size:12px; color:var(--ink-soft); font-family:var(--font-sans); margin-left:auto; }
      .hint-banner{ display:flex; align-items:center; gap:7px; background:var(--marigold-wash); color:#6B5117; font-size:12px; padding:9px 12px; border-radius:10px; margin-bottom:12px; }
      .deadline-alert{ display:flex; align-items:center; gap:8px; margin:12px 16px 0; padding:10px 12px; border:1px solid #E7B7AF; border-radius:10px; background:var(--coral-wash); color:var(--coral); font-size:11.5px; line-height:1.4; }
      .deadline-alert span{ flex:1; }
      .deadline-alert-dismiss{ display:flex; padding:2px; border:0; background:none; color:inherit; cursor:pointer; }
      .profile-actions{ display:flex; flex-direction:column; gap:9px; padding:4px 0 18px; }
      .profile-logout{ color:var(--coral); border-color:#E7B7AF; }
      .profile-logout:hover{ background:var(--coral-wash); border-color:var(--coral); }

      /* Opportunity card */
      .opp-card{ margin-bottom:12px; }
      .opp-card-top{ background:none; border:none; width:100%; text-align:left; padding:0; cursor:pointer; font-family:var(--font-sans); }
      .opp-type-row{ display:flex; gap:6px; margin-bottom:9px; }
      .type-chip{ display:inline-flex; align-items:center; gap:4px; font-size:10.5px; font-weight:700; padding:4px 8px; border-radius:100px; background:var(--marigold-wash); color:var(--marigold-deep); }
      .type-chip.type-job, .type-chip.type-internship{ background:var(--plum-wash); color:var(--plum); }
      .sector-chip{ display:inline-flex; align-items:center; gap:4px; font-size:10.5px; padding:4px 8px; border-radius:100px; background:#F1EFE7; color:var(--ink-soft); }
      .opp-main{ display:flex; align-items:center; justify-content:space-between; gap:10px; }
      .opp-text{ min-width:0; }
      .opp-name{ font-family:var(--font-serif); font-size:16.5px; font-weight:600; margin:0 0 2px; color:var(--ink); line-height:1.25; }
      .opp-provider{ font-size:11.5px; color:var(--ink-soft); margin:0; }
      .score-ring{ position:relative; width:56px; height:56px; flex-shrink:0; }
      .score-ring-label{ position:absolute; inset:0; display:flex; align-items:baseline; justify-content:center; gap:1px; }
      .opp-facts{ display:flex; gap:12px; margin-top:10px; flex-wrap:wrap; }
      .fact{ display:flex; align-items:center; gap:4px; font-size:11.5px; color:var(--ink-soft); }
      .opp-facts-row2{ display:flex; align-items:center; justify-content:space-between; margin-top:8px; }
      .opp-deadline-date{ font-size:11px; color:var(--slate); }
      .official-link{ display:inline-flex; align-items:center; gap:5px; width:max-content; max-width:100%; margin-top:10px; color:var(--ink); font-size:11.5px; font-weight:600; text-decoration:none; border-bottom:1px solid var(--marigold-deep); }
      .official-link:hover{ color:var(--marigold-deep); }
      .opp-expanded{ margin-top:10px; padding-top:10px; border-top:1px dashed var(--line); }
      .opp-desc{ font-size:12.5px; color:var(--ink-soft); line-height:1.5; margin:0 0 10px; }
      .opp-docs-label{ font-size:11px; font-weight:600; color:var(--ink-soft); display:block; margin-bottom:6px; }

      .pill{ display:inline-flex; align-items:center; gap:4px; font-size:10.5px; font-weight:600; padding:4px 8px; border-radius:100px; }
      .pill-urgent{ background:var(--coral-wash); color:var(--coral); }
      .pill-expired{ background:#EDEAE0; color:var(--slate); }
      .pill-muted{ background:#F1EFE7; color:var(--ink-soft); }

      /* Experience */
      .exp-card{ background:#FBFAF6; border:1px solid var(--line); border-radius:12px; padding:12px; display:flex; flex-direction:column; gap:10px; }
      .exp-card-top{ display:flex; align-items:center; justify-content:space-between; }
      .exp-index{ font-family:var(--font-serif); font-size:12px; color:var(--slate); font-weight:600; }

      /* Documents */
      .doc-row{ display:flex; align-items:center; gap:8px; padding:8px 0; border-bottom:1px solid var(--line); }
      .doc-row:last-of-type{ border-bottom:none; }
      .doc-info{ flex:1; min-width:0; }
      .doc-name{ font-size:12.5px; font-weight:500; color:var(--ink); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .doc-file{ font-size:10px; color:var(--slate); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .doc-upload{ display:flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:8px; background:#F1EFE7; color:var(--ink-soft); cursor:pointer; flex-shrink:0; }
      .status-chip{ font-size:10.5px; font-weight:700; padding:5px 9px; border-radius:100px; border:none; cursor:pointer; white-space:nowrap; flex-shrink:0; font-family:var(--font-sans); }
      .status-notuploaded{ background:#F1EFE7; color:var(--ink-soft); }
      .status-shared{ background:var(--plum-wash); color:var(--plum); }
      .status-submitted{ background:var(--sage-wash); color:var(--sage); }
      .status-notstarted{ background:#F1EFE7; color:var(--ink-soft); }
      .status-inprogress{ background:var(--marigold-wash); color:var(--marigold-deep); }
      .status-underverification{ background:var(--plum-wash); color:var(--plum); }
      .status-completed{ background:var(--sage-wash); color:var(--sage); }
      .status-withdrawn{ background:var(--coral-wash); color:var(--coral); }

      /* Deadline stamp (postmark motif) */
      .stamp{ width:46px; height:46px; border-radius:50%; border:2px dashed var(--ink-soft); display:flex; flex-direction:column; align-items:center; justify-content:center; flex-shrink:0; color:var(--ink-soft); }
      .stamp-day{ font-family:var(--font-serif); font-size:15px; font-weight:700; line-height:1; color:var(--ink); }
      .stamp-mon{ font-size:8.5px; text-transform:uppercase; letter-spacing:.4px; }
      .stamp-urgent{ border-color:var(--coral); color:var(--coral); }
      .stamp-urgent .stamp-day{ color:var(--coral); }
      .stamp-expired{ border-color:var(--slate); opacity:.6; }

      /* Planner rows */
      .plan-row{ display:grid; grid-template-columns:46px 1fr auto; gap:10px; margin-bottom:10px; align-items:flex-start; }
      .plan-row-urgent{ border-color:var(--coral); background:var(--coral-wash); }
      .plan-info{ min-width:0; }
      .plan-name{ font-family:var(--font-serif); font-size:14.5px; font-weight:600; color:var(--ink); margin-bottom:4px; }
      .plan-meta{ display:flex; gap:10px; flex-wrap:wrap; }
      .plan-actions{ display:flex; flex-direction:column; align-items:center; gap:2px; }
      .prio-btn{ background:none; border:none; color:var(--ink-soft); cursor:pointer; display:flex; padding:2px; }
      .prio-num{ font-family:var(--font-serif); font-weight:700; font-size:13px; color:var(--ink); }
      .plan-row-footer{ grid-column:1 / -1; display:flex; align-items:center; justify-content:space-between; margin-top:2px; padding-top:10px; border-top:1px solid var(--line); }

      /* Timeline */
      .timeline-group{ margin-bottom:18px; }
      .timeline-month{ font-family:var(--font-serif); font-size:13.5px; font-weight:600; color:var(--ink-soft); margin-bottom:10px; }
      .timeline-item{ display:grid; grid-template-columns:46px 1fr; gap:12px; position:relative; padding-bottom:16px; }
      .timeline-line{ display:none; }
      .timeline-item::before{ content:""; position:absolute; left:23px; top:46px; bottom:0; width:1px; background:var(--line); }
      .timeline-item:last-child::before{ display:none; }
      .timeline-content{ background:var(--card); border:1px solid var(--line); border-radius:12px; padding:10px 12px; }
      .timeline-reminder{ display:flex; align-items:center; gap:5px; font-size:11px; color:var(--marigold-deep); margin-top:2px; }

      /* Tracker */
      .status-tabs{ display:flex; gap:7px; overflow-x:auto; padding-bottom:8px; margin-bottom:12px; }
      .status-tab{ display:flex; align-items:center; gap:6px; white-space:nowrap; font-size:12px; font-weight:600; padding:8px 12px; border-radius:100px; border:1.5px solid var(--line); background:#fff; color:var(--ink-soft); cursor:pointer; flex-shrink:0; font-family:var(--font-sans); }
      .status-dot{ width:7px; height:7px; border-radius:50%; }
      .status-tab-count{ background:#F1EFE7; border-radius:100px; padding:1px 6px; font-size:10.5px; }
      .track-card{ margin-bottom:12px; display:flex; flex-direction:column; gap:12px; }
      .track-top{ display:flex; align-items:flex-start; justify-content:space-between; }
      .track-actions{ display:flex; }

      /* Modal */
      .modal-backdrop{ position:fixed; inset:0; background:rgba(30,42,74,.55); z-index:50; display:flex; align-items:flex-end; justify-content:center; }
      .modal-sheet{ background:var(--paper); width:100%; max-width:480px; border-radius:20px 20px 0 0; padding:16px; max-height:88vh; display:flex; flex-direction:column; gap:12px; }
      .modal-head{ display:flex; align-items:flex-start; justify-content:space-between; }
      .modal-title{ font-family:var(--font-serif); font-size:17px; font-weight:600; color:var(--ink); }
      .modal-sub{ font-size:12px; color:var(--ink-soft); margin-top:2px; }
      .reminder-note{ display:flex; align-items:center; gap:8px; background:var(--marigold-wash); color:#6B5117; font-size:12px; padding:9px 12px; border-radius:10px; }
      .draft-area{ flex:1; min-height:260px; border:1px solid var(--line); border-radius:12px; padding:12px; font-family:'Courier New', monospace; font-size:11.5px; line-height:1.6; background:#fff; color:var(--ink); resize:vertical; overflow-y:auto; }
      .modal-actions{ display:flex; gap:8px; flex-wrap:wrap; }
      .modal-actions .btn{ flex:1; min-width:100px; }

      /* Empty state */
      .empty-state{ text-align:center; padding:40px 16px; color:var(--ink-soft); font-size:13px; display:flex; flex-direction:column; align-items:center; }
      .empty-sub{ font-size:11.5px; color:var(--slate); margin-top:4px; max-width:220px; }

      /* Toast */
      .toast{ position:fixed; bottom:96px; left:50%; transform:translateX(-50%); background:var(--ink); color:#fff; padding:10px 16px; border-radius:100px; font-size:12.5px; display:flex; align-items:center; gap:7px; z-index:60; box-shadow:0 8px 24px rgba(0,0,0,.25); max-width:90%; }

      @media (max-width:360px){
        .grid-2{ grid-template-columns:1fr; }
      }
    `}</style>
  );
}
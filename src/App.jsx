import React, { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const words = {
  en: { brand:"Hindi Learning", dashboard:"Dashboard", grades:"Grades", courses:"Hindi Courses", lessons:"Lessons", reports:"Reports", login:"Login", logout:"Logout", welcome:"Welcome to your learning dashboard", subtitle:"Learn Hindi step by step from Grade 1 to Grade 8.", grade:"Grade", addCourse:"Add Hindi Course", courseTitle:"Course title", description:"Description", addLesson:"Add Lesson", lessonTitle:"Lesson title", course:"Course", content:"Lesson content", save:"Save", chooseGrade:"Choose a grade", noCourses:"No courses yet. Add a Hindi course for this grade.", noLessons:"No lessons yet. Add a lesson to get started.", overview:"Learning overview", totalGrades:"Grades available", totalCourses:"Hindi courses", totalLessons:"Lessons", email:"Email", password:"Password", signIn:"Sign in", demo:"Demo login: admin@school.com / admin123", language:"Website language", selectCourse:"Select a course" },
  hi: { brand:"हिंदी शिक्षण", dashboard:"डैशबोर्ड", grades:"कक्षाएँ", courses:"हिंदी पाठ्यक्रम", lessons:"पाठ", reports:"रिपोर्ट", login:"लॉगिन", logout:"लॉगआउट", welcome:"आपके शिक्षण डैशबोर्ड में स्वागत है", subtitle:"कक्षा 1 से 8 तक चरणबद्ध तरीके से हिंदी सीखें।", grade:"कक्षा", addCourse:"हिंदी पाठ्यक्रम जोड़ें", courseTitle:"पाठ्यक्रम का नाम", description:"विवरण", addLesson:"पाठ जोड़ें", lessonTitle:"पाठ का नाम", course:"पाठ्यक्रम", content:"पाठ की सामग्री", save:"सहेजें", chooseGrade:"कक्षा चुनें", noCourses:"अभी कोई पाठ्यक्रम नहीं है। इस कक्षा के लिए हिंदी पाठ्यक्रम जोड़ें।", noLessons:"अभी कोई पाठ नहीं है। शुरू करने के लिए पाठ जोड़ें।", overview:"शिक्षण का सारांश", totalGrades:"उपलब्ध कक्षाएँ", totalCourses:"हिंदी पाठ्यक्रम", totalLessons:"कुल पाठ", email:"ईमेल", password:"पासवर्ड", signIn:"लॉगिन करें", demo:"डेमो लॉगिन: admin@school.com / admin123", language:"वेबसाइट की भाषा", selectCourse:"पाठ्यक्रम चुनें" }
};

export default function App() {
  const [lang, setLang] = useState(localStorage.getItem("site-language") || "en");
  const [page, setPage] = useState("dashboard");
  const [logged, setLogged] = useState(localStorage.getItem("demo-login") === "yes");
  const [grades, setGrades] = useState([]);
  const [courses, setCourses] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [grade, setGrade] = useState("");
  const [course, setCourse] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const t = words[lang];

  useEffect(() => { localStorage.setItem("site-language", lang); }, [lang]);
  async function load() {
    try {
      const [g,c,l] = await Promise.all(["grades","courses","lessons"].map(x => fetch(`${API}/${x}`).then(r => { if(!r.ok) throw new Error("API request failed"); return r.json(); })));
      setGrades(g); setCourses(c); setLessons(l);
      if (!grade && g.length) setGrade(g[0]._id);
    } catch { setError("Cannot connect to the backend. Start MongoDB and the backend server."); }
  }
  useEffect(() => { load(); }, []);
  const selectedCourses = courses.filter(c => !grade || c.grade?._id === grade);
  const selectedLessons = lessons.filter(l => !grade || l.grade?._id === grade);
  async function submitCourse(e) {
    e.preventDefault(); setError("");
    try { const r = await fetch(`${API}/courses`, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title,description,grade})}); if(!r.ok) throw new Error("Could not save course"); setTitle("");setDescription("");await load(); }
    catch(err){setError(err.message);}
  }
  async function submitLesson(e) {
    e.preventDefault(); setError("");
    try { const r = await fetch(`${API}/lessons`, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title,description:content,content,grade,course})}); if(!r.ok) throw new Error("Could not save lesson"); setTitle("");setContent("");await load(); }
    catch(err){setError(err.message);}
  }
  if (!logged) return <main className="login-wrap"><section className="login-card"><h1>{t.brand}</h1><div className="lang"><label>{t.language}</label><select value={lang} onChange={e=>setLang(e.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option></select></div><h2>{t.login}</h2><form onSubmit={e=>{e.preventDefault();localStorage.setItem("demo-login","yes");setLogged(true);}}><input type="email" placeholder={t.email} defaultValue="admin@school.com" required/><input type="password" placeholder={t.password} defaultValue="admin123" required/><button>{t.signIn}</button></form><small>{t.demo}</small></section></main>;

  return <div className="layout"><aside className="sidebar"><h2>{t.brand}</h2>{["dashboard","grades","courses","lessons","reports"].map(p=><button className={page===p?"active":""} key={p} onClick={()=>setPage(p)}>{t[p]}</button>)}<button className="logout" onClick={()=>{localStorage.removeItem("demo-login");setLogged(false);}}>{t.logout}</button></aside><main className="main"><header><div><span className="eyebrow">LEARNING MANAGEMENT SYSTEM</span><h1>{t[page]}</h1></div><div className="lang"><label>{t.language}</label><select value={lang} onChange={e=>setLang(e.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option></select></div></header>
  {error && <p className="error">{error}</p>}
  {page==="dashboard" && <><h2>{t.welcome}</h2><p className="muted">{t.subtitle}</p><div className="stats"><article><b>{grades.length}</b><span>{t.totalGrades}</span></article><article><b>{courses.length}</b><span>{t.totalCourses}</span></article><article><b>{lessons.length}</b><span>{t.totalLessons}</span></article></div></>}
  {page==="grades" && <section className="panel"><h2>{t.grades}</h2><div className="grade-grid">{grades.map(g=><button key={g._id} onClick={()=>{setGrade(g._id);setPage("courses");}}>{t.grade} {g.number}</button>)}</div></section>}
  {page==="courses" && <><section className="panel"><label>{t.chooseGrade}</label><select value={grade} onChange={e=>setGrade(e.target.value)}>{grades.map(g=><option key={g._id} value={g._id}>{t.grade} {g.number}</option>)}</select><h2>{t.addCourse}</h2><form className="stack" onSubmit={submitCourse}><input placeholder={t.courseTitle} value={title} onChange={e=>setTitle(e.target.value)} required/><textarea placeholder={t.description} value={description} onChange={e=>setDescription(e.target.value)}/><button>{t.save}</button></form></section><div className="cards">{selectedCourses.map(c=><article className="panel" key={c._id}><h3>{c.title}</h3><p>{c.description}</p><small>{t.grade} {c.grade?.number}</small></article>)}</div>{!selectedCourses.length&&<p>{t.noCourses}</p>}</>}
  {page==="lessons" && <><section className="panel"><label>{t.chooseGrade}</label><select value={grade} onChange={e=>setGrade(e.target.value)}>{grades.map(g=><option key={g._id} value={g._id}>{t.grade} {g.number}</option>)}</select><h2>{t.addLesson}</h2><form className="stack" onSubmit={submitLesson}><select value={course} onChange={e=>setCourse(e.target.value)} required><option value="">{t.selectCourse}</option>{selectedCourses.map(c=><option key={c._id} value={c._id}>{c.title}</option>)}</select><input placeholder={t.lessonTitle} value={title} onChange={e=>setTitle(e.target.value)} required/><textarea placeholder={t.content} value={content} onChange={e=>setContent(e.target.value)} required/><button disabled={!selectedCourses.length}>{t.save}</button></form></section><div className="cards">{selectedLessons.map(l=><article className="panel" key={l._id}><h3>{l.title}</h3><p>{l.content}</p><small>{l.course?.title}</small></article>)}</div>{!selectedLessons.length&&<p>{t.noLessons}</p>}</>}
  {page==="reports" && <section className="panel"><h2>{t.overview}</h2><p>{t.totalGrades}: {grades.length}</p><p>{t.totalCourses}: {courses.length}</p><p>{t.totalLessons}: {lessons.length}</p></section>}
  </main></div>;
}
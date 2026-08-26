/* ======================================================================
   INet Lab — shared member roster
   Single source of truth consumed by members.html (tree view, intern
   cards) and dashboard.html (stats, track chart, roster table, tree).
   status: 'active' | 'risk' (undecided on continuing) | 'inactive'
   supervisor: (interns only, optional) exact `name` of the RA supervising
               them — used to nest them under that RA in the track tree.
   pendingInterns: (RAs only, optional) true = this RA will have interns
               assigned to their track soon, not named yet.
   ====================================================================== */

const LAB_MEMBERS = [
  { name:"Dr. Bassem Mokhtar", group:"leadership", role:"Lab Lead", tracks:["Lab Leadership"], status:"active" },
  { name:"Eng. Basmala Taha", group:"leadership", role:"Lab Coordinator / Research Assistant", tracks:["Digital Twin Safe Exploration and Optimization"], status:"active", pendingInterns:true },

  { name:"Dr. Asmaa Ibrahim (Badr)", group:"postdoc", role:"Postdoctoral Researcher", tracks:["TinyML & TinyLLM for Network Traffic Semantics"], status:"active" },
  { name:"Dr. Ghada Afifi", group:"postdoc", role:"Postdoctoral Researcher", tracks:[], status:"active" },

  { name:"Eng. Abdelrhman Walid Morsy", group:"assistants", role:"Research Assistant", tracks:["TinyMLLM for IoT Design Applications","TinyML Vision-LSTM for Video Image Captioning"], status:"active" },
  { name:"Eng. Yahia AlKaranshawy", group:"assistants", role:"Research Assistant", tracks:["Safety-Critical VQA for Autonomous Driving"], status:"active" },
  { name:"Eng. Aya Ahmed (Alaa Fathy)", group:"assistants", role:"Research Assistant", tracks:["Federated LLM for UAV Applications"], status:"active" },
  { name:"Eng. Ahmed Khaled Sallam", group:"assistants", role:"Research Assistant", tracks:["TinyML & TinyLLM for Network Traffic Semantics"], status:"active" },
  { name:"Eng. Catherine Nayer Tadros", group:"assistants", role:"Research Assistant", tracks:["TinyML & TinyLLM for Network Traffic Semantics","IoT Ontology Research"], status:"active" },
  { name:"Eng. Hana", group:"assistants", role:"Research Assistant", tracks:["Computer Vision"], status:"active", pendingInterns:true },

  { name:"Habiba Mostafa Desoky", group:"interns", role:"Research Intern", tracks:["TinyML & TinyLLM for Network Traffic Semantics","IoT Ontology Research"], status:"active" },
  { name:"Samer Ehab Elmoneir", group:"interns", role:"Research Intern", tracks:["TinyMLLM for IoT Design Applications"], status:"active" },
  { name:"Mustafa Al Juboori", group:"interns", role:"Research Intern", tracks:["TinyML & TinyLLM for Network Traffic Semantics","TinyML Vision-LSTM for Video Image Captioning"], status:"active", supervisor:"Eng. Abdelrhman Walid Morsy" },
  { name:"Sofia Ezzat", group:"interns", role:"Research Intern", tracks:["TinyML and IoT Research"], status:"active" },
  { name:"Rida Punnakkotil", group:"interns", role:"Research Intern", tracks:["TinyML-Driven Predictive Maintenance — Acoustic Anomaly Detection"], status:"active" },
  { name:"Minaha Basheer Melaveettil", group:"interns", role:"Research Intern", tracks:["TinyML-Driven Predictive Maintenance — Acoustic Anomaly Detection"], status:"active" },
  { name:"Layan Ibrahim AlObaidi", group:"interns", role:"Research Intern", tracks:["TinyMLLM for IoT Design Applications"], status:"active" },
  { name:"Abdalla Tamer Mahran", group:"interns", role:"Research Intern", tracks:["Integration of VLMs in IoV Infrastructure"], status:"active" },
  { name:"Mohamed Amr Sayed", group:"interns", role:"Research Intern", tracks:["IoT Ontology Research"], status:"inactive" },
  { name:"Kenzy Yasser Medani", group:"interns", role:"Research Intern", tracks:["TinyML for IoT Healthcare Applications"], status:"active" },
  { name:"Malak Ibrahim Basel", group:"interns", role:"Research Intern", tracks:["IoT Ontology Research"], status:"active" },
  { name:"Menna Magdy Awad", group:"interns", role:"Research Intern", tracks:["TinyML & TinyLLM for Network Traffic Semantics","TinyML Vision-LSTM for Video Image Captioning"], status:"inactive" },
  { name:"Youssef Mohammed", group:"interns", role:"Research Intern", tracks:["ML-based Nanofiber Design Optimization"], status:"active" },
  { name:"Nada Mohamed Alfeky", group:"interns", role:"Research Intern", tracks:["IoT Ontology Research"], status:"active" },
  { name:"Abdelrahman Yasser", group:"interns", role:"Research Intern", tracks:["TinyMLLM for IoT Design Applications","TinyML Vision-LSTM for Video Image Captioning","TinyML for IoT Healthcare Applications","TinyML for IoT Tourism Applications"], status:"active" },
  { name:"Ibrahim Tarek Yassin", group:"interns", role:"Research Intern", tracks:["TinyMLLM for IoT Design Applications"], status:"active" },

  { name:"Dr. Rami Zewail", group:"collab", role:"Collaborator", tracks:[], status:"active" },
];

const STATUS_LABEL = { active:"Active", risk:"At risk", inactive:"Inactive" };

function statusBadge(m){
  return m.status !== "active" ? `<span class="chip ${m.status}">${STATUS_LABEL[m.status]}</span>` : "";
}

/* Build the <li> boxes for one research track's member list, nesting any
   intern under the RA named in their `supervisor` field (when that RA is
   also in this track), and adding a "not yet assigned" placeholder box
   under any RA flagged `pendingInterns`. */
function buildMemberNodesHTML(trackMembers){
  const sorted = [...trackMembers].sort((a,b)=>a.name.localeCompare(b.name));
  const rendered = new Set();

  function leaf(m, childrenHtml){
    return `<li><div class="box leaf-box">${m.name}${statusBadge(m)}</div>${childrenHtml ? `<ul>${childrenHtml}</ul>` : ""}</li>`;
  }

  let out = "";
  sorted.forEach(m=>{
    if(rendered.has(m.name)) return;
    // interns supervised by an RA who is also in this track are nested under that RA, not listed at top level
    if(m.group === "interns" && m.supervisor && sorted.some(s=>s.name === m.supervisor)) return;

    const children = sorted.filter(c=>c.group === "interns" && c.supervisor === m.name);
    let childrenHtml = children.map(c=>{ rendered.add(c.name); return leaf(c, ""); }).join("");
    if(m.pendingInterns){
      childrenHtml += `<li><div class="box leaf-box pending">Interns — not yet assigned</div></li>`;
    }
    rendered.add(m.name);
    out += leaf(m, childrenHtml);
  });
  return out;
}

/* Build the full vertical org-chart tree: Lab Lead -> (Postdocs,
   Collaborators, Lab Coordinator) -> tracks -> members. Returns a
   complete <ul class="org-tree">...</ul> string. Track boxes start
   collapsed so the chart is readable on first paint; click to expand. */
function buildOrgTreeHTML(){
  const bassem = LAB_MEMBERS.find(m=>m.name === "Dr. Bassem Mokhtar");
  const basmala = LAB_MEMBERS.find(m=>m.name === "Eng. Basmala Taha");
  const postdocs = LAB_MEMBERS.filter(m=>m.group === "postdoc");
  const collabs = LAB_MEMBERS.filter(m=>m.group === "collab");

  const trackCounts = {};
  LAB_MEMBERS.forEach(m=>{
    m.tracks.forEach(t=>{
      if(t === "Lab Leadership") return;
      trackCounts[t] = (trackCounts[t]||0) + 1;
    });
  });
  const sortedTracks = Object.entries(trackCounts).sort((a,b)=>b[1]-a[1]);

  const trackNodes = sortedTracks.map(([track,count])=>{
    const inTrack = LAB_MEMBERS.filter(m=>m.tracks.includes(track));
    return `<li class="collapsed">
      <div class="box track-box" data-toggle>
        <span class="chev">▾</span>${track}
        <span class="tcount">${count}</span>
      </div>
      <ul>${buildMemberNodesHTML(inTrack)}</ul>
    </li>`;
  }).join("");

  const postdocNodes = postdocs.map(m=>`<li><div class="box leaf-box">${m.name}${statusBadge(m)}</div></li>`).join("");
  const collabNodes = collabs.map(m=>`<li><div class="box leaf-box">${m.name}${statusBadge(m)}</div></li>`).join("");

  return `
  <ul class="org-tree">
    <li>
      <div class="box root-box">${bassem.name}<span class="role-badge">Lab Lead</span></div>
      <ul>
        <li><div class="box group-box">Postdoctoral Researchers</div><ul>${postdocNodes}</ul></li>
        <li><div class="box group-box">Collaborators</div><ul>${collabNodes}</ul></li>
        <li>
          <div class="box coord-box">${basmala.name}<span class="role-badge">Lab Coordinator</span></div>
          <ul>${trackNodes}</ul>
        </li>
      </ul>
    </li>
  </ul>`;
}

/* Wires the click-to-collapse behaviour for .track-box nodes inside a
   mounted org tree. Call once after injecting buildOrgTreeHTML(). */
function initOrgTreeToggles(container){
  container.querySelectorAll(".box.track-box").forEach(box=>{
    box.addEventListener("click", ()=>{
      box.closest("li").classList.toggle("collapsed");
    });
  });
}

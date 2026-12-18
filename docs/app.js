/* Simbología exacta tomada de datos/QGIS_L1N_PES.qgz (Spectral, 5 clases) */
const PROF_CLASSES = [
  { id: 0, label: "20 - 40", min: 20, max: 40, color: "#d7191c", inclusiveMin: true },
  { id: 1, label: "40 - 60", min: 40, max: 60, color: "#fdae61", inclusiveMin: false },
  { id: 2, label: "60 - 80", min: 60, max: 80, color: "#ffffbf", inclusiveMin: false },
  { id: 3, label: "80 - 100", min: 80, max: 100, color: "#abdda4", inclusiveMin: false },
  { id: 4, label: "100 - 120", min: 100, max: 120, color: "#2b83ba", inclusiveMin: false }
];

const PERIMETER_STYLE = {
  color: "#e41a1c",
  weight: 2.6,
  fill: false,
  opacity: 1
};

const state = {
  opacity: 0.7,
  activeClass: null,
  showLabels: false,
  grillaLayer: null,
  perimetroLayer: null,
  labelsLayer: L.layerGroup(),
  classCounts: [0, 0, 0, 0, 0]
};

function fmtNum(val, decimals = 1) {
  return Number(val).toLocaleString("es-AR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function getProfClass(val) {
  const n = Number(val);
  for (const cls of PROF_CLASSES) {
    if (cls.inclusiveMin ? n >= cls.min && n <= cls.max : n > cls.min && n <= cls.max) {
      return cls;
    }
  }
  return n < PROF_CLASSES[0].min ? PROF_CLASSES[0] : PROF_CLASSES[PROF_CLASSES.length - 1];
}

function styleHex(feature) {
  const cls = getProfClass(feature.properties.Prof);
  const visible = state.activeClass === null || state.activeClass === cls.id;
  return {
    fillColor: cls.color,
    fillOpacity: visible ? state.opacity : 0.06,
    color: "#232323",
    weight: visible ? 0.8 : 0.35,
    opacity: visible ? 0.85 : 0.2
  };
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/* Conversor mínimo y seguro de Markdown a HTML para fichas METADATOS.md */
function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  let html = "";
  let inList = false;
  let inTable = false;

  const inline = (txt) =>
    escapeHtml(txt)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");

  const closeOpen = () => {
    if (inList) {
      html += "</ul>";
      inList = false;
    }
    if (inTable) {
      html += "</tbody></table>";
      inTable = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      closeOpen();
      continue;
    }

    if (line.startsWith("|") && line.endsWith("|")) {
      const cells = line.slice(1, -1).split("|").map((c) => c.trim());
      const next = (lines[i + 1] || "").trim();
      if (!inTable && next.startsWith("|") && /^\|[\s:|-]+\|$/.test(next)) {
        closeOpen();
        html += "<table><thead><tr>" + cells.map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>";
        inTable = true;
        i++;
        continue;
      }
      if (inTable) {
        html += "<tr>" + cells.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>";
        continue;
      }
    }

    closeOpen();

    if (line.startsWith("### ")) {
      html += `<h3>${inline(line.slice(4))}</h3>`;
    } else if (line.startsWith("## ")) {
      html += `<h2>${inline(line.slice(3))}</h2>`;
    } else if (line.startsWith("# ")) {
      html += `<h1>${inline(line.slice(2))}</h1>`;
    } else if (line.startsWith("- ")) {
      html += "<ul>";
      inList = true;
      html += `<li>${inline(line.slice(2))}</li>`;
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith("- ")) {
        i++;
        html += `<li>${inline(lines[i].trim().slice(2))}</li>`;
      }
      html += "</ul>";
      inList = false;
    } else {
      html += `<p>${inline(line)}</p>`;
    }
  }
  closeOpen();
  return html;
}

function initMap() {
  const map = L.map("map", {
    center: [-37.768, -58.299],
    zoom: 15,
    maxZoom: 20
  });

  const esriSat = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      attribution: "Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics",
      maxZoom: 20
    }
  );

  const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19
  });

  const cartoLight = L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      maxZoom: 20
    }
  );

  esriSat.addTo(map);
  L.control.layers(
    {
      "Satelital (ESRI)": esriSat,
      "OpenStreetMap": osm,
      "Mapa claro (CARTO)": cartoLight
    },
    null,
    { position: "topright", collapsed: true }
  ).addTo(map);

  L.control.scale({ imperial: false, metric: true }).addTo(map);
  return map;
}

function buildLegend() {
  const list = document.getElementById("legend-list");
  list.innerHTML = "";
  const total = state.classCounts.reduce((a, b) => a + b, 0);

  PROF_CLASSES.forEach((cls) => {
    const count = state.classCounts[cls.id] || 0;
    const pct = total ? ((count / total) * 100).toFixed(1).replace(".", ",") : "0";
    const li = document.createElement("li");
    li.className = "legend-item";
    if (state.activeClass !== null) {
      li.classList.add(state.activeClass === cls.id ? "active" : "dimmed");
    }
    li.innerHTML = `
      <span class="legend-left">
        <span class="swatch" style="background:${cls.color}"></span>
        <span>${cls.label} cm</span>
      </span>
      <span class="legend-count">${count} (${pct}%)</span>
    `;
    li.addEventListener("click", () => {
      state.activeClass = state.activeClass === cls.id ? null : cls.id;
      document.getElementById("btn-reset-filter").hidden = state.activeClass === null;
      if (state.grillaLayer) state.grillaLayer.setStyle(styleHex);
      buildLegend();
    });
    list.appendChild(li);
  });
}

function buildStats(features) {
  const vals = features.map((f) => Number(f.properties.Prof)).filter((v) => !Number.isNaN(v));
  const n = vals.length;
  if (!n) return;

  vals.sort((a, b) => a - b);
  const mean = vals.reduce((a, b) => a + b, 0) / n;
  const median = n % 2 === 1 ? vals[(n - 1) / 2] : (vals[n / 2 - 1] + vals[n / 2]) / 2;
  const variance = vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1);
  const sd = Math.sqrt(variance);

  document.getElementById("stat-n").textContent = String(n);
  document.getElementById("stat-mean").textContent = `${fmtNum(mean, 1)} cm`;
  document.getElementById("stat-median").textContent = `${fmtNum(median, 0)} cm`;
  document.getElementById("stat-range").textContent = `${vals[0]} – ${vals[n - 1]} cm`;
  document.getElementById("stat-sd").textContent = `Desvío estándar: ${fmtNum(sd, 1)} cm`;

  state.classCounts = [0, 0, 0, 0, 0];
  vals.forEach((v) => {
    state.classCounts[getProfClass(v).id] += 1;
  });

  const bars = document.getElementById("dist-bars");
  bars.innerHTML = "";
  PROF_CLASSES.forEach((cls) => {
    const c = state.classCounts[cls.id];
    const pct = (c / n) * 100;
    const row = document.createElement("div");
    row.className = "dist-row";
    row.innerHTML = `
      <span>${cls.label}</span>
      <div class="dist-track">
        <div class="dist-fill" style="width:${pct.toFixed(1)}%; background:${cls.color}"></div>
      </div>
      <span class="dist-pct">${fmtNum(pct, 1)}%</span>
    `;
    bars.appendChild(row);
  });

  buildLegend();
}

function renderProyecto(p) {
  document.title = `${p.titulo} — Cartografía y datos`;
  document.getElementById("proyecto-institucion").textContent = p.institucion;
  document.getElementById("proyecto-titulo").textContent = p.titulo;
  document.getElementById("proyecto-subtitulo").textContent = p.subtitulo;
  document.getElementById("badge-crs").textContent = `CRS: ${p.crs}`;
  document.getElementById("badge-superficie").textContent = `${fmtNum(p.superficie_ha, 1)} ha`;
  document.getElementById("badge-version").textContent = p.version;

  document.getElementById("meta-ubicacion").textContent = p.ubicacion;
  document.getElementById("meta-crs").textContent = `${p.crs} — ${p.crs_nombre}`;
  document.getElementById("meta-licencia").textContent = p.licencia_datos || "CC-BY 4.0";
  document.getElementById("meta-actualizacion").textContent = p.actualizacion;
  document.getElementById("meta-contacto").textContent = p.contacto;

  const citeBox = document.getElementById("cite-box");
  if (p.cita && p.cita.trim()) {
    document.getElementById("meta-cita").textContent = p.cita;
    document.getElementById("about-heading").textContent = "Origen, licencia y cómo citar";
    citeBox.hidden = false;
  } else {
    citeBox.hidden = true;
  }

  const repoSpan = document.getElementById("footer-repo");
  if (p.repositorio && p.repositorio.startsWith("http")) {
    repoSpan.innerHTML = ` · <a href="${escapeHtml(p.repositorio)}" target="_blank" rel="noopener">Ver repositorio en GitHub</a>`;
  }
}

function openMetadataModal(title, url) {
  const modal = document.getElementById("meta-modal");
  const body = document.getElementById("modal-body");
  document.getElementById("modal-title").textContent = `Metadatos — ${title}`;
  document.getElementById("modal-raw-link").href = url;
  body.textContent = "Cargando ficha de metadatos…";
  modal.hidden = false;

  fetch(url)
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.text();
    })
    .then((md) => {
      body.innerHTML = renderMarkdown(md);
    })
    .catch(() => {
      body.innerHTML = `<p>No se pudo cargar la ficha desde <code>${escapeHtml(url)}</code>.</p>`;
    });
}

function renderCatalog(capas, informes) {
  const catEl = document.getElementById("catalog-list");
  catEl.innerHTML = "";
  capas.forEach((capa) => {
    const card = document.createElement("article");
    card.className = "card layer-card";
    const btns = capa.descargas
      .map(
        (d) =>
          `<a class="btn" href="${escapeHtml(d.ruta)}" download>${escapeHtml(d.etiqueta)}</a>`
      )
      .join("");
    const metaBtn = capa.metadatos
      ? `<button type="button" class="btn btn-secondary" data-meta="${escapeHtml(capa.metadatos)}" data-title="${escapeHtml(capa.titulo)}">Ver metadatos</button>`
      : "";

    card.innerHTML = `
      <div>
        <div class="layer-tags">
          <span class="tag">${escapeHtml(capa.categoria)}</span>
          <span class="tag tag-neutral">${escapeHtml(capa.crs)}</span>
          <span class="tag tag-neutral">v${escapeHtml(capa.version)}</span>
        </div>
        <h3>${escapeHtml(capa.titulo)}</h3>
        <p>${escapeHtml(capa.resumen)}</p>
        <p class="layer-meta-line">
          <strong>Geometría:</strong> ${escapeHtml(capa.geometria)} ·
          <strong>Fecha:</strong> ${escapeHtml(capa.fecha)}
        </p>
      </div>
      <div class="layer-actions">${btns}${metaBtn}</div>
    `;
    catEl.appendChild(card);
  });

  catEl.querySelectorAll("[data-meta]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openMetadataModal(btn.dataset.title, btn.dataset.meta);
    });
  });

  const infEl = document.getElementById("informes-list");
  if (!informes.length) {
    infEl.innerHTML = `<div class="empty-state">Todavía no hay informes publicados.</div>`;
    return;
  }

  infEl.innerHTML = '<div class="catalog-grid"></div>';
  const grid = infEl.firstElementChild;
  informes.forEach((inf) => {
    const card = document.createElement("article");
    card.className = "card layer-card";
    card.innerHTML = `
      <div>
        <div class="layer-tags">
          <span class="tag">Informe</span>
          <span class="tag tag-neutral">${escapeHtml(inf.fecha || "")}</span>
        </div>
        <h3>${escapeHtml(inf.titulo)}</h3>
        <p>${escapeHtml(inf.resumen || "")}</p>
      </div>
      <div class="layer-actions">
        <a class="btn" href="${escapeHtml(inf.ruta)}" target="_blank" rel="noopener">Descargar</a>
      </div>
    `;
    grid.appendChild(card);
  });
}

async function main() {
  const map = initMap();

  const res = await fetch("catalogo.json");
  const catalogo = await res.json();
  renderProyecto(catalogo.proyecto);
  renderCatalog(catalogo.capas, catalogo.informes || []);

  // Cargar grilla
  const grillaMeta = catalogo.capas.find((c) => c.tipo_estilo === "prof_efectiva");
  if (grillaMeta) {
    const gData = await (await fetch(grillaMeta.archivo_web)).json();
    buildStats(gData.features);

    state.grillaLayer = L.geoJSON(gData, {
      style: styleHex,
      onEachFeature: (feature, layer) => {
        const p = feature.properties;
        const cls = getProfClass(p.Prof);
        const idTxt = p.id !== undefined ? `#${p.id}` : "";
        layer.bindPopup(`
          <strong>Celda ${escapeHtml(idTxt)}</strong><br/>
          <strong>Profundidad efectiva:</strong> ${escapeHtml(p.Prof)} cm<br/>
          <strong>Clase:</strong> ${escapeHtml(cls.label)} cm<br/>
          <strong>Superficie:</strong> ${fmtNum(p.area_m2, 1)} m²<br/>
          <strong>Centroide (EPSG:5348):</strong><br/>
          E: ${fmtNum(p.este_5348, 2)} m · N: ${fmtNum(p.norte_5348, 2)} m
        `);
        layer.on("mouseover", () => layer.setStyle({ weight: 2 }));
        layer.on("mouseout", () => state.grillaLayer.resetStyle(layer));

        const center = layer.getBounds().getCenter();
        L.marker(center, {
          interactive: false,
          icon: L.divIcon({
            className: "hex-label",
            html: String(p.Prof),
            iconSize: [24, 12],
            iconAnchor: [12, 6]
          })
        }).addTo(state.labelsLayer);
      }
    }).addTo(map);
  }

  // Cargar perímetro
  const perimMeta = catalogo.capas.find((c) => c.tipo_estilo === "perimetro");
  if (perimMeta) {
    const pData = await (await fetch(perimMeta.archivo_web)).json();
    state.perimetroLayer = L.geoJSON(pData, {
      style: PERIMETER_STYLE,
      interactive: false
    }).addTo(map);
    map.fitBounds(state.perimetroLayer.getBounds(), { padding: [24, 24] });
  }

  // Controles UI
  document.getElementById("toggle-grilla").addEventListener("change", (e) => {
    if (!state.grillaLayer) return;
    if (e.target.checked) state.grillaLayer.addTo(map);
    else map.removeLayer(state.grillaLayer);
  });

  document.getElementById("toggle-perimetro").addEventListener("change", (e) => {
    if (!state.perimetroLayer) return;
    if (e.target.checked) state.perimetroLayer.addTo(map);
    else map.removeLayer(state.perimetroLayer);
  });

  document.getElementById("toggle-etiquetas").addEventListener("change", (e) => {
    state.showLabels = e.target.checked;
    if (state.showLabels) state.labelsLayer.addTo(map);
    else map.removeLayer(state.labelsLayer);
  });

  const slider = document.getElementById("opacity-slider");
  const sliderVal = document.getElementById("opacity-value");
  slider.addEventListener("input", (e) => {
    state.opacity = Number(e.target.value) / 100;
    sliderVal.textContent = `${e.target.value}%`;
    if (state.grillaLayer) state.grillaLayer.setStyle(styleHex);
  });

  document.getElementById("btn-reset-filter").addEventListener("click", () => {
    state.activeClass = null;
    document.getElementById("btn-reset-filter").hidden = true;
    if (state.grillaLayer) state.grillaLayer.setStyle(styleHex);
    buildLegend();
  });

  // Modal close
  const modal = document.getElementById("meta-modal");
  document.getElementById("modal-close").addEventListener("click", () => {
    modal.hidden = true;
  });
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) modal.hidden = true;
  });
}

main().catch((err) => console.error("Error iniciando visor:", err));


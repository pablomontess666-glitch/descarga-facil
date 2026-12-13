const appList = document.querySelector('#app-list');
const owner = window.DESCARGA_FACIL?.githubOwner?.trim();
const repo = window.DESCARGA_FACIL?.githubRepo?.trim();
document.querySelector('#year').textContent = new Date().getFullYear();

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
}

async function loadCatalog() {
  try {
    let apps;
    if (location.protocol === 'file:') {
      apps = [{
        name: 'Archivo Fácil', downloadUrl: 'downloads/ArchivoFacil-Instalacion-Windows-x64.zip',
        downloadLabel: 'Descargar instalador para Windows',
        platform: 'Windows 10 y 11 · 64 bits',
        description: 'Comprimí en ZIP o 7z y extraé RAR y muchos otros formatos directamente en tu PC.',
        icon: 'assets/archivo-facil.png', features: ['Procesamiento local', 'ZIP y 7z', 'Sin suscripción']
      }];
    } else {
      const response = await fetch('apps.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('No se pudo cargar el catálogo.');
      apps = await response.json();
    }
    if (!Array.isArray(apps) || apps.length === 0) throw new Error('Todavía no hay programas cargados.');
    document.querySelector('#catalog-count').textContent = `${apps.length} ${apps.length === 1 ? 'programa' : 'programas'}`;

    appList.innerHTML = apps.map((app, index) => `
      <article class="app-card" data-app-index="${index}">
        <div class="card-top"><img class="app-icon" src="${escapeHtml(app.icon)}" alt="Icono de ${escapeHtml(app.name)}"><div><h3 class="app-title">${escapeHtml(app.name)}</h3><div class="app-platform">${escapeHtml(app.platform)}</div></div></div>
        <p class="app-description">${escapeHtml(app.description)}</p>
        <div class="features">${app.features.map(feature => `<span class="feature">${escapeHtml(feature)}</span>`).join('')}</div>
        <a class="download-disabled" aria-disabled="true">Preparando descarga…</a>
        <div class="release-status">Buscando la versión disponible</div>
      </article>`).join('');

    await Promise.all(apps.map(async (app, index) => {
      const card = document.querySelector(`[data-app-index="${index}"]`);
      const button = card.querySelector('.download-disabled');
      const status = card.querySelector('.release-status');
      if (app.downloadUrl) {
        const link = document.createElement('a');
        link.className = 'download-link';
        link.href = app.downloadUrl;
        link.download = '';
        link.textContent = `⬇ ${app.downloadLabel || 'Descargar'}`;
        button.replaceWith(link);
        status.textContent = 'Paquete instalable · Windows 10 y 11 · 64 bits';
        return;
      }
    }));

    const releaseApps = apps.map((app, index) => ({ app, index })).filter(({ app }) => !app.downloadUrl);
    if (!releaseApps.length) return;

    if (!owner || owner === 'TU_USUARIO_DE_GITHUB' || !repo) {
      releaseApps.forEach(({ index }) => {
        const card = document.querySelector(`[data-app-index="${index}"]`);
        card.querySelector('.release-status').textContent = 'Falta conectar el catálogo de descargas públicas.';
        card.querySelector('.download-disabled').textContent = 'Descarga pública en preparación';
      });
      return;
    }

    await Promise.all(releaseApps.map(async ({ app, index }) => {
      const card = document.querySelector(`[data-app-index="${index}"]`);
      const button = card.querySelector('.download-disabled');
      const status = card.querySelector('.release-status');
      try {
        const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases/tags/${encodeURIComponent(app.tag)}`;
        const releaseResponse = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
        if (!releaseResponse.ok) throw new Error('Release no disponible');
        const release = await releaseResponse.json();
        const asset = release.assets.find(item => item.name === app.asset);
        if (!asset) throw new Error('Archivo todavía no publicado');
        const link = document.createElement('a');
        link.className = 'download-link';
        link.href = asset.browser_download_url;
        link.download = asset.name;
        link.innerHTML = '⬇ Descargar para Windows';
        button.replaceWith(link);
        status.textContent = `Versión ${escapeHtml(release.tag_name)} · ${(asset.size / 1024 / 1024).toFixed(0)} MB`;
      } catch {
        button.textContent = 'Descarga pública en preparación';
        status.textContent = 'La descarga aparecerá cuando se publique el archivo.';
      }
    }));
  } catch (error) {
    appList.innerHTML = `<p class="catalog-error">${escapeHtml(error.message)}</p>`;
    document.querySelector('#catalog-count').textContent = 'Catálogo';
  }
}

loadCatalog();

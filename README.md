# Descarga Fácil

Web estática para publicar y mantener un catálogo de programas descargables.

## Vista previa local

Para ver una vista previa, abrí `index.html` en el navegador. También podés usar Node.js y ejecutar `node serve-preview.js` para servir la carpeta en `http://127.0.0.1:4173`.

## Publicación gratuita

La página está preparada para GitHub Pages. Los ejecutables se distribuyen como archivos adjuntos de GitHub Releases, no dentro del repositorio. Así el repositorio queda liviano y cada descarga apunta al archivo oficial de su versión.

La tarjeta de Archivo Fácil ya enlaza al paquete incluido en `downloads/ArchivoFacil-Instalacion-Windows-x64.zip`.
Para publicarlo en GitHub Pages, creá un repositorio público llamado `descarga-facil`, copiá el contenido completo de esta carpeta y activá Pages desde `Settings > Pages`, rama `main`, carpeta `/ (root)`. La URL publicada aparecerá en esa pantalla. El paquete de descarga viaja en el mismo sitio para que el botón funcione sin configurar un Release separado.

## Agregar otro programa

1. Copiá el instalador a `downloads/`.
2. Agregá una entrada en `apps.json` con `name`, `downloadUrl`, `platform`, `description`, `icon` y `features`.
3. Subí la versión actualizada del sitio a la rama `main`.

Cada tarjeta consulta el release público para encontrar el archivo de descarga. El sitio no procesa pagos ni recopila datos; el botón de donación del programa abre el enlace de Mercado Pago configurado por Pablo.

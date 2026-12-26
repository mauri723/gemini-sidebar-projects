# Gemini Sidebar Projects (Proyectos para Gemini)

> [English](README.md) · **Español**

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue.svg)](#)
[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-green.svg)](LICENSE)
[![Cero dependencias](https://img.shields.io/badge/Dependencias-Cero-brightgreen.svg)](#)
[![Plataformas](https://img.shields.io/badge/SO-Linux%20%7C%20Windows%20%7C%20macOS-lightgrey.svg)](#instalación)

Extensión ligera, **100 % local y privada** que añade **Proyectos (carpetas desplegables)** directamente en la barra lateral de [Google Gemini](https://gemini.google.com), integrada con el estilo Material 3 de Gemini y compatible con cuentas gratuitas y **Google AI Pro** (sin API Key).

> **Aviso:** Este es un proyecto **no oficial**, de código abierto y mantenido por la comunidad. No está afiliado, respaldado ni patrocinado por Google.
>
> **Desarrollo asistido por IA:** Este proyecto fue diseñado y programado con asistencia de IA, y probado y verificado manualmente.

---

## Funciones principales

- **Proyectos integrados en la barra lateral:** Carpetas desplegables alineadas con la interfaz de Gemini, con detección automática de modo **oscuro y claro**.
- **Cambio de chat sin recargar la página (SPA):** Navega entre chats de forma instantánea como en Gemini normal, más `Ctrl/Cmd + clic` para abrir en una pestaña nueva.
- **Fijar chats al principio (Pin):** Al acercar el cursor a un chat del proyecto aparece un botón de pin a la izquierda; al activarlo queda siempre visible y el chat sube al inicio de su carpeta.
- **3 formas rápidas de organizar chats:**
  1. **Arrastrar y soltar** chats a una carpeta, entre carpetas o de vuelta a la lista general.
  2. **Botón rápido de carpeta** al pasar el cursor sobre cualquier chat.
  3. Menú `...` del proyecto → *Agregar chat actual aquí*.
- **Nuevo chat dentro de un proyecto (`✎`):** Inicia un chat nuevo y lo guarda automáticamente en esa carpeta en cuanto envías el primer mensaje.
- **Vinculación opcional con Gems:** Asocia la URL de uno de tus **Gems** a un proyecto para que el botón `✎` abra chats nuevos ya con sus instrucciones y archivos.
- **Eliminación directa:** Borra un chat permanentemente de Gemini desde el proyecto, o elimina un proyecto con la opción de borrar también todos sus chats.
- **Barra de Nivel de pensamiento:** Reemplaza el submenú de nivel de pensamiento por un deslizador integrado en el selector de modelos (configurable desde el popup).
- **Idioma automático (Español / Inglés):** Detecta automáticamente el idioma de Gemini o del navegador, con opción de elegir manualmente en el popup.
- **Respaldo y sincronización:** Almacenamiento local, sincronización opcional del navegador y exportar/importar respaldo JSON.

---

## Instalación

Compatible con **Linux**, **Windows** y **macOS** en los principales navegadores Chromium: **Brave, Google Chrome, Chromium, Microsoft Edge, Vivaldi y Opera**.

1. **Descarga el código:**
   - Descarga y descomprime `gemini-sidebar-projects-v1.0.0.zip` de la sección **Releases** (o clona este repositorio con `git clone`) en una carpeta fija que no vayas a borrar (por ejemplo `~/.local/share/gemini-sidebar-projects` en Linux o `Documentos` en Windows/macOS).
2. **Abre la página de extensiones de tu navegador:**
   - **Brave:** `brave://extensions/`
   - **Chrome / Chromium:** `chrome://extensions/`
   - **Edge:** `edge://extensions/`
   - **Vivaldi:** `vivaldi://extensions/`
   - **Opera:** `opera://extensions/`
3. **Activa el Modo de desarrollador** (esquina superior derecha en Brave/Chrome/Chromium; panel izquierdo en Edge).
4. Haz clic en **Cargar descomprimida** (*Load unpacked*) y selecciona la carpeta que contiene `manifest.json`.
5. Abre o recarga [gemini.google.com](https://gemini.google.com).

> También incluye guías ultra simples en texto plano: [COMO_INSTALAR.txt](COMO_INSTALAR.txt) y [HOW_TO_INSTALL.txt](HOW_TO_INSTALL.txt).

---

## Privacidad y seguridad

- **Permisos mínimos:** Solo solicita `"storage"` y únicamente actúa en `https://gemini.google.com/*`.
- **Cero peticiones de red:** Sin analíticas, sin telemetría, sin servidores externos y sin procesos en segundo plano (**0 % de consumo** fuera de `gemini.google.com`).
- **Sin paso de compilación:** HTML, CSS y JavaScript puro, 100 % legible y auditable.
- **Desinstalación segura:** Quitar la extensión nunca borra tus chats reales de Gemini.

---

## Arquitectura del proyecto

| Archivo | Qué hace |
| :--- | :--- |
| `manifest.json` | Configuración Manifest V3, permisos mínimos (`storage`), idiomas y scripts. |
| `i18n.js` | Diccionario bilingüe (`es` / `en`) y detección automática de idioma. |
| `_locales/{en,es}/messages.json` | Nombre y descripción nativos de la extensión según el idioma del navegador. |
| `shared.js` | Estado, parsers de URLs y `jslog`, soporte multicuenta `/u/N`, CRUD de proyectos/chats, pines, ordenamiento y validación de respaldos JSON. |
| `content.js` | Inyección en la barra lateral, arrastrar y soltar, navegación SPA sin recarga, menús/modales, eliminación directa y barra de nivel de pensamiento. Todos los selectores de Gemini están agrupados en `SELECTORS` al inicio del archivo. |
| `styles.css` | Estilos Material 3 (modo oscuro/claro), tipografías para Linux/Windows/macOS, pines, modales y deslizador. |
| `popup.html` / `popup.js` / `popup.css` | Panel del ícono de la barra con estadísticas, ajustes, selector de idioma y respaldo JSON. |
| `tests/run-tests.js` | Pruebas automáticas en Node.js sin dependencias (manifiesto, rutas sensibles a mayúsculas para Linux, paridad EN/ES y lógica de `shared.js`). |

---

## Ejecutar pruebas

Requiere Node.js (sin instalar paquetes npm):

```bash
node tests/run-tests.js
```

---

## Contribuir

Si Google cambia algún selector de Gemini o quieres proponer mejoras, consulta [CONTRIBUTING.md](CONTRIBUTING.md).

## Licencia

Distribuido bajo la [Licencia MIT](LICENSE).

# 🎓 iaDainaWeb ✨ 

Recurs educatiu web interactiu estructurat per **estructura** (`index.html`, `css/`, `js/`) i **funcionalitat** (catàleg curricular, navegació en cascada, renderitzat de vistes i simuladors).

Versió actual: **`v0.1.0-Alpha.1`**

Autora: **Eva Valverde Galcerán**

## 🚀 Característiques principals

* **Navegació en cascada des de la barra superior:**

  1. **Etapa educativa:** Infantil (I3-I5), Primària, ESO i Batxillerat.

  2. **Matèria / Àmbit:** visible per a les etapes amb matèries. Si s'escull **Infantil (I3-I5)**, el selector de matèria s'amaga automàticament i es pot triar directament l'exercici.

  3. **Exercici / Activitat:** llista d'activitats associades a l'etapa o matèria escollida.

  4. **Operacions** *(condicional)*: apareix quan l'exercici seleccionat és **Operacions amb nombres** o **Operacions amb fraccions**, amb les opcions **Sumes**, **Restes**, **Multiplicacions** i **Divisions**.

  5. **Denominador** *(condicional)*: apareix en **Operacions amb fraccions** quan l'operació és **Sumes** o **Restes**, amb les opcions **Igual** i **Diferent**.

* **Seleccionables en una sola línia i escalat progressiu:** els desplegables romanen en una fila horitzontal i redueixen mides a mesura que n'apareixen més.

* **Detecció automàtica de resolució i orientació:** adapta l'escala i la distribució segons l'amplada, l'alçada, la densitat de píxels (`devicePixelRatio`) i l'orientació del dispositiu.

* **Control de pantalla completa i reinici ràpid:** actualitza el botó de pantalla completa segons l'estat real i permet reiniciar la selecció en un clic.

* **Peu de pàgina fix (`footer`):** mantingut a la part inferior de la pantalla amb la versió i l'estat de pantalla detectat.

## 🗂️ Estructura del projecte

```text
iaDainaWeb/
├── index.html              # Estructura semàntica, favicon (🎓), capçalera de controls i peu fix
├── css/
│   ├── base.css            # Variables CSS, escalat fluid per perfil de pantalla, botons i footer fix
│   ├── navegacio.css       # Barra superior, desplegables en una línia i adaptació responsiva
│   └── activitats.css      # Targetes d'etapes, fitxes d'activitat i estils dels simuladors
└── js/
    ├── app.js              # Punt d'entrada, detecció de resolució i control de pantalla completa
    ├── catalegEducatiu.js  # Dades curriculars, operacions i tipus de denominador
    ├── gestorNavegacio.js  # Estat i dependències entre els desplegables (inclòs el flux d'Infantil)
    ├── renderitzador.js    # Renderitzat de la vista inicial, resums i fitxes d'exercici
    └── simuladors.js       # Mòduls interactius (pissarra tàctil amb Pointer Events, DUC i diacrítics)


```

### 🧩 Separació per responsabilitats

* **Estructura (`index.html`):** defineix l'esquelet del document, els contenidors dels selectors, l'àrea principal (`#zona-principal`) i el `<footer>`.

* **Presentació (`css/`):** separa els estils globals i el `footer` (`base.css`), la barra de selecció superior (`navegacio.css`) i el contingut de les activitats i simulacions (`activitats.css`).

* **Funcionalitat (`js/`):** aïlla les dades (`catalegEducatiu.js`), la lògica dels desplegables (`gestorNavegacio.js`), la generació d'HTML dinàmic (`renderitzador.js`), els simuladors interactius (`simuladors.js`) i la coordinació general (`app.js`).

## 💻 Execució en local

Com que s'utilitzen mòduls ES6 (`<script type="module" src="js/app.js">`), convé servir la carpeta amb un servidor HTTP local en lloc d'obrir `index.html` directament amb `file://`:

```text
python -m http.server 8000


```

Després obre `http://localhost:8000` al navegador.

## 🌐 Publicació a github Pages

1. Assegura't que l'`index.html` i les carpetes `css/` i `js/` estan pujats al repositori `iaDainaWeb`.

2. Dins del repositori a GitHub, entra a la pestanya **Settings** (a la barra superior del repositori).

3. Al menú lateral esquerre, dins de l'apartat **Code and automation**, fes clic a **Pages**.

4. A la secció **Build and deployment**, sota **Source**, deixa seleccionada l'opció **Deploy from a branch**.

5. A **Branch**, selecciona la branca principal del repositori (per exemple `master` o `main`) i la carpeta **`/ (root)`**.

6. Fes clic a **Save**.

7. Espera uns minuts mentre GitHub genera el desplegament i recarrega la pàgina de **Pages** per veure l'enllaç públic on quedarà publicada la web.

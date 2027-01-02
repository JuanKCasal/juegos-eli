# Créditos

Los juegos, sus figuras, dibujos y sonidos son propios. La música también: son cuatro temas originales que el navegador toca a partir de notas escritas en `js/nucleo/musica.js`, sin grabaciones ni melodías de otros. De terceros se usa esto:

## Solo en «Bastión»
- Iconos de https://game-icons.net (Lorc, Delapouite y otros autores), licencia [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), sin cambios en el trazo. Están en `juegos/bastion/iconos.js`.
- Letras Grenze y Grenze Gotisch, © 2019 The Grenze Project Authors y The Grenze Gotisch Project Authors (Omnibus-Type), licencia SIL Open Font License 1.1: `juegos/bastion/fuentes/OFL.txt`.

## three.js 0.188.0
https://threejs.org — gráficos 3D. Está en `js/lib/three.min.js`, con solo las piezas que usan los juegos. Funciona sin conexión y no se comunica con ningún servidor.

Se generó una vez, fuera del repositorio, con esbuild:
`npx esbuild entrada.js --bundle --minify --format=esm --target=es2022 --legal-comments=none --outfile=three.min.js`,
donde `entrada.js` es una línea `export { … } from 'three'` con los nombres que importan los archivos de `js/arte/` y `juegos/`.

```
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

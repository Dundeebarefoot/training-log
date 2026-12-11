# Third-party material

## Tabler Icons

Many of the small drawings in `src/icons.tsx` are copied from
[Tabler Icons](https://github.com/tabler/tabler-icons). Each one is marked
`// Tabler: <name>` beside it, using the icon's name in that set. They are
copied into the source, not installed as a package, and nothing is fetched
from the internet when the app runs.

The rest of the drawings, and the app icon, were drawn for this app.

Tabler Icons is released under the MIT licence:

```
MIT License

Copyright (c) 2020-2026 Paweł Kuna

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Nunito (the app's font)

The app's text is set in [Nunito](https://github.com/googlefonts/nunito),
installed as the npm package `@fontsource-variable/nunito` and bundled into
the build, so it works offline and nothing is fetched from Google when the
app runs.

Copyright 2014 The Nunito Project Authors. Nunito is released under the SIL
Open Font Licence, version 1.1 (https://openfontlicense.org). The full text
is in `node_modules/@fontsource-variable/nunito/LICENSE`.

# Third-party notices

The built files under `lib/` bundle the following third-party libraries.
They are used under the MIT License; the full MIT text follows the notices.

| Library | Version | Copyright | License | Project |
| --- | --- | --- | --- | --- |
| `qrcode-generator` | 2.0.4 | Copyright (c) 2009 Kazuhiko Arase | MIT | <https://github.com/kazuhikoarase/qrcode-generator> |
| `@deepseek-ai/schemastery` | 3.20.1 | Copyright (c) 2021-present Shigma | MIT | <https://github.com/deepseek-ai/deepseek-harness> |
| `@deepseek-ai/cosmokit` | 1.10.1 | Copyright (c) 2021-present Shigma | MIT | <https://github.com/deepseek-ai/deepseek-harness> |

`qrcode-generator` is bundled into the Client half (`lib/client.js`) for the
QR-code matrix. `@deepseek-ai/schemastery` and its dependency
`@deepseek-ai/cosmokit` are bundled into the Host half (`lib/index.js`) for
the plugin Config schema. React is not bundled: the provider (DSH) supplies it
as a shared browser module.

## MIT License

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

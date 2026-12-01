# Package consumption fixture

This fixture checks the published-package consumer boundary for `@yamang/design`. It installs the real local candidate tarball into a temporary directory outside the repository and consumes it through npm; it does not use workspace links or imports from repository source files.

Run the complete check from the repository root:

```sh
pnpm verify:consumption
```

The runner builds the Library, packs both channels, copies this fixture to an OS temporary directory, installs the tarball and TypeScript there with npm, runs the consumer assertions and strict TypeScript check without DOM libraries, and opens the static HTML in headless Chrome with page JavaScript disabled. It removes the temporary install and browser profile when finished. The fixture is outside `pnpm-workspace.yaml` and has no checked-in npm lockfile: every run starts in a new temporary directory, uses `npm install --no-save --no-package-lock`, and records the exact package tarball hash.

The checks cover every exported subpath, ESM and declarations, DOM-free resolver execution and diagnostics, initial scoped CSS generation, resolver/CSS/JSON parity for `preset.default`, asset manifest and metadata references, CSS class and attribute correspondence, no-JavaScript HTML styling, responsive Grid behavior, narrow viewport Table scrolling, nested theme scopes, cascade layer order, and absence of Workbench-only reset/font/shell/framework imports. The static page links six installed Experimental stylesheets plus a temporary nested-scope stylesheet emitted by the public resolver and CSS generator; the page itself contains no JavaScript.

The formal `package` channel is expected to contain zero assets in the current candidate. The `experimental` channel is expected to contain 20 candidate assets and two preset CSS files; its paths have no SemVer guarantee. Verification exercises only the package contents present in this tarball.

E33 P27 can reuse this fixture and `pnpm verify:consumption` as its independent package-consumer gate.

This is **not product integration validation**. It does not validate printing, a framework's SSR or hydration, portals, or integration in an actual product repository. It does not validate accessibility contrast thresholds or application behavior attached to visual-state attributes.

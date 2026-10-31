/**
 * Many Flutter lesson snippets only define a widget (no main()). DartPad needs
 * an entry point, so add one that shows the snippet's top-level widget.
 */

const WIDGET_CLASS =
  /class\s+(\w+)\s+extends\s+(?:StatelessWidget|StatefulWidget|ConsumerWidget|HookWidget)\b/g;

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Constructor params, or "" when the class has no explicit constructor. */
function constructorParams(source, name) {
  const match = source.match(
    new RegExp(`(?:const\\s+)?\\b${escapeRegExp(name)}\\s*\\(([^)]*)\\)\\s*[;:{]`),
  );
  return match ? match[1] : "";
}

/** True when the widget can be built with no arguments, e.g. `MyApp()`. */
function canConstructWithoutArgs(source, name) {
  const params = constructorParams(source, name);
  if (/\brequired\b/.test(params)) return false;
  // Anything before `{` or `[` is a positional parameter the caller must pass.
  const positional = params.split(/[{[]/)[0];
  return !/\w/.test(positional);
}

/** Widgets that no other code in the snippet creates — the screen's root. */
function findRootWidget(source) {
  const names = [...source.matchAll(WIDGET_CLASS)].map((m) => m[1]);
  const usable = names.filter((name) => canConstructWithoutArgs(source, name));

  const roots = usable.filter((name) => {
    const uses = source.match(new RegExp(`\\b${escapeRegExp(name)}\\s*\\(`, "g")) || [];
    const declared = constructorParams(source, name) !== "" ||
      new RegExp(`\\b${escapeRegExp(name)}\\s*\\(\\s*\\)\\s*[;:{]`).test(source);
    return uses.length <= (declared ? 1 : 0);
  });

  return roots[roots.length - 1] || usable[usable.length - 1] || null;
}

export function hasMain(source = "") {
  return /\bmain\s*\(/.test(source);
}

/**
 * Returns the source with a main() appended when it has none, or the source
 * unchanged when it already has one or no widget can be shown.
 */
export function addFlutterEntryPoint(source = "") {
  if (hasMain(source)) return source;

  const root = findRootWidget(source);
  if (!root) return source;

  // The root sits above every other widget, so whatever the snippet builds
  // (often inside a separate State class) ends up under it.
  const buildsApp = /\b(?:MaterialApp|CupertinoApp|WidgetsApp)(?:\.router)?\s*\(/.test(source);
  const buildsScreen = /\bScaffold\s*\(/.test(source);

  const home = buildsApp
    ? `${root}()`
    : buildsScreen
      ? `MaterialApp(debugShowCheckedModeBanner: false, home: ${root}())`
      : `MaterialApp(debugShowCheckedModeBanner: false, home: Scaffold(body: Center(child: ${root}())))`;

  return `${source}\n\n// Added by PolyCode so the example can run on its own.\nvoid main() => runApp(${home});\n`;
}

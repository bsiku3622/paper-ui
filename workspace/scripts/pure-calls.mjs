const PURE_CALLS = new Set(["forwardRef", "createContext", "memo", "registerPart", "registerAtom", "makeDroppable", "Object.assign", "Object.fromEntries"]);

const calleeName = (callee) => {
  if (callee?.type === "Identifier") return callee.name;
  if (callee?.type === "MemberExpression" && !callee.computed && callee.object?.type === "Identifier" && callee.property?.type === "Identifier") return `${callee.object.name}.${callee.property.name}`;
  return undefined;
};

// Function bodies run later, so only calls evaluated at load are marked; a pure call holding an unmarked call is still kept, so nested ones are marked too.
const collect = (node, starts) => {
  if (Array.isArray(node)) return node.forEach((child) => collect(child, starts));
  if (typeof node !== "object" || node === null) return;
  if (/^(?:Arrow)?Function(?:Expression|Declaration)?$/.test(node.type) || node.type === "ClassBody") return;
  const name = node.type === "CallExpression" ? calleeName(node.callee) : undefined;
  // Object.assign is pure only when it fills a module-local compound, never a shared object.
  if (PURE_CALLS.has(name ?? "") && (name !== "Object.assign" || node.arguments?.[0]?.type === "Identifier")) starts.push(node.start);
  for (const child of Object.values(node)) collect(child, starts);
};

export const pureCallStarts = (program) => {
  const starts = [];
  for (const statement of program.body ?? []) {
    const declaration = statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
    if (declaration?.type === "VariableDeclaration") collect(declaration.declarations.map(({ init }) => init), starts);
  }
  return [...new Set(starts)];
};

// A small registry shared by the local AI backend and the guided browser demo.
// Both can only reach these functions, and both validate arguments the same way.
export function createToolkit(definitions) {
  const byName = new Map(definitions.map((tool) => [tool.name, tool]));
  function validate(tool, args) {
    if (!args || typeof args !== "object" || Array.isArray(args))
      throw new Error("Invalid tool arguments.");
    const { properties, required = [] } = tool.parameters;
    for (const key of Object.keys(args))
      if (!Object.hasOwn(properties, key))
        throw new Error("Unknown tool argument.");
    for (const key of required)
      if (!Object.hasOwn(args, key)) throw new Error("Missing tool argument.");
    for (const [key, value] of Object.entries(args)) {
      const rule = properties[key];
      if (rule.type === "number") {
        if (
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < rule.minimum ||
          value > rule.maximum
        )
          throw new Error("Tool argument out of range.");
      } else if (rule.enum) {
        if (!rule.enum.includes(value))
          throw new Error("Tool argument not allowed.");
      } else throw new Error("Unsupported tool argument.");
    }
    return args;
  }
  return {
    names: definitions.map((tool) => tool.name),
    schemas: definitions.map(({ name, description, parameters }) => ({
      type: "function",
      function: { name, description, parameters },
    })),
    call(name, args = {}) {
      const tool = byName.get(name);
      if (!tool) throw new Error("Tool not allowed.");
      return tool.run(validate(tool, args));
    },
  };
}
export const schema = (properties = {}, required = []) => ({
  type: "object",
  properties,
  required,
  additionalProperties: false,
});
export const percentArg = (description) => ({
  type: "number",
  minimum: 0,
  maximum: 100,
  description,
});

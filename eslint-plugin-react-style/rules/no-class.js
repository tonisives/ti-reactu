module.exports = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow classes, prefer functions that return objects",
      category: "Best Practices",
      recommended: false,
    },
    messages: {
      noClass:
        "Use a function that returns an object instead of a class. Example: let create{{name}} = (options) => ({ ... })",
    },
    schema: [],
  },

  create(context) {
    let report = (node) =>
      context.report({
        node,
        messageId: "noClass",
        data: { name: node.id ? node.id.name : "Thing" },
      })

    return {
      ClassDeclaration: report,
      ClassExpression: report,
    }
  },
}

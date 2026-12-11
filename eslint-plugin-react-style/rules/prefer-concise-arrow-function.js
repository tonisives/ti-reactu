module.exports = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Enforce concise arrow function syntax for single-expression functions",
      category: "Best Practices",
      recommended: true,
    },
    messages: {
      unnecessaryBracesReturn:
        "Single-expression arrow function should not use braces and return statement. Use expression body instead.",
    },
    fixable: "code",
    schema: [],
  },

  create(context) {
    let sourceCode = context.sourceCode

    return {
      ArrowFunctionExpression(node) {
        if (node.body.type !== "BlockStatement") return

        let statements = node.body.body
        if (statements.length !== 1) return

        let statement = statements[0]
        if (statement.type !== "ReturnStatement") return
        if (!statement.argument) return

        let returnExpression = statement.argument

        // Comments outside the returned expression would be lost: report without a fix.
        let losesComments = sourceCode
          .getCommentsInside(node.body)
          .some(
            (comment) =>
              comment.range[0] < returnExpression.range[0] ||
              comment.range[1] > returnExpression.range[1]
          )

        let fix = (fixer) => {
          let expressionText = sourceCode.getText(returnExpression)

          // `=> {` would start a block, `=> a, b` would end the arrow early.
          let needsParens =
            expressionText.startsWith("{") ||
            returnExpression.type === "SequenceExpression" ||
            returnExpression.type === "JSXElement" ||
            returnExpression.type === "JSXFragment"

          return fixer.replaceText(
            node.body,
            needsParens ? `(${expressionText})` : expressionText
          )
        }

        context.report({
          node: node,
          messageId: "unnecessaryBracesReturn",
          ...(losesComments ? {} : { fix }),
        })
      },
    }
  },
}

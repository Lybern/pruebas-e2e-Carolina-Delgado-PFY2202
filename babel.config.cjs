function transformImportMetaEnv({ types: t }) {
  return {
    visitor: {
      MemberExpression(path) {
        if (
          t.isMetaProperty(path.node.object) &&
          path.node.object.meta.name === 'import' &&
          path.node.object.property.name === 'meta' &&
          t.isIdentifier(path.node.property, { name: 'env' })
        ) {
          path.replaceWith(
            t.objectExpression([
              t.objectProperty(t.identifier('BASE_URL'), t.stringLiteral('/')),
              t.objectProperty(t.identifier('DEV'), t.booleanLiteral(true)),
              t.objectProperty(t.identifier('MODE'), t.stringLiteral('test')),
              t.objectProperty(
                t.identifier('VITE_MSW_ENABLED'),
                t.stringLiteral('true')
              ),
            ])
          );
        }
      },
    },
  };
}

module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  plugins: [transformImportMetaEnv],
};

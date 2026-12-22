import { basename } from 'node:path';

const UTILITY_NAME = /(^|[-_.])(utils?|helpers?)$|[a-z](Utils?|Helpers?)$/;

function isFunction(node) {
  return node?.type === 'ArrowFunctionExpression' || node?.type === 'FunctionExpression';
}

function holdsFunction(node) {
  if (node?.type === 'ObjectExpression') return node.properties.some(property => holdsFunction(property.value));
  if (node?.type === 'ArrayExpression') return node.elements.some(holdsFunction);
  return isFunction(node);
}

function isModuleExports(node) {
  return node.type === 'MemberExpression' && node.object.name === 'module' && node.property.name === 'exports';
}

function exportsOnly(statement, className) {
  const { type, left, right } = statement.expression;
  if (type !== 'AssignmentExpression' || !isModuleExports(left) || right.type !== 'ObjectExpression') return false;
  const [property, ...others] = right.properties;
  return others.length === 0 && property?.key?.name === className && property.value.name === className;
}

function isStaticOnly({ superClass, body }) {
  return !superClass && body.body.length > 0 && body.body.every(member => member.static || member.type === 'StaticBlock');
}

function constantProblem({ init }) {
  if (init?.type === 'ClassExpression') return 'secondClass';
  return holdsFunction(init) ? 'freeFunction' : null;
}

const oneClassPerModule = {
  meta: {
    type: 'problem',
    docs: { description: 'A module holds one class, its imports and private constants, and exports only that class.' },
    schema: [],
    messages: {
      utility: 'A utility module has no owner. Move each function into the class that needs it, as `#private` or `static`.',
      freeFunction: 'A function outside a class. Make it a `#private` or `static` method of the class that needs it.',
      mutableState: 'Mutable state on module level. Use `const`, or keep the state in the class.',
      secondClass: 'More than one class in a module. Move this class into its own file.',
      staticOnly: 'A class of static members only is a utility module. Move its methods into the class that needs them.',
      missingClass: 'A module in `src` holds exactly one class.',
      foreignExport: 'Export only the class of this module: `module.exports = { TheClass }`.',
      statement: 'Only imports, constants, one class and `module.exports` stand on module level.',
    },
  },
  create(context) {
    const report = (node, messageId) => context.report({ node, messageId });

    function checkConstants(statement) {
      if (statement.kind !== 'const') return report(statement, 'mutableState');
      for (const declarator of statement.declarations) {
        const problem = constantProblem(declarator);
        if (problem) report(declarator, problem);
      }
    }

    function checkExpression(statement, className) {
      if (statement.directive || exportsOnly(statement, className)) return;
      const { type, left } = statement.expression;
      const isExport = type === 'AssignmentExpression' && isModuleExports(left);
      report(statement, isExport ? 'foreignExport' : 'statement');
    }

    function checkClasses(program, [firstClass, ...otherClasses]) {
      if (!firstClass) return report(program, 'missingClass');
      if (isStaticOnly(firstClass)) report(firstClass, 'staticOnly');
      otherClasses.forEach(otherClass => report(otherClass, 'secondClass'));
    }

    return {
      Program(program) {
        if (UTILITY_NAME.test(basename(context.filename, '.js'))) report(program, 'utility');
        const classes = program.body.filter(statement => statement.type === 'ClassDeclaration');
        checkClasses(program, classes);
        for (const statement of program.body) {
          if (statement.type === 'VariableDeclaration') checkConstants(statement);
          else if (statement.type === 'FunctionDeclaration') report(statement, 'freeFunction');
          else if (statement.type === 'ExpressionStatement') checkExpression(statement, classes[0]?.id.name);
          else if (statement.type !== 'ClassDeclaration') report(statement, 'statement');
        }
      },
    };
  },
};

export default {
  meta: { name: 'class-module' },
  rules: { 'one-class-per-module': oneClassPerModule },
};

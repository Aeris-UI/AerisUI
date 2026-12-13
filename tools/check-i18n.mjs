import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseTemplate, TmplAstRecursiveVisitor } from '@angular/compiler';
import ts from 'typescript';

const root = 'projects/aeris-ui';
const output = 'projects/docs/public/aeris-messages.en.json';
const read = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const parse = (path) => ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true);
const schema = parse(join(root, 'src/lib/aeris-messages.ts')).statements.find(
  (node) => ts.isInterfaceDeclaration(node) && node.name.text === 'AerisMessages',
);
const catalog = {};
const errors = [];

// The optional common group is a shortcut, not a replacement for contextual English defaults.
function collect(source) {
  const decl = source.statements.find(ts.isVariableStatement).declarationList.declarations[0];
  const group = decl.name.text.replace(/Messages$/, '');
  const fields = schema.members.find((node) => node.name.text === group)?.type.members;
  if (!fields || catalog[group]) throw new Error('Unexpected message group: ' + group);
  const messages = {};
  const defaults = decl.initializer.expression.properties;
  for (const field of fields) {
    const name = field.name.text;
    const value = defaults.find((prop) => prop.name.text === name)?.initializer;
    if (!value || !ts.isStringLiteralLike(value))
      throw new Error('Missing English: ' + group + '.' + name);
    const params = field.type.typeArguments?.[0].members.map((node) => node.name.text) ?? [];
    messages[name] = value.text.replace(/\{(\w+)\}/g, (_, token) => {
      const key = /^\d+$/.test(token) ? params[Number(token)] : token;
      if (!params.includes(key)) errors.push(group + '.' + name + ': unknown placeholder ' + token);
      return '{' + key + '}';
    });
  }
  if (fields.length !== defaults.length) errors.push('Unexpected keys in ' + group);
  catalog[group] = messages;
}

const textAttribute =
  /^(aria-(label|description|valuetext|roledescription)|title|placeholder|alt)$/;
function checkText(path, value) {
  if (/[a-z]/i.test(value)) errors.push(path + ': move UI text to messages: ' + value.trim());
}

class TextVisitor extends TmplAstRecursiveVisitor {
  visitText(node) {
    checkText(this.path, node.value);
  }
  checkExpression(expression) {
    // Include fallback and concatenated text, but not identifiers such as 'dayPeriod'.
    for (const match of expression.source.matchAll(/(['"])(.*?)\1/g)) {
      if (/^[A-Z][a-z]|\s[a-zA-Z]|[a-zA-Z]\s/.test(match[2])) {
        checkText(this.path, match[2]);
      }
    }
  }
  visitBoundText(node) {
    for (const text of node.value.ast.strings ?? []) checkText(this.path, text);
    this.checkExpression(node.value);
  }
  visitTextAttribute(node) {
    if (textAttribute.test(node.name)) checkText(this.path, node.value);
  }
  visitBoundAttribute(node) {
    if (textAttribute.test(node.name)) {
      this.checkExpression(node.value);
    }
  }
}

function checkTemplate(path, html) {
  const visitor = new TextVisitor();
  visitor.path = path;
  const template = parseTemplate(html, path);
  if (template.errors?.length) throw new Error(path + ': ' + template.errors.join('\n'));
  for (const node of template.nodes) node.visit(visitor);
}

function checkSource(source) {
  function visit(node) {
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText() === 'template' &&
      ts.isStringLiteralLike(node.initializer)
    ) {
      checkTemplate(source.fileName, node.initializer.text);
    }
    if (
      ts.isPropertyAssignment(node) &&
      ts.isStringLiteralLike(node.name) &&
      textAttribute.test(node.name.text) &&
      ts.isStringLiteralLike(node.initializer) &&
      ts.isPropertyAssignment(node.parent.parent) &&
      node.parent.parent.name.getText() === 'host'
    ) {
      checkText(source.fileName, node.initializer.text);
    }
    if (
      ts.isPropertyDeclaration(node) &&
      node.name.getText() !== 'optionLabel' &&
      /(label|text|message|placeholder|title|description|hint|header|caption|tooltip|summary)$/i.test(
        node.name.getText(),
      )
    ) {
      const init = node.initializer;
      if (
        init &&
        ts.isCallExpression(init) &&
        ['input', 'model'].includes(init.expression.getText())
      ) {
        const value = init.arguments[0];
        if (value && ts.isStringLiteralLike(value)) checkText(source.fileName, value.text);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

const dirs = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
for (const dir of dirs.sort()) {
  const directory = join(root, dir);
  if (['schematics', 'theme-builder', 'theming', 'node_modules'].includes(dir)) continue;
  for (const file of readdirSync(directory, { recursive: true })) {
    if (file.includes('testing') || /\.(spec|d)\.ts$/.test(file)) continue;
    const path = join(directory, file);
    if (file.endsWith('.messages.ts')) collect(parse(path));
    else if (file.endsWith('.html')) checkTemplate(path, read(path));
    else if (file.endsWith('.ts')) checkSource(parse(path));
  }
}
if (Object.keys(catalog).length !== schema.members.length - 1)
  errors.push('Missing component message group');
if (errors.length) throw new Error(errors.join('\n'));
const json = JSON.stringify(catalog, null, 2) + '\n';
if (process.argv.includes('--write')) writeFileSync(output, json);
else if (read(output) !== json)
  throw new Error('Stale English template. Run npm run generate:i18n.');
console.log('Checked ' + Object.keys(catalog).length + ' component message groups.');

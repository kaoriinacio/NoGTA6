// Gera Words.java a partir das listas da extensão (words.js), para as duas versões ficarem iguais.
// Uso: node tools/gen_words.js ../nogta6/words.js > app/src/main/java/com/henrick/nogta6/Words.java
global.self = global;
require(require('path').resolve(process.argv[2]));
const C = self.NOGTA.CATALOG;
const q = s => '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
const rows = (arr, f) => arr.map(f).join(',\n    ');
console.log(`package com.henrick.nogta6;

// GERADO por tools/gen_words.js a partir de words.js. Não edite à mão.
final class Words {
  private Words() {}

  // {grupo, rótulo, regex}
  static final String[][] STRONG = {
    ${rows(C.strong, e => `{${q(e.group)}, ${q(e.label)}, ${q(e.src)}}`)}
  };

  static final String[][] WEAK = {
    ${rows(C.weak, e => `{${q(e.group)}, ${q(e.label)}, ${q(e.src)}}`)}
  };

  static final String[] CONTEXT = {
    ${rows(C.context, c => q(c[1]))}
  };
}`);

'use strict';

// Compile a curriculum script without writing either its public output or its
// private registry. Callers must choose separately secured destinations.
const vm = require('vm');
const assert = require('assert');
const { splitLessons, restoreLessons } = require('./answer-key-sanitizer');

function compileCurriculum(source, namespace, excluded = new Set()) {
  if (!/^[a-z0-9-]+$/.test(namespace)) throw new Error('Invalid source namespace');
  const context = { window: {} };
  vm.runInNewContext(source, context, { timeout: 5000, filename: namespace + '.js' });
  const globals = JSON.parse(JSON.stringify(context.window));
  const registry = {}, excludedRecords = [];
  for (const name of ['XA_PRODUCTION_LESSONS', 'XA_PILOTS']) {
    if (!globals[name]) continue;
    const original = globals[name];
    const split = splitLessons(original);
    assert.deepStrictEqual(restoreLessons(split.lessons, split.registry), original, 'Private extraction must be reversible');
    for (const [id, record] of Object.entries(split.registry)) {
      const assetId = namespace + '--' + id;
      if (Object.hasOwn(registry, assetId)) throw new Error('Duplicate asset ID: ' + assetId);
      registry[assetId] = record;
    }
    for (const lesson of split.lessons) if (excluded.has(lesson.id)) excludedRecords.push(lesson);
    globals[name] = split.lessons.filter(lesson => !excluded.has(lesson.id));
  }
  const script = '(function(){\n' + Object.entries(globals).map(([name, value]) => {
    if (!/^XA_[A-Z0-9_]+$/.test(name)) throw new Error('Unexpected global: ' + name);
    const encoded = JSON.stringify(value).replace(/</g, '\\u003c');
    return Array.isArray(value) ? 'window.' + name + '=(window.' + name + '||[]).concat(' + encoded + ');' : 'window.' + name + '=' + encoded + ';';
  }).join('\n') + '\n}());\n';
  return { script, registry, excludedRecords };
}

// Validate across scripts before writing any output. Pilot and production
// records may otherwise overwrite one another when the browser loads them.
function compileSources(sources) {
  const overrides = new Map([
    ['grade-1-science-lesson-1','pilots'], ['grade-3-elar-lesson-1','pilots'],
    ['grade-3-science-lesson-1','pilots'], ['grade-5-elar-lesson-1','nonmath-pilots'],
    ['grade-5-science-lesson-1','nonmath-pilots'], ['kindergarten-elar-lesson-1','nonmath-pilots'],
    ['kindergarten-science-lesson-1','nonmath-pilots']
  ]);
  const lessons = new Map(), assets = new Set(), output = {}, manifest = [];
  const productionIds = new Set();
  for (const { namespace, source } of sources) {
    const context = { window: {} };
    vm.runInNewContext(source, context, { timeout: 5000 });
    for (const l of context.window.XA_PRODUCTION_LESSONS || []) productionIds.add(l.id);
    for (const l of context.window.XA_PILOTS || []) if (overrides.get(l.id) === namespace) {
      if (!productionIds.has(l.id) && !sources.some(s => s.namespace === l.id.replace(/-lesson-1$/, ''))) throw new Error('Override has no production source: ' + l.id);
      manifest.push({id:l.id, excludedSource:namespace, authoritativeSource:l.id.replace(/-lesson-1$/, '')});
    }
  }
  const duplicates = [];
  for (const { namespace, source } of sources) {
    if (Object.hasOwn(output, namespace)) throw new Error('Duplicate source namespace: ' + namespace);
    const excluded = new Set(manifest.filter(x => x.excludedSource === namespace).map(x => x.id));
    const compiled = compileCurriculum(source, namespace, excluded);
    assert.deepStrictEqual(compiled, compileCurriculum(source, namespace, excluded), 'Output must be deterministic');
    const context = { window: {} };
    vm.runInNewContext(compiled.script, context, { timeout: 5000 });
    for (const name of ['XA_PRODUCTION_LESSONS', 'XA_PILOTS']) {
      for (const lesson of context.window[name] || []) {
        if (lessons.has(lesson.id)) duplicates.push(lesson.id + ' (' + lessons.get(lesson.id) + ', ' + namespace + ')');
        else lessons.set(lesson.id, namespace);
      }
    }
    for (const id of Object.keys(compiled.registry)) {
      if (assets.has(id)) throw new Error('Duplicate asset ID: ' + id);
      assets.add(id);
    }
    output[namespace] = compiled;
  }
  if (duplicates.length) throw new Error('Duplicate lesson IDs: ' + duplicates.join('; '));
  if (manifest.length && (manifest.length !== overrides.size || manifest.some(x => !productionIds.has(x.id)))) throw new Error('Invalid override manifest');
  Object.defineProperty(output, 'manifest', {value: manifest, enumerable: false});
  return output;
}

function compileMathContent(source) {
  const context = {window:{}};
  vm.runInNewContext(source, context, {timeout:5000});
  const original = JSON.parse(JSON.stringify(context.window.XP_CONTENT));
  const clean = JSON.parse(JSON.stringify(original)), removed = [];
  for (const [gradeIndex, grade] of clean.grades.entries()) {
    if (grade.workbook && /answer.?key/i.test(grade.workbook)) {
      removed.push({path:['grades',gradeIndex,'workbook'], value:grade.workbook});
      delete grade.workbook;
    }
    for (const [worksheetIndex, worksheet] of (grade.worksheets || []).entries()) {
      if (Object.hasOwn(worksheet, 'pdf')) {
        removed.push({path:['grades',gradeIndex,'worksheets',worksheetIndex,'pdf'], value:worksheet.pdf});
        delete worksheet.pdf;
      }
      for (const [index, problem] of (worksheet.problems || []).entries()) {
        for (const key of ['a','answer','answers','explanation','explain','solution','solutions','teacherGuidance']) {
          if (Object.hasOwn(problem,key)) {
            removed.push({path:['grades',gradeIndex,'worksheets',worksheetIndex,'problems',index,key],value:problem[key]});
            delete problem[key];
          }
        }
      }
    }
  }
  const reconstructed = JSON.parse(JSON.stringify(clean));
  for (const item of removed) {
    let parent = reconstructed;
    for (const key of item.path.slice(0,-1)) parent = parent[key];
    parent[item.path[item.path.length-1]] = item.value;
  }
  assert.deepStrictEqual(reconstructed, original, 'Math extraction must be reversible');
  const ids = new Set();
  for (const item of removed) {
    item.id = 'math--' + item.path.join('.');
    if (ids.has(item.id)) throw new Error('Duplicate asset ID: ' + item.id);
    ids.add(item.id);
  }
  return {script:'window.XP_CONTENT='+JSON.stringify(clean).replace(/</g,'\\u003c')+';\n', removed};
}

module.exports = { compileCurriculum, compileSources, compileMathContent };

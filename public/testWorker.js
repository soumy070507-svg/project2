function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) => deepEqual(a[k], b[k]));
  }
  return false;
}

self.onmessage = (event) => {
  const { code, entryFunction, testCases } = event.data || {};
  const results = [];

  try {
    const factory = new Function(
      `"use strict";\n${String(code || '')}\nreturn typeof ${entryFunction} === 'function' ? ${entryFunction} : null;`
    );
    const fn = factory();
    if (typeof fn !== 'function') {
      for (const tc of testCases || []) {
        results.push({
          id: tc.id,
          passed: false,
          actual: `Function "${entryFunction}" not defined`,
          error: `Expected function ${entryFunction}`
        });
      }
      self.postMessage({ results });
      return;
    }

    for (const tc of testCases || []) {
      try {
        const clonedArgs = structuredClone(tc.args);
        const actualVal = fn(...clonedArgs);
        const passed = deepEqual(actualVal, tc.expected);
        results.push({
          id: tc.id,
          passed,
          actual: actualVal === undefined ? 'undefined' : JSON.stringify(actualVal),
          error: null
        });
      } catch (caseErr) {
        results.push({
          id: tc.id,
          passed: false,
          actual: `Runtime Error: ${caseErr?.message || String(caseErr)}`,
          error: caseErr?.message || String(caseErr)
        });
      }
    }
  } catch (syntaxErr) {
    for (const tc of testCases || []) {
      results.push({
        id: tc.id,
        passed: false,
        actual: `Syntax Error: ${syntaxErr?.message || String(syntaxErr)}`,
        error: syntaxErr?.message || String(syntaxErr)
      });
    }
  }

  self.postMessage({ results });
};

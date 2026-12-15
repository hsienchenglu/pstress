importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
let py = null, W = null;
self.onmessage = async (e) => {
  const {id, cmd, args} = e.data;
  try {
    if (cmd === 'init'){
      py = await loadPyodide({indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'}); self.postMessage({id, stage: 'numpy'}); await py.loadPackage('numpy');
      for (const [n, src] of Object.entries(args[0])) py.FS.writeFile('/home/pyodide/' + n, src);
      py.runPython("import sys; sys.path.insert(0, '/home/pyodide')");
      W = py.pyimport('web_glue'); self.postMessage({id, ok: true, result: ''}); return; }
    self.postMessage({id, ok: true, result: W[cmd](...args)});
  } catch (x){ self.postMessage({id, ok: false, error: String(x)}); }
};
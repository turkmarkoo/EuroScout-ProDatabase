/* Decompress authenticated, integrity-checked bytes off the UI thread and hand the
   DECODED BYTES back as a transferable buffer. Parsing stays on the caller's thread
   on purpose: posting a parsed object back structured-clones the entire object graph,
   so the worker's copy and the page's copy are both live at the same moment. On a
   database this size that doubled peak memory and crashed the tab (Out of Memory). */
'use strict';
self.onmessage=async e=>{
 try{
  const bytes=e.data instanceof ArrayBuffer?e.data:e.data?.bytes;if(!(bytes instanceof ArrayBuffer))throw Error('Invalid JSON payload.');
  const out=e.data?.gzip===false?bytes:await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  self.postMessage({buffer:out},[out]);
 }catch(error){self.postMessage({error:error.message});}
};

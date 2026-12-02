/* Decode authenticated, integrity-checked bytes off the UI thread. No storage or network access. */
'use strict';
self.onmessage=async e=>{
 try{
  const bytes=e.data instanceof ArrayBuffer?e.data:e.data?.bytes;if(!(bytes instanceof ArrayBuffer))throw Error('Invalid JSON payload.');
  const text=e.data?.gzip===false?new TextDecoder().decode(bytes):await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  self.postMessage({value:JSON.parse(text)});
 }catch(error){self.postMessage({error:error.message});}
};

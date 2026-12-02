/* Decode authenticated, integrity-checked bytes off the UI thread. No storage or network access. */
'use strict';
self.onmessage=async e=>{
 try{
  if(!(e.data instanceof ArrayBuffer))throw Error('Invalid protected payload.');
  const text=await new Response(new Blob([e.data]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  self.postMessage({value:JSON.parse(text)});
 }catch(error){self.postMessage({error:error.message});}
};

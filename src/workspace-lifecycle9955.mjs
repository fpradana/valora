// A read may finish after a session reset or after a newer history destination.
// This is a commit fence, not an authorization mechanism or a POST cancellation.
export function workspaceReadFence(sessionGeneration,restoreCurrent){
 const generation=sessionGeneration.current,restore=restoreCurrent.current;
 return ()=>{if(generation!==sessionGeneration.current||(restore&&!restore()))throw new DOMException('Workspace read superseded','AbortError');};
}

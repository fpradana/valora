// CP110: central environment validation for hosted preview readiness.
// Names/status only in errors — secret values are never echoed.
// Production mode stays code-disabled; this only hardens the preview class.
import {remoteDeployment} from './storage-config.mjs';

export class EnvConfigurationError extends Error{
 constructor(problems){super('Konfigurasi lingkungan tidak valid: '+problems.join('; '));
  this.name='EnvConfigurationError';this.code='ENV_CONFIGURATION_INVALID';this.status=503;
  this.problems=problems;}
}
const KNOWN_DEFAULT_PASSWORD='ValoraDemo!2026';
const FORBIDDEN_REMOTE=/^VALORA_(QA_|TEST_)|REHEARSAL|GOVERNANCE|_CONFIRM$/;

export function validateEnv(env=process.env){
 const problems=[];
 const remote=remoteDeployment(env);
 for(const name of ['VALORA_MFA_KEY_HEX','VALORA_MFA_LEGACY_KEY_HEX'])
  if(env[name]&&!/^[0-9a-fA-F]{64}$/.test(env[name]))
   problems.push(`${name} must be a 32-byte hex key`);
 if(remote){
  if(env.VALORA_SESSION_BINDING_MODE!=='required')
   problems.push('VALORA_SESSION_BINDING_MODE=required is mandatory on hosted preview');
  if(env.VALORA_ALLOW_PERSONA==='1')
   problems.push('VALORA_ALLOW_PERSONA must be off on hosted preview');
  if(!env.VALORA_DEMO_PASSWORD||env.VALORA_DEMO_PASSWORD===KNOWN_DEFAULT_PASSWORD
    ||env.VALORA_DEMO_PASSWORD.length<16)
   problems.push('VALORA_DEMO_PASSWORD must be set, non-default, >=16 chars on hosted preview');
  if(!env.VALORA_PREVIEW_ORIGINS)
   problems.push('VALORA_PREVIEW_ORIGINS is mandatory on hosted preview');
  for(const name of Object.keys(env))
   if(FORBIDDEN_REMOTE.test(name))problems.push(`${name} is forbidden on hosted preview`);
 }
 if(problems.length)throw new EnvConfigurationError(problems);
 return {remote,ok:true};
}

// owner acceptance candidate marker

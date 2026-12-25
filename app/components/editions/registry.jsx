import {purity} from './purity.jsx';
import {aura} from './aura.jsx';
export const editionViews=Object.freeze({classic:null,purity,aura});
export function renderEdition(theme,component,props,classic){if(theme==='classic')return classic;if(!Object.hasOwn(editionViews,theme))throw new Error('Unknown presentation theme: '+theme);const view=editionViews[theme];const renderer=view[component];if(!renderer)throw new Error('Missing edition view: '+theme+'/'+component);return renderer(props)}

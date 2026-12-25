'use client';
import React from 'react';
import {usePresentationTheme} from './theme.jsx';
// Shared region API has a resolved theme and two independent region contracts.
// Keep the host tag and children stable so draft inputs, focus, and guards are not remounted.
const purityRegion={stack:'pu-flow',toolbar:'pu-toolbar',actions:'pu-actions',tabs:'pu-tabs',metrics:'pu-metrics',profile:'pu-profile',editor:'pu-editor',wizard:'pu-wizard',steps:'pu-steps',total:'pu-total',catalog:'pu-catalog',split:'pu-split'};
const auraRegion={stack:'au-flow',toolbar:'au-toolbar',actions:'au-actions',tabs:'au-tabs',metrics:'au-metrics',profile:'au-profile',editor:'au-editor',wizard:'au-wizard',steps:'au-steps',total:'au-total',catalog:'au-catalog',split:'au-split'};
export function EditionRegion({as:Tag,kind,theme,className='',children,...props}){const edition=usePresentationTheme(theme);if(edition==='classic')return <Tag {...props} className={className}>{children}</Tag>;const contract=edition==='purity'?purityRegion:auraRegion;const token=contract[kind];if(!token)throw Error('Unknown layout region '+kind);return <Tag {...props} className={className+' '+token} data-layout-kind={kind} data-layout-edition={edition}>{children}</Tag>}

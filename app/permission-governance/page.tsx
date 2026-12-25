import {notFound} from 'next/navigation';
import {governanceEnabled} from '../../src/permission-governance-v20.mjs';
import Governance from './governance';
import './governance.css';
export const dynamic='force-dynamic';
export const metadata={title:'VALORA / FX — Permission Governance',robots:{index:false,follow:false}};
export default function Page(){if(!governanceEnabled())notFound();return <Governance/>}

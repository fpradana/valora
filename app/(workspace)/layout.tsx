import {Suspense} from 'react';
import Valora from '../components/valora';
// Keep the authenticated client shell above route segments; the API owns authorization.
export default function WorkspaceLayout({children}:{children:React.ReactNode}) {return <>{children}<Suspense fallback={<div role="status" className="v9-boot">Memuat workspace VALORA / FX…</div>}><Valora/></Suspense></>}

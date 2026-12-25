import { dispatch } from '../../../../src/api.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(req:Request){return dispatch(req)}
export async function POST(req:Request){return dispatch(req)}
export async function PUT(req:Request){return dispatch(req)}
export async function PATCH(req:Request){return dispatch(req)}

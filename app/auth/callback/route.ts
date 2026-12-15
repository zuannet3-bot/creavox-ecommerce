import {appURL,local} from '@/lib/db'
import {supabase} from '@/lib/auth'
export async function GET(req:Request){
 const q=new URL(req.url).searchParams,code=q.get('code')
 if(!local&&code&&!(await (await supabase()).auth.exchangeCodeForSession(code)).error)
 return Response.redirect(appURL+(q.has('recovery')?'/reset-password':'/profile'))
 return Response.redirect(appURL+'/login?expired=1')
}

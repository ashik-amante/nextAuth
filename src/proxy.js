import { getToken } from 'next-auth/jwt'
import { NextResponse } from 'next/server'
 
const privateRoute = ['/private', '/dashboard', '/secret']
// This function can be marked `async` if using `await` inside
export async function proxy(req) {
    const token = await getToken({req})
    console.log(token);
    const reqPath = req.nextUrl.pathname
    const isAuthenticated = Boolean(token)
    const isUser = token?.role === 'user'
    

    const isPrivate = privateRoute.some(route=> reqPath.startsWith(route))
        
    if(!isAuthenticated && isPrivate){
        const loginUrl = new URL('/api/auth/signin',req.url)
        loginUrl.searchParams.set('callbackUrl',reqPath)
        return NextResponse.redirect(loginUrl)
    }
    console.log({isAuthenticated,isUser,reqPath,isPrivate});
  return NextResponse.next()
}
 
// Alternatively, you can use a default export:
// export default function proxy(request) { ... }
 
export const config = {
  matcher: ['/private/:path*', '/dashboard/:path*', '/secret/:path*'],
}